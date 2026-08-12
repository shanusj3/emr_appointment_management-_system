import { Router } from 'express';
import { Doctor } from './doctor.model';
import { sendPaginated, sendSuccess } from '../../common/utils/response';
import { getPaginationParams } from '../../common/utils/pagination';
import { isDoctorAvailableAt, isDoctorWorkingOnDay, getDayNameFromDate } from '../../common/utils/schedule';
import { authenticateToken, authorizeRoles } from '../../common/middleware/auth.middleware';
import { NotFoundError } from '../../common/errors';
import { Appointment } from '../appointments/appointment.model';
import { User } from '../users/user.model';
import { hashPassword } from '../../common/utils/hash';

const router = Router();

router.use(authenticateToken);

router.get('/', async (req, res, next) => {
  try {
    const { page, limit, search, offset } = getPaginationParams(req.query as any);
    const day = req.query.day ? String(req.query.day) : '';
    const time = req.query.time ? String(req.query.time) : '';
    const departmentId = req.query.departmentId ? String(req.query.departmentId) : '';

    const query: Record<string, unknown> = { isActive: { $ne: false } };
    if (departmentId) query.departmentId = departmentId;

    // Push schedule filtering into DB: only load doctors whose workingDays includes the requested day
    if (day) {
      query.workingDays = day;
    }

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { specialty: { $regex: search, $options: 'i' } },
        { room: { $regex: search, $options: 'i' } },
      ];
    }

    let doctors = await Doctor.find(query)
      .populate('departmentId', 'name color')
      .sort({ createdAt: -1 });

    // Fine-grained time filter (session timings) still done in JS — it's a subdoc array match
    if (day && time) {
      doctors = doctors.filter((d) => isDoctorAvailableAt(d, day, time));
    }

    const totalItems = doctors.length;
    const paginated = doctors.slice(offset, offset + limit);

    sendPaginated(res, paginated, totalItems, page, limit, 'Doctors retrieved successfully');
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('departmentId', 'name color');
    if (!doctor) {
      throw new NotFoundError('Doctor not found');
    }
    sendSuccess(res, doctor, 'Doctor retrieved successfully');
  } catch (error) {
    next(error);
  }
});

// GET available slots for a specific date
router.get('/:id/slots', async (req, res, next) => {
  try {
    const { id } = req.params;
    const date = req.query.date ? String(req.query.date) : new Date().toISOString().split('T')[0];
    
    const doctor = await Doctor.findById(id);
    if (!doctor) throw new NotFoundError('Doctor not found');

    const dayName = getDayNameFromDate(date);
    
    // Generate all possible slots based on schedule
    // Note: generateTimeSlots needs to be updated/moved to backend schedule utils
    // For now, we'll implement a basic version inline or assume it exists
    if (!isDoctorWorkingOnDay(doctor, dayName)) {
      return sendSuccess(res, [], 'Doctor is not working on this date');
    }

    const session = doctor.sessionTimings.find((s) => s.day === dayName);
    if (!session) return sendSuccess(res, [], 'No session found for this day');

    const slots: string[] = [];
    const duration = doctor.slotDuration || 15;
    const [startH, startM] = session.start.split(':').map(Number);
    const [endH, endM] = session.end.split(':').map(Number);
    let cursor = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    while (cursor + duration <= endMinutes) {
      const h = Math.floor(cursor / 60);
      const m = cursor % 60;
      const time24 = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      
      const inBreak = doctor.breakTimings.some(
        (brk) => time24 >= brk.start && time24 < brk.end
      );
      
      if (!inBreak) slots.push(time24);
      cursor += duration;
    }

    // Fetch booked slots
    const bookedAppointments = await Appointment.find({
      doctorId: id,
      date,
      status: { $ne: 'Cancelled' }
    }).select('time');

    const bookedTimes = new Set(bookedAppointments.map(a => a.time));
    
    const availableSlots = slots.map(time => ({
      time,
      isBooked: bookedTimes.has(time)
    }));

    sendSuccess(res, availableSlots, 'Slots retrieved successfully');
  } catch (error) {
    next(error);
  }
});

router.post('/', authorizeRoles('superadmin'), async (req, res, next) => {
  try {
    const { firstName, lastName, specialty, departmentId, room, phone, email, qualification, experience, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required to create a doctor account' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }

    const newDoctor = await Doctor.create({
      firstName,
      lastName,
      specialty,
      departmentId,
      room,
      phone,
      email,
      qualification,
      experience,
      workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      sessionTimings: [
        { day: 'Monday', start: '09:00', end: '17:00' },
        { day: 'Tuesday', start: '09:00', end: '17:00' },
        { day: 'Wednesday', start: '09:00', end: '17:00' },
        { day: 'Thursday', start: '09:00', end: '17:00' },
        { day: 'Friday', start: '09:00', end: '17:00' },
      ],
      breakTimings: [{ start: '13:00', end: '14:00' }],
      slotDuration: 15,
    });

    const hashedPassword = await hashPassword(password);
    await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name: `${firstName} ${lastName}`,
      role: 'doctor',
      phone,
      doctorId: newDoctor._id,
    });

    sendSuccess(res, newDoctor, 'Doctor created successfully', 201);
  } catch (error) {
    next(error);
  }
});

router.put('/:id/password', authorizeRoles('superadmin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'New password is required' });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      throw new NotFoundError('Doctor not found');
    }

    const hashedPassword = await hashPassword(password);

    let user = await User.findOne({ doctorId: doctor._id });
    if (!user) {
      // Legacy doctor — no User account exists yet. Create one now.
      if (!doctor.email) {
        return res.status(400).json({
          message: 'This doctor has no email address. Please update their profile with an email before setting a password.',
        });
      }
      await User.create({
        email: doctor.email.toLowerCase(),
        password: hashedPassword,
        name: `${doctor.firstName} ${doctor.lastName}`,
        role: 'doctor',
        phone: doctor.phone,
        doctorId: doctor._id,
      });
    } else {
      user.password = hashedPassword;
      await user.save();
    }

    sendSuccess(res, null, 'Doctor password updated successfully');
  } catch (error) {
    next(error);
  }
});

router.put('/:id/schedule', authorizeRoles('superadmin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { workingDays, sessionTimings, slotDuration, breakTimings } = req.body;

    const updatedDoctor = await Doctor.findByIdAndUpdate(
      id,
      {
        $set: {
          workingDays,
          sessionTimings,
          slotDuration,
          breakTimings,
        },
      },
      { new: true }
    );

    if (!updatedDoctor) {
      throw new NotFoundError('Doctor not found');
    }

    sendSuccess(res, updatedDoctor, 'Doctor schedule updated successfully');
  } catch (error) {
    next(error);
  }
});

export default router;

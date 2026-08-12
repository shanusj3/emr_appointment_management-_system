"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const doctor_model_1 = require("./doctor.model");
const response_1 = require("../../common/utils/response");
const pagination_1 = require("../../common/utils/pagination");
const schedule_1 = require("../../common/utils/schedule");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const errors_1 = require("../../common/errors");
const appointment_model_1 = require("../appointments/appointment.model");
const user_model_1 = require("../users/user.model");
const hash_1 = require("../../common/utils/hash");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateToken);
router.get('/', async (req, res, next) => {
    try {
        const { page, limit, search, offset } = (0, pagination_1.getPaginationParams)(req.query);
        const day = req.query.day ? String(req.query.day) : '';
        const time = req.query.time ? String(req.query.time) : '';
        const departmentId = req.query.departmentId ? String(req.query.departmentId) : '';
        const query = { isActive: { $ne: false } };
        if (departmentId)
            query.departmentId = departmentId;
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
        let doctors = await doctor_model_1.Doctor.find(query)
            .populate('departmentId', 'name color')
            .sort({ createdAt: -1 });
        // Fine-grained time filter (session timings) still done in JS — it's a subdoc array match
        if (day && time) {
            doctors = doctors.filter((d) => (0, schedule_1.isDoctorAvailableAt)(d, day, time));
        }
        const totalItems = doctors.length;
        const paginated = doctors.slice(offset, offset + limit);
        (0, response_1.sendPaginated)(res, paginated, totalItems, page, limit, 'Doctors retrieved successfully');
    }
    catch (error) {
        next(error);
    }
});
router.get('/:id', async (req, res, next) => {
    try {
        const doctor = await doctor_model_1.Doctor.findById(req.params.id).populate('departmentId', 'name color');
        if (!doctor) {
            throw new errors_1.NotFoundError('Doctor not found');
        }
        (0, response_1.sendSuccess)(res, doctor, 'Doctor retrieved successfully');
    }
    catch (error) {
        next(error);
    }
});
// GET available slots for a specific date
router.get('/:id/slots', async (req, res, next) => {
    try {
        const { id } = req.params;
        const date = req.query.date ? String(req.query.date) : new Date().toISOString().split('T')[0];
        const doctor = await doctor_model_1.Doctor.findById(id);
        if (!doctor)
            throw new errors_1.NotFoundError('Doctor not found');
        const dayName = (0, schedule_1.getDayNameFromDate)(date);
        // Generate all possible slots based on schedule
        // Note: generateTimeSlots needs to be updated/moved to backend schedule utils
        // For now, we'll implement a basic version inline or assume it exists
        if (!(0, schedule_1.isDoctorWorkingOnDay)(doctor, dayName)) {
            return (0, response_1.sendSuccess)(res, [], 'Doctor is not working on this date');
        }
        const session = doctor.sessionTimings.find((s) => s.day === dayName);
        if (!session)
            return (0, response_1.sendSuccess)(res, [], 'No session found for this day');
        const slots = [];
        const duration = doctor.slotDuration || 15;
        const [startH, startM] = session.start.split(':').map(Number);
        const [endH, endM] = session.end.split(':').map(Number);
        let cursor = startH * 60 + startM;
        const endMinutes = endH * 60 + endM;
        while (cursor + duration <= endMinutes) {
            const h = Math.floor(cursor / 60);
            const m = cursor % 60;
            const time24 = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
            const inBreak = doctor.breakTimings.some((brk) => time24 >= brk.start && time24 < brk.end);
            if (!inBreak)
                slots.push(time24);
            cursor += duration;
        }
        // Fetch booked slots
        const bookedAppointments = await appointment_model_1.Appointment.find({
            doctorId: id,
            date,
            status: { $ne: 'Cancelled' }
        }).select('time');
        const bookedTimes = new Set(bookedAppointments.map(a => a.time));
        const availableSlots = slots.map(time => ({
            time,
            isBooked: bookedTimes.has(time)
        }));
        (0, response_1.sendSuccess)(res, availableSlots, 'Slots retrieved successfully');
    }
    catch (error) {
        next(error);
    }
});
router.post('/', (0, auth_middleware_1.authorizeRoles)('superadmin'), async (req, res, next) => {
    try {
        const { firstName, lastName, specialty, departmentId, room, phone, email, qualification, experience, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required to create a doctor account' });
        }
        // Check if user already exists
        const existingUser = await user_model_1.User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ message: 'A user with this email already exists' });
        }
        const newDoctor = await doctor_model_1.Doctor.create({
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
        const hashedPassword = await (0, hash_1.hashPassword)(password);
        await user_model_1.User.create({
            email: email.toLowerCase(),
            password: hashedPassword,
            name: `${firstName} ${lastName}`,
            role: 'doctor',
            phone,
            doctorId: newDoctor._id,
        });
        (0, response_1.sendSuccess)(res, newDoctor, 'Doctor created successfully', 201);
    }
    catch (error) {
        next(error);
    }
});
router.put('/:id/password', (0, auth_middleware_1.authorizeRoles)('superadmin'), async (req, res, next) => {
    try {
        const { id } = req.params;
        const { password } = req.body;
        if (!password) {
            return res.status(400).json({ message: 'New password is required' });
        }
        const doctor = await doctor_model_1.Doctor.findById(id);
        if (!doctor) {
            throw new errors_1.NotFoundError('Doctor not found');
        }
        const hashedPassword = await (0, hash_1.hashPassword)(password);
        let user = await user_model_1.User.findOne({ doctorId: doctor._id });
        if (!user) {
            // Legacy doctor — no User account exists yet. Create one now.
            if (!doctor.email) {
                return res.status(400).json({
                    message: 'This doctor has no email address. Please update their profile with an email before setting a password.',
                });
            }
            await user_model_1.User.create({
                email: doctor.email.toLowerCase(),
                password: hashedPassword,
                name: `${doctor.firstName} ${doctor.lastName}`,
                role: 'doctor',
                phone: doctor.phone,
                doctorId: doctor._id,
            });
        }
        else {
            user.password = hashedPassword;
            await user.save();
        }
        (0, response_1.sendSuccess)(res, null, 'Doctor password updated successfully');
    }
    catch (error) {
        next(error);
    }
});
router.put('/:id/schedule', (0, auth_middleware_1.authorizeRoles)('superadmin'), async (req, res, next) => {
    try {
        const { id } = req.params;
        const { workingDays, sessionTimings, slotDuration, breakTimings } = req.body;
        const updatedDoctor = await doctor_model_1.Doctor.findByIdAndUpdate(id, {
            $set: {
                workingDays,
                sessionTimings,
                slotDuration,
                breakTimings,
            },
        }, { new: true });
        if (!updatedDoctor) {
            throw new errors_1.NotFoundError('Doctor not found');
        }
        (0, response_1.sendSuccess)(res, updatedDoctor, 'Doctor schedule updated successfully');
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;

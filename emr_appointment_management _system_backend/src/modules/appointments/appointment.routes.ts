import { Router } from 'express';
import { Appointment } from './appointment.model';
import { Doctor } from '../doctors/doctor.model';
import { Patient } from '../patients/patient.model';
import { sendPaginated, sendSuccess } from '../../common/utils/response';
import { getPaginationParams } from '../../common/utils/pagination';
import { ConflictError, NotFoundError, BadRequestError } from '../../common/errors';
import { authenticateToken, authorizeRoles } from '../../common/middleware/auth.middleware';
import { auditLog } from '../audit/audit.service';
import { AuthenticatedRequest } from '../../common/types';

const router = Router();

router.use(authenticateToken);

router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { page, limit, search, offset } = getPaginationParams(req.query as any);
    const date = req.query.date ? String(req.query.date) : '';
    const status = req.query.status ? String(req.query.status) : '';
    const departmentId = req.query.departmentId ? String(req.query.departmentId) : '';
    const doctorId = req.query.doctorId ? String(req.query.doctorId) : '';

    const query: Record<string, unknown> = {};
    
    // Doctor can only see their own appointments
    if (req.user?.role === 'doctor') {
      if (!req.user.doctorId) {
        return sendPaginated(res, [], 0, 1, limit, 'Doctor profile not linked');
      }
      query.doctorId = req.user.doctorId;
    } else if (doctorId) {
      query.doctorId = doctorId;
    }

    if (date) query.date = date;
    if (status) query.status = status;
    if (departmentId) query.departmentId = departmentId;
    
    if (search) {
      query.$or = [
        { patient: { $regex: search, $options: 'i' } },
        { mrn: { $regex: search, $options: 'i' } },
        { reason: { $regex: search, $options: 'i' } },
      ];
    }

    const [totalItems, appointments] = await Promise.all([
      Appointment.countDocuments(query),
      Appointment.find(query)
        .populate('doctorId', 'firstName lastName specialty room')
        .populate('departmentId', 'name')
        .populate('patientId', 'name mobile email mrn')
        .sort({ date: -1, time: -1 })
        .skip(offset)
        .limit(limit),
    ]);

    sendPaginated(res, appointments, totalItems, page, limit, 'Appointments retrieved successfully');
  } catch (error) {
    next(error);
  }
});

router.post('/', authorizeRoles('superadmin', 'receptionist'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const { patient, patientId, mrn, doctorId, date, time, reason, notes } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) throw new NotFoundError('Doctor not found');

    const existing = await Appointment.findOne({
      doctorId,
      date,
      time,
      status: { $ne: 'Cancelled' },
    });

    if (existing) {
      throw new ConflictError('This time slot is already booked for the selected doctor.');
    }

    let actualPatientId = patientId;
    let actualPatientName = patient;
    let actualMrn = mrn;

    // Handle patient lookup/creation logic here if needed
    if (patientId) {
      const p = await Patient.findById(patientId);
      if (!p) throw new NotFoundError('Patient not found');
      actualPatientName = p.name;
      actualMrn = p.mrn;
    }

    const newAppointment = await Appointment.create({
      patient: actualPatientName,
      patientId: actualPatientId,
      mrn: actualMrn,
      doctorId,
      departmentId: doctor.departmentId,
      date,
      time,
      reason,
      notes,
      status: 'Scheduled'
    });
    
    auditLog({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'APPOINTMENT_CREATED',
      entity: 'Appointment',
      entityId: newAppointment.id,
      description: `Appointment booked for ${actualPatientName} with Dr. ${doctor.lastName} on ${date} at ${time}`,
    });

    sendSuccess(res, newAppointment, 'Appointment created successfully', 201);
  } catch (error: any) {
    if (error.code === 11000) {
      next(new ConflictError('This time slot was just booked by another user.'));
    } else {
      next(error);
    }
  }
});

router.post('/:id/arrive', authorizeRoles('superadmin', 'receptionist'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);
    if (!appointment) throw new NotFoundError('Appointment not found');
    
    if (appointment.status !== 'Scheduled') {
       throw new BadRequestError('Only scheduled appointments can be marked as arrived');
    }

    appointment.status = 'Arrived';
    await appointment.save();
    
    auditLog({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'APPOINTMENT_ARRIVED',
      entity: 'Appointment',
      entityId: appointment.id,
      description: `Patient ${appointment.patient} arrived for appointment`,
    });

    sendSuccess(res, appointment, 'Patient marked as arrived');
  } catch (error) {
    next(error);
  }
});

router.post('/:id/cancel', authorizeRoles('superadmin', 'receptionist'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);
    if (!appointment) throw new NotFoundError('Appointment not found');
    
    if (appointment.status === 'Completed' || appointment.status === 'Cancelled') {
       throw new BadRequestError(`Cannot cancel a ${appointment.status.toLowerCase()} appointment`);
    }

    appointment.status = 'Cancelled';
    appointment.cancelledAt = new Date();
    await appointment.save();
    
    auditLog({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'APPOINTMENT_CANCELLED',
      entity: 'Appointment',
      entityId: appointment.id,
      description: `Appointment for ${appointment.patient} was cancelled`,
    });

    sendSuccess(res, appointment, 'Appointment cancelled successfully');
  } catch (error) {
    next(error);
  }
});

router.post('/:id/complete', authorizeRoles('superadmin', 'doctor'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);
    if (!appointment) throw new NotFoundError('Appointment not found');
    
    // If doctor, verify it's their appointment
    if (req.user?.role === 'doctor' && appointment.doctorId.toString() !== req.user.doctorId) {
       throw new NotFoundError('Appointment not found'); // obfuscate unauthorized
    }

    if (appointment.status === 'Cancelled') {
       throw new BadRequestError('Cannot complete a cancelled appointment');
    }

    appointment.status = 'Completed';
    appointment.completedAt = new Date();
    await appointment.save();
    
    auditLog({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'APPOINTMENT_COMPLETED',
      entity: 'Appointment',
      entityId: appointment.id,
      description: `Appointment for ${appointment.patient} was completed`,
    });

    sendSuccess(res, appointment, 'Appointment marked as completed');
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authorizeRoles('superadmin', 'receptionist'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const appointment = await Appointment.findByIdAndUpdate(id, updates, { new: true });
    if (!appointment) throw new NotFoundError('Appointment not found');
    
    auditLog({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      action: 'APPOINTMENT_UPDATED',
      entity: 'Appointment',
      entityId: appointment.id,
      description: `Appointment details updated for ${appointment.patient}`,
    });
    
    sendSuccess(res, appointment, 'Appointment updated successfully');
  } catch (error) {
    next(error);
  }
});

export default router;

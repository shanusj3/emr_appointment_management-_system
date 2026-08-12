"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const appointment_model_1 = require("./appointment.model");
const doctor_model_1 = require("../doctors/doctor.model");
const patient_model_1 = require("../patients/patient.model");
const response_1 = require("../../common/utils/response");
const pagination_1 = require("../../common/utils/pagination");
const errors_1 = require("../../common/errors");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const audit_service_1 = require("../audit/audit.service");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateToken);
router.get('/', async (req, res, next) => {
    try {
        const { page, limit, search, offset } = (0, pagination_1.getPaginationParams)(req.query);
        const date = req.query.date ? String(req.query.date) : '';
        const status = req.query.status ? String(req.query.status) : '';
        const departmentId = req.query.departmentId ? String(req.query.departmentId) : '';
        const doctorId = req.query.doctorId ? String(req.query.doctorId) : '';
        const query = {};
        // Doctor can only see their own appointments
        if (req.user?.role === 'doctor') {
            if (!req.user.doctorId) {
                return (0, response_1.sendPaginated)(res, [], 0, 1, limit, 'Doctor profile not linked');
            }
            query.doctorId = req.user.doctorId;
        }
        else if (doctorId) {
            query.doctorId = doctorId;
        }
        if (date)
            query.date = date;
        if (status)
            query.status = status;
        if (departmentId)
            query.departmentId = departmentId;
        if (search) {
            query.$or = [
                { patient: { $regex: search, $options: 'i' } },
                { mrn: { $regex: search, $options: 'i' } },
                { reason: { $regex: search, $options: 'i' } },
            ];
        }
        const [totalItems, appointments] = await Promise.all([
            appointment_model_1.Appointment.countDocuments(query),
            appointment_model_1.Appointment.find(query)
                .populate('doctorId', 'firstName lastName specialty room')
                .populate('departmentId', 'name')
                .populate('patientId', 'name mobile email mrn')
                .sort({ date: -1, time: -1 })
                .skip(offset)
                .limit(limit),
        ]);
        (0, response_1.sendPaginated)(res, appointments, totalItems, page, limit, 'Appointments retrieved successfully');
    }
    catch (error) {
        next(error);
    }
});
router.post('/', (0, auth_middleware_1.authorizeRoles)('superadmin', 'receptionist'), async (req, res, next) => {
    try {
        const { patient, patientId, mrn, doctorId, date, time, reason, notes } = req.body;
        const doctor = await doctor_model_1.Doctor.findById(doctorId);
        if (!doctor)
            throw new errors_1.NotFoundError('Doctor not found');
        const existing = await appointment_model_1.Appointment.findOne({
            doctorId,
            date,
            time,
            status: { $ne: 'Cancelled' },
        });
        if (existing) {
            throw new errors_1.ConflictError('This time slot is already booked for the selected doctor.');
        }
        let actualPatientId = patientId;
        let actualPatientName = patient;
        let actualMrn = mrn;
        // Handle patient lookup/creation logic here if needed
        if (patientId) {
            const p = await patient_model_1.Patient.findById(patientId);
            if (!p)
                throw new errors_1.NotFoundError('Patient not found');
            actualPatientName = p.name;
            actualMrn = p.mrn;
        }
        const newAppointment = await appointment_model_1.Appointment.create({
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
        (0, audit_service_1.auditLog)({
            userId: req.user.id,
            userName: req.user.name,
            userRole: req.user.role,
            action: 'APPOINTMENT_CREATED',
            entity: 'Appointment',
            entityId: newAppointment.id,
            description: `Appointment booked for ${actualPatientName} with Dr. ${doctor.lastName} on ${date} at ${time}`,
        });
        (0, response_1.sendSuccess)(res, newAppointment, 'Appointment created successfully', 201);
    }
    catch (error) {
        if (error.code === 11000) {
            next(new errors_1.ConflictError('This time slot was just booked by another user.'));
        }
        else {
            next(error);
        }
    }
});
router.post('/:id/arrive', (0, auth_middleware_1.authorizeRoles)('superadmin', 'receptionist'), async (req, res, next) => {
    try {
        const { id } = req.params;
        const appointment = await appointment_model_1.Appointment.findById(id);
        if (!appointment)
            throw new errors_1.NotFoundError('Appointment not found');
        if (appointment.status !== 'Scheduled') {
            throw new errors_1.BadRequestError('Only scheduled appointments can be marked as arrived');
        }
        appointment.status = 'Arrived';
        await appointment.save();
        (0, audit_service_1.auditLog)({
            userId: req.user.id,
            userName: req.user.name,
            userRole: req.user.role,
            action: 'APPOINTMENT_ARRIVED',
            entity: 'Appointment',
            entityId: appointment.id,
            description: `Patient ${appointment.patient} arrived for appointment`,
        });
        (0, response_1.sendSuccess)(res, appointment, 'Patient marked as arrived');
    }
    catch (error) {
        next(error);
    }
});
router.post('/:id/cancel', (0, auth_middleware_1.authorizeRoles)('superadmin', 'receptionist'), async (req, res, next) => {
    try {
        const { id } = req.params;
        const appointment = await appointment_model_1.Appointment.findById(id);
        if (!appointment)
            throw new errors_1.NotFoundError('Appointment not found');
        if (appointment.status === 'Completed' || appointment.status === 'Cancelled') {
            throw new errors_1.BadRequestError(`Cannot cancel a ${appointment.status.toLowerCase()} appointment`);
        }
        appointment.status = 'Cancelled';
        appointment.cancelledAt = new Date();
        await appointment.save();
        (0, audit_service_1.auditLog)({
            userId: req.user.id,
            userName: req.user.name,
            userRole: req.user.role,
            action: 'APPOINTMENT_CANCELLED',
            entity: 'Appointment',
            entityId: appointment.id,
            description: `Appointment for ${appointment.patient} was cancelled`,
        });
        (0, response_1.sendSuccess)(res, appointment, 'Appointment cancelled successfully');
    }
    catch (error) {
        next(error);
    }
});
router.post('/:id/complete', (0, auth_middleware_1.authorizeRoles)('superadmin', 'doctor'), async (req, res, next) => {
    try {
        const { id } = req.params;
        const appointment = await appointment_model_1.Appointment.findById(id);
        if (!appointment)
            throw new errors_1.NotFoundError('Appointment not found');
        // If doctor, verify it's their appointment
        if (req.user?.role === 'doctor' && appointment.doctorId.toString() !== req.user.doctorId) {
            throw new errors_1.NotFoundError('Appointment not found'); // obfuscate unauthorized
        }
        if (appointment.status === 'Cancelled') {
            throw new errors_1.BadRequestError('Cannot complete a cancelled appointment');
        }
        appointment.status = 'Completed';
        appointment.completedAt = new Date();
        await appointment.save();
        (0, audit_service_1.auditLog)({
            userId: req.user.id,
            userName: req.user.name,
            userRole: req.user.role,
            action: 'APPOINTMENT_COMPLETED',
            entity: 'Appointment',
            entityId: appointment.id,
            description: `Appointment for ${appointment.patient} was completed`,
        });
        (0, response_1.sendSuccess)(res, appointment, 'Appointment marked as completed');
    }
    catch (error) {
        next(error);
    }
});
router.put('/:id', (0, auth_middleware_1.authorizeRoles)('superadmin', 'receptionist'), async (req, res, next) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const appointment = await appointment_model_1.Appointment.findByIdAndUpdate(id, updates, { new: true });
        if (!appointment)
            throw new errors_1.NotFoundError('Appointment not found');
        (0, audit_service_1.auditLog)({
            userId: req.user.id,
            userName: req.user.name,
            userRole: req.user.role,
            action: 'APPOINTMENT_UPDATED',
            entity: 'Appointment',
            entityId: appointment.id,
            description: `Appointment details updated for ${appointment.patient}`,
        });
        (0, response_1.sendSuccess)(res, appointment, 'Appointment updated successfully');
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;

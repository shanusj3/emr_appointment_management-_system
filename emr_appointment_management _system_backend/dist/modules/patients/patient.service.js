"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientService = void 0;
const patient_model_1 = require("./patient.model");
const errors_1 = require("../../common/errors");
class PatientService {
    /** Search patients by name, mobile, or MRN */
    async search(opts) {
        const { q, mobile, mrn, page, limit } = opts;
        const query = { isActive: true };
        if (mrn) {
            query.mrn = { $regex: mrn, $options: 'i' };
        }
        else if (mobile) {
            query.mobile = { $regex: mobile.replace(/\D/g, ''), $options: 'i' };
        }
        else if (q) {
            query.$or = [
                { name: { $regex: q, $options: 'i' } },
                { mobile: { $regex: q, $options: 'i' } },
                { mrn: { $regex: q, $options: 'i' } },
                { email: { $regex: q, $options: 'i' } },
            ];
        }
        const totalItems = await patient_model_1.Patient.countDocuments(query);
        const items = await patient_model_1.Patient.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);
        return { items, totalItems, page, limit };
    }
    async getById(id) {
        const patient = await patient_model_1.Patient.findById(id);
        if (!patient)
            throw new errors_1.NotFoundError('Patient not found');
        return patient;
    }
    async getByMrn(mrn) {
        const patient = await patient_model_1.Patient.findOne({ mrn: mrn.toUpperCase() });
        if (!patient)
            throw new errors_1.NotFoundError('Patient not found');
        return patient;
    }
    async create(dto) {
        // Check for duplicate mobile within active patients
        const existing = await patient_model_1.Patient.findOne({ mobile: dto.mobile, isActive: true });
        if (existing) {
            throw new errors_1.BadRequestError(`A patient with mobile ${dto.mobile} already exists (MRN: ${existing.mrn})`);
        }
        const patientData = { ...dto };
        if (dto.dateOfBirth) {
            patientData.dateOfBirth = new Date(dto.dateOfBirth);
        }
        if (dto.email === '')
            delete patientData.email;
        return patient_model_1.Patient.create(patientData);
    }
    async update(id, dto) {
        const patient = await patient_model_1.Patient.findById(id);
        if (!patient)
            throw new errors_1.NotFoundError('Patient not found');
        if (dto.mobile && dto.mobile !== patient.mobile) {
            const duplicate = await patient_model_1.Patient.findOne({ mobile: dto.mobile, _id: { $ne: id } });
            if (duplicate)
                throw new errors_1.BadRequestError('Another patient with this mobile already exists');
        }
        const updates = { ...dto };
        if (dto.dateOfBirth)
            updates.dateOfBirth = new Date(dto.dateOfBirth);
        if (dto.email === '')
            delete updates.email;
        const updated = await patient_model_1.Patient.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
        return updated;
    }
    async deactivate(id) {
        const patient = await patient_model_1.Patient.findById(id);
        if (!patient)
            throw new errors_1.NotFoundError('Patient not found');
        patient.isActive = false;
        await patient.save();
        return patient;
    }
}
exports.PatientService = PatientService;

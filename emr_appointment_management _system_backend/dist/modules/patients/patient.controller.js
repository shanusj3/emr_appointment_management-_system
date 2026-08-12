"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivatePatient = exports.updatePatient = exports.createPatient = exports.getPatientByMrn = exports.getPatientById = exports.searchPatients = void 0;
const patient_service_1 = require("./patient.service");
const response_1 = require("../../common/utils/response");
const constants_1 = require("../../common/constants");
const service = new patient_service_1.PatientService();
const searchPatients = async (req, res, next) => {
    try {
        const page = Math.max(1, parseInt(String(req.query.page || 1), 10));
        const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || 20), 10)));
        const { items, totalItems } = await service.search({
            q: req.query.q,
            mobile: req.query.mobile,
            mrn: req.query.mrn,
            page,
            limit,
        });
        (0, response_1.sendPaginated)(res, items, totalItems, page, limit, 'Patients retrieved successfully');
    }
    catch (err) {
        next(err);
    }
};
exports.searchPatients = searchPatients;
const getPatientById = async (req, res, next) => {
    try {
        const data = await service.getById(req.params.id);
        (0, response_1.sendSuccess)(res, data, 'Patient retrieved successfully');
    }
    catch (err) {
        next(err);
    }
};
exports.getPatientById = getPatientById;
const getPatientByMrn = async (req, res, next) => {
    try {
        const data = await service.getByMrn(req.params.mrn);
        (0, response_1.sendSuccess)(res, data, 'Patient retrieved successfully');
    }
    catch (err) {
        next(err);
    }
};
exports.getPatientByMrn = getPatientByMrn;
const createPatient = async (req, res, next) => {
    try {
        const data = await service.create(req.body);
        (0, response_1.sendSuccess)(res, data, 'Patient created successfully', constants_1.HTTP_STATUS.CREATED);
    }
    catch (err) {
        next(err);
    }
};
exports.createPatient = createPatient;
const updatePatient = async (req, res, next) => {
    try {
        const data = await service.update(req.params.id, req.body);
        (0, response_1.sendSuccess)(res, data, 'Patient updated successfully');
    }
    catch (err) {
        next(err);
    }
};
exports.updatePatient = updatePatient;
const deactivatePatient = async (req, res, next) => {
    try {
        await service.deactivate(req.params.id);
        (0, response_1.sendSuccess)(res, null, 'Patient deactivated successfully');
    }
    catch (err) {
        next(err);
    }
};
exports.deactivatePatient = deactivatePatient;

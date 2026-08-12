"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const validate_middleware_1 = require("../../common/middleware/validate.middleware");
const patient_validation_1 = require("./patient.validation");
const patient_controller_1 = require("./patient.controller");
const router = (0, express_1.Router)();
// All patient routes require authentication
router.use(auth_middleware_1.authenticateToken);
// GET /patients?q=...&mobile=...&mrn=... — receptionist, superadmin, doctor
router.get('/', patient_controller_1.searchPatients);
// GET /patients/mrn/:mrn
router.get('/mrn/:mrn', patient_controller_1.getPatientByMrn);
// GET /patients/:id
router.get('/:id', patient_controller_1.getPatientById);
// POST /patients — receptionist + superadmin
router.post('/', (0, auth_middleware_1.authorizeRoles)('superadmin', 'receptionist'), (0, validate_middleware_1.validateBody)(patient_validation_1.createPatientSchema), patient_controller_1.createPatient);
// PUT /patients/:id — receptionist + superadmin
router.put('/:id', (0, auth_middleware_1.authorizeRoles)('superadmin', 'receptionist'), (0, validate_middleware_1.validateBody)(patient_validation_1.updatePatientSchema), patient_controller_1.updatePatient);
// DELETE /patients/:id (soft deactivate) — superadmin only
router.delete('/:id', (0, auth_middleware_1.authorizeRoles)('superadmin'), patient_controller_1.deactivatePatient);
exports.default = router;

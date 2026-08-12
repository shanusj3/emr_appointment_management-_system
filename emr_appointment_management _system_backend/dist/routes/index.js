"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = __importDefault(require("../modules/auth/auth.routes"));
const user_routes_1 = __importDefault(require("../modules/users/user.routes"));
const doctor_routes_1 = __importDefault(require("../modules/doctors/doctor.routes"));
const appointment_routes_1 = __importDefault(require("../modules/appointments/appointment.routes"));
const department_routes_1 = __importDefault(require("../modules/departments/department.routes"));
const patient_routes_1 = __importDefault(require("../modules/patients/patient.routes"));
const audit_routes_1 = __importDefault(require("../modules/audit/audit.routes"));
const swagger_1 = require("../docs/swagger");
const logger_1 = require("../config/logger");
const router = (0, express_1.Router)();
// Healthcheck
router.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        service: 'Express Backend API',
    });
});
// Logs endpoint
router.get('/logs', (_req, res) => {
    res.json({
        logs: logger_1.logger.getLogs(),
    });
});
// Swagger JSON Spec
router.get('/docs/swagger.json', swagger_1.swaggerSpecHandler);
// Feature Module Routes
router.use('/auth', auth_routes_1.default);
router.use('/users', user_routes_1.default);
router.use('/doctors', doctor_routes_1.default);
router.use('/appointments', appointment_routes_1.default);
router.use('/departments', department_routes_1.default);
router.use('/patients', patient_routes_1.default);
router.use('/audit', audit_routes_1.default);
exports.default = router;

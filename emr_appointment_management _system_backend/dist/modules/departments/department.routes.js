"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const validate_middleware_1 = require("../../common/middleware/validate.middleware");
const department_validation_1 = require("./department.validation");
const department_controller_1 = require("./department.controller");
const router = (0, express_1.Router)();
// All department routes require authentication
router.use(auth_middleware_1.authenticateToken);
// GET /departments — all authenticated roles can read
router.get('/', department_controller_1.getDepartments);
router.get('/:id', department_controller_1.getDepartmentById);
// POST/PUT/DELETE — superadmin only
router.post('/', (0, auth_middleware_1.authorizeRoles)('superadmin'), (0, validate_middleware_1.validateBody)(department_validation_1.createDepartmentSchema), department_controller_1.createDepartment);
router.put('/:id', (0, auth_middleware_1.authorizeRoles)('superadmin'), (0, validate_middleware_1.validateBody)(department_validation_1.updateDepartmentSchema), department_controller_1.updateDepartment);
router.delete('/:id', (0, auth_middleware_1.authorizeRoles)('superadmin'), department_controller_1.deleteDepartment);
exports.default = router;

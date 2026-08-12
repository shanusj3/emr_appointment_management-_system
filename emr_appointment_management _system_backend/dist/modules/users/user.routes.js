"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("./user.controller");
const validate_middleware_1 = require("../../common/middleware/validate.middleware");
const user_validation_1 = require("./user.validation");
const auth_middleware_1 = require("../../common/middleware/auth.middleware");
const router = (0, express_1.Router)();
const controller = new user_controller_1.UserController();
// All user routes require authentication
router.use(auth_middleware_1.authenticateToken);
// GET all users — admin only
router.get('/', (0, auth_middleware_1.authorizeRoles)('superadmin'), controller.getUsers);
// GET single user — admin only
router.get('/:id', (0, auth_middleware_1.authorizeRoles)('superadmin'), controller.getUserById);
// POST create user (receptionist/doctor) — admin only
router.post('/', (0, auth_middleware_1.authorizeRoles)('superadmin'), (0, validate_middleware_1.validateBody)(user_validation_1.createUserSchema), controller.createUser);
// PUT update user — admin only
router.put('/:id', (0, auth_middleware_1.authorizeRoles)('superadmin'), (0, validate_middleware_1.validateBody)(user_validation_1.updateUserSchema), controller.updateUser);
// DELETE user — admin only
router.delete('/:id', (0, auth_middleware_1.authorizeRoles)('superadmin'), controller.deleteUser);
exports.default = router;

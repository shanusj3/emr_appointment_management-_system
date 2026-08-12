"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDepartment = exports.updateDepartment = exports.createDepartment = exports.getDepartmentById = exports.getDepartments = void 0;
const department_service_1 = require("./department.service");
const response_1 = require("../../common/utils/response");
const constants_1 = require("../../common/constants");
const service = new department_service_1.DepartmentService();
const getDepartments = async (req, res, next) => {
    try {
        const includeInactive = req.query.includeInactive === 'true';
        const data = await service.getAll(includeInactive);
        (0, response_1.sendSuccess)(res, data, 'Departments retrieved successfully');
    }
    catch (err) {
        next(err);
    }
};
exports.getDepartments = getDepartments;
const getDepartmentById = async (req, res, next) => {
    try {
        const data = await service.getById(req.params.id);
        (0, response_1.sendSuccess)(res, data, 'Department retrieved successfully');
    }
    catch (err) {
        next(err);
    }
};
exports.getDepartmentById = getDepartmentById;
const createDepartment = async (req, res, next) => {
    try {
        const data = await service.create(req.body);
        (0, response_1.sendSuccess)(res, data, 'Department created successfully', constants_1.HTTP_STATUS.CREATED);
    }
    catch (err) {
        next(err);
    }
};
exports.createDepartment = createDepartment;
const updateDepartment = async (req, res, next) => {
    try {
        const data = await service.update(req.params.id, req.body);
        (0, response_1.sendSuccess)(res, data, 'Department updated successfully');
    }
    catch (err) {
        next(err);
    }
};
exports.updateDepartment = updateDepartment;
const deleteDepartment = async (req, res, next) => {
    try {
        await service.delete(req.params.id);
        (0, response_1.sendSuccess)(res, null, 'Department deleted successfully');
    }
    catch (err) {
        next(err);
    }
};
exports.deleteDepartment = deleteDepartment;

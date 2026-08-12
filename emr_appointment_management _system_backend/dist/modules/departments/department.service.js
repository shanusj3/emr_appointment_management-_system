"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepartmentService = void 0;
const department_model_1 = require("./department.model");
const errors_1 = require("../../common/errors");
class DepartmentService {
    async getAll(includeInactive = false) {
        const query = includeInactive ? {} : { isActive: true };
        return department_model_1.Department.find(query).sort({ name: 1 });
    }
    async getById(id) {
        const dept = await department_model_1.Department.findById(id);
        if (!dept)
            throw new errors_1.NotFoundError('Department not found');
        return dept;
    }
    async create(dto) {
        const existing = await department_model_1.Department.findOne({ name: { $regex: `^${dto.name}$`, $options: 'i' } });
        if (existing)
            throw new errors_1.BadRequestError('A department with this name already exists');
        return department_model_1.Department.create(dto);
    }
    async update(id, dto) {
        if (dto.name) {
            const existing = await department_model_1.Department.findOne({
                name: { $regex: `^${dto.name}$`, $options: 'i' },
                _id: { $ne: id },
            });
            if (existing)
                throw new errors_1.BadRequestError('A department with this name already exists');
        }
        const updated = await department_model_1.Department.findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true });
        if (!updated)
            throw new errors_1.NotFoundError('Department not found');
        return updated;
    }
    async delete(id) {
        const dept = await department_model_1.Department.findByIdAndDelete(id);
        if (!dept)
            throw new errors_1.NotFoundError('Department not found');
        return true;
    }
}
exports.DepartmentService = DepartmentService;

import { Department } from './department.model';
import { BadRequestError, NotFoundError } from '../../common/errors';
import type { CreateDepartmentDTO, UpdateDepartmentDTO } from './department.validation';

export class DepartmentService {
  public async getAll(includeInactive = false) {
    const query = includeInactive ? {} : { isActive: true };
    return Department.find(query).sort({ name: 1 });
  }

  public async getById(id: string) {
    const dept = await Department.findById(id);
    if (!dept) throw new NotFoundError('Department not found');
    return dept;
  }

  public async create(dto: CreateDepartmentDTO) {
    const existing = await Department.findOne({ name: { $regex: `^${dto.name}$`, $options: 'i' } });
    if (existing) throw new BadRequestError('A department with this name already exists');
    return Department.create(dto);
  }

  public async update(id: string, dto: UpdateDepartmentDTO) {
    if (dto.name) {
      const existing = await Department.findOne({
        name: { $regex: `^${dto.name}$`, $options: 'i' },
        _id: { $ne: id },
      });
      if (existing) throw new BadRequestError('A department with this name already exists');
    }
    const updated = await Department.findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true });
    if (!updated) throw new NotFoundError('Department not found');
    return updated;
  }

  public async delete(id: string) {
    const dept = await Department.findByIdAndDelete(id);
    if (!dept) throw new NotFoundError('Department not found');
    return true;
  }
}

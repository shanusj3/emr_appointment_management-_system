import { User, IUser } from './user.model';
import { hashPassword } from '../../common/utils/hash';
import { BadRequestError, NotFoundError } from '../../common/errors';

export class UserService {
  public async getUsers(page = 1, limit = 10, search = '') {
    const query: any = { role: { $in: ['receptionist', 'doctor'] } };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { role: { $regex: search, $options: 'i' } },
      ];
    }

    const totalItems = await User.countDocuments(query);
    const items = await User.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 })
      .select('-password');

    return { items, totalItems, page, limit };
  }

  public async getUserById(id: string) {
    const user = await User.findById(id).select('-password');
    if (!user) throw new NotFoundError(`User with ID ${id} not found`);
    return user;
  }

  public async createUser(dto: {
    email: string;
    password: string;
    name: string;
    role: 'receptionist' | 'doctor';
    phone?: string;
    doctorId?: string;
  }) {
    const existing = await User.findOne({ email: dto.email.toLowerCase() });
    if (existing) throw new BadRequestError('Email is already in use');

    const hashedPassword = await hashPassword(dto.password);
    const user = await User.create({
      email: dto.email.toLowerCase(),
      password: hashedPassword,
      name: dto.name,
      role: dto.role,
      phone: dto.phone,
      doctorId: dto.doctorId,
    });

    const { password: _, ...userClean } = user.toJSON() as any;
    return userClean;
  }

  public async updateUser(id: string, dto: {
    name?: string;
    role?: 'receptionist' | 'doctor';
    phone?: string;
    password?: string;
    doctorId?: string;
  }) {
    const user = await User.findById(id);
    if (!user) throw new NotFoundError(`User with ID ${id} not found`);

    const updates: any = { ...dto };
    if (dto.password) {
      updates.password = await hashPassword(dto.password);
    }

    const updated = await User.findByIdAndUpdate(id, updates, { new: true }).select('-password');
    return updated;
  }

  public async deleteUser(id: string) {
    const user = await User.findById(id);
    if (!user) throw new NotFoundError(`User with ID ${id} not found`);
    if (user.role === 'superadmin') throw new BadRequestError('Cannot delete the admin user');
    await User.findByIdAndDelete(id);
    return true;
  }
}

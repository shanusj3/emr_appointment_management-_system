"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const user_model_1 = require("./user.model");
const hash_1 = require("../../common/utils/hash");
const errors_1 = require("../../common/errors");
class UserService {
    async getUsers(page = 1, limit = 10, search = '') {
        const query = { role: { $in: ['receptionist', 'doctor'] } };
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { role: { $regex: search, $options: 'i' } },
            ];
        }
        const totalItems = await user_model_1.User.countDocuments(query);
        const items = await user_model_1.User.find(query)
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 })
            .select('-password');
        return { items, totalItems, page, limit };
    }
    async getUserById(id) {
        const user = await user_model_1.User.findById(id).select('-password');
        if (!user)
            throw new errors_1.NotFoundError(`User with ID ${id} not found`);
        return user;
    }
    async createUser(dto) {
        const existing = await user_model_1.User.findOne({ email: dto.email.toLowerCase() });
        if (existing)
            throw new errors_1.BadRequestError('Email is already in use');
        const hashedPassword = await (0, hash_1.hashPassword)(dto.password);
        const user = await user_model_1.User.create({
            email: dto.email.toLowerCase(),
            password: hashedPassword,
            name: dto.name,
            role: dto.role,
            phone: dto.phone,
            doctorId: dto.doctorId,
        });
        const { password: _, ...userClean } = user.toJSON();
        return userClean;
    }
    async updateUser(id, dto) {
        const user = await user_model_1.User.findById(id);
        if (!user)
            throw new errors_1.NotFoundError(`User with ID ${id} not found`);
        const updates = { ...dto };
        if (dto.password) {
            updates.password = await (0, hash_1.hashPassword)(dto.password);
        }
        const updated = await user_model_1.User.findByIdAndUpdate(id, updates, { new: true }).select('-password');
        return updated;
    }
    async deleteUser(id) {
        const user = await user_model_1.User.findById(id);
        if (!user)
            throw new errors_1.NotFoundError(`User with ID ${id} not found`);
        if (user.role === 'superadmin')
            throw new errors_1.BadRequestError('Cannot delete the admin user');
        await user_model_1.User.findByIdAndDelete(id);
        return true;
    }
}
exports.UserService = UserService;

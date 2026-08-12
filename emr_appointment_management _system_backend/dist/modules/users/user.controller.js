"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const user_service_1 = require("./user.service");
const response_1 = require("../../common/utils/response");
const pagination_1 = require("../../common/utils/pagination");
const constants_1 = require("../../common/constants");
class UserController {
    userService = new user_service_1.UserService();
    getUsers = async (req, res, next) => {
        try {
            const { page, limit, search } = (0, pagination_1.getPaginationParams)(req.query);
            const result = await this.userService.getUsers(page, limit, search);
            return (0, response_1.sendPaginated)(res, result.items, result.totalItems, result.page, result.limit);
        }
        catch (err) {
            next(err);
        }
    };
    getUserById = async (req, res, next) => {
        try {
            const user = await this.userService.getUserById(req.params.id);
            return (0, response_1.sendSuccess)(res, user, 'User retrieved successfully');
        }
        catch (err) {
            next(err);
        }
    };
    createUser = async (req, res, next) => {
        try {
            const user = await this.userService.createUser(req.body);
            return (0, response_1.sendSuccess)(res, user, 'User created successfully', constants_1.HTTP_STATUS.CREATED);
        }
        catch (err) {
            next(err);
        }
    };
    updateUser = async (req, res, next) => {
        try {
            const user = await this.userService.updateUser(req.params.id, req.body);
            return (0, response_1.sendSuccess)(res, user, 'User updated successfully');
        }
        catch (err) {
            next(err);
        }
    };
    deleteUser = async (req, res, next) => {
        try {
            await this.userService.deleteUser(req.params.id);
            return (0, response_1.sendSuccess)(res, null, 'User deleted successfully');
        }
        catch (err) {
            next(err);
        }
    };
}
exports.UserController = UserController;

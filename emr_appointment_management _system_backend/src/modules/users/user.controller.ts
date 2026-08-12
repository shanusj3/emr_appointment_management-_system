import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { getPaginationParams } from '../../common/utils/pagination';
import { HTTP_STATUS } from '../../common/constants';

export class UserController {
  private userService = new UserService();

  public getUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, search } = getPaginationParams(req.query as any);
      const result = await this.userService.getUsers(page, limit, search);
      return sendPaginated(res, result.items, result.totalItems, result.page, result.limit);
    } catch (err) {
      next(err);
    }
  };

  public getUserById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.userService.getUserById(req.params.id);
      return sendSuccess(res, user, 'User retrieved successfully');
    } catch (err) {
      next(err);
    }
  };

  public createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.userService.createUser(req.body);
      return sendSuccess(res, user, 'User created successfully', HTTP_STATUS.CREATED);
    } catch (err) {
      next(err);
    }
  };

  public updateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.userService.updateUser(req.params.id, req.body);
      return sendSuccess(res, user, 'User updated successfully');
    } catch (err) {
      next(err);
    }
  };

  public deleteUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.userService.deleteUser(req.params.id);
      return sendSuccess(res, null, 'User deleted successfully');
    } catch (err) {
      next(err);
    }
  };
}

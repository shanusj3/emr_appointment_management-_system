import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { sendSuccess } from '../../common/utils/response';
import { HTTP_STATUS } from '../../common/constants';
import { AuthenticatedRequest } from '../../common/types';

export class AuthController {
  private authService = new AuthService();

  private setCookies(res: Response, accessToken: string, refreshToken: string) {
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, 
    });
  }

  public register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.authService.register(req.body);
      this.setCookies(res, result.accessToken, result.refreshToken);
      return sendSuccess(res, { user: result.user }, 'User registered successfully', HTTP_STATUS.CREATED);
    } catch (err) {
      next(err);
    }
  };

  public login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.authService.login(req.body);
      this.setCookies(res, result.accessToken, result.refreshToken);
      return sendSuccess(res, { user: result.user }, 'Login successful');
    } catch (err) {
      next(err);
    }
  };

  public refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.cookies?.refreshToken || req.body.refreshToken;
      const result = await this.authService.refreshToken(token);
      this.setCookies(res, result.accessToken, result.refreshToken);
      return sendSuccess(res, null, 'Token refreshed successfully');
    } catch (err) {
      next(err);
    }
  };

  public logout = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const token = req.cookies?.refreshToken || req.body.refreshToken;
      if (token) {
        await this.authService.logout(
          token,
          req.user?.id || '',
          req.user?.name || 'Unknown',
          req.user?.role || 'Unknown'
        );
      }
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');
      return sendSuccess(res, null, 'Logged out successfully');
    } catch (err) {
      next(err);
    }
  };

  public me = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      return sendSuccess(res, req.user, 'Current user profile retrieved');
    } catch (err) {
      next(err);
    }
  };
}

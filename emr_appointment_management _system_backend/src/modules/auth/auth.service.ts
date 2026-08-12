import { User } from '../users/user.model';
import { RefreshToken } from './auth.model';
import { RegisterDTO, LoginDTO, AuthResponseDTO } from './auth.types';
import { hashPassword, comparePassword } from '../../common/utils/hash';
import { generateToken } from '../../common/utils/jwt';
import { generateId, sanitizeObject } from '../../common/utils/helpers';
import { BadRequestError, UnauthorizedError } from '../../common/errors';
import { auditLog } from '../audit/audit.service';

export class AuthService {
  public async register(dto: RegisterDTO): Promise<AuthResponseDTO> {
    const existing = await User.findOne({ email: dto.email.toLowerCase() });
    if (existing) {
      throw new BadRequestError('Email is already registered');
    }

    const hashedPassword = await hashPassword(dto.password!);
    const role = dto.role || 'receptionist';

    const newUser = await User.create({
      email: dto.email.toLowerCase(),
      password: hashedPassword,
      name: dto.name,
      role,
    });

    const payload = {
      id: newUser.id,
      email: newUser.email,
      role: newUser.role as 'superadmin' | 'receptionist' | 'doctor',
      name: newUser.name,
    };

    const accessToken = generateToken(payload);
    const refreshToken = generateId('rf_tok');

    await RefreshToken.create({
      userId: newUser.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    const userClean = sanitizeObject(newUser.toJSON(), ['password']) as any;

    return {
      user: userClean,
      accessToken,
      refreshToken,
    };
  }

  public async login(dto: LoginDTO): Promise<AuthResponseDTO> {
    const user = await User.findOne({ email: dto.email.toLowerCase() });
    if (!user || !user.password) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await comparePassword(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      ...(user.doctorId ? { doctorId: user.doctorId.toString() } : {}),
    };

    const accessToken = generateToken(payload);
    const refreshToken = generateId('rf_tok');

    await RefreshToken.create({
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    auditLog({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'LOGIN',
      entity: 'Auth',
      description: 'User logged in successfully',
    });

    const userClean = sanitizeObject(user.toJSON(), ['password']) as any;

    return {
      user: userClean,
      accessToken,
      refreshToken,
    };
  }

  public async refreshToken(refreshTokenStr: string) {
    if (!refreshTokenStr) throw new UnauthorizedError('No refresh token provided');

    const savedToken = await RefreshToken.findOne({ token: refreshTokenStr });
    if (!savedToken) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (savedToken.expiresAt < new Date()) {
      await RefreshToken.deleteOne({ token: refreshTokenStr });
      throw new UnauthorizedError('Refresh token expired');
    }

    const user = await User.findById(savedToken.userId);
    if (!user) {
      throw new UnauthorizedError('User no longer exists');
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      ...(user.doctorId ? { doctorId: user.doctorId.toString() } : {}),
    };

    const newAccessToken = generateToken(payload);
    const newRefreshToken = generateId('rf_tok');

    // Rotate refresh token
    await RefreshToken.deleteOne({ token: refreshTokenStr });
    await RefreshToken.create({
      userId: user.id,
      token: newRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  public async logout(refreshTokenStr: string, userId: string, userName: string, userRole: string) {
    await RefreshToken.deleteOne({ token: refreshTokenStr });
    
    if (userId) {
      auditLog({
        userId,
        userName,
        userRole,
        action: 'LOGOUT',
        entity: 'Auth',
        description: 'User logged out',
      });
    }

    return true;
  }
}

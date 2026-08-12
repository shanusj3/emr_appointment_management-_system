import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { UserPayload } from '../types';

export const generateToken = (payload: UserPayload): string => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as any,
  };
  return jwt.sign(payload, env.JWT_SECRET as Secret, options);
};

export const verifyToken = (token: string): UserPayload => {
  return jwt.verify(token, env.JWT_SECRET as Secret) as UserPayload;
};

export const decodeToken = (token: string): any => {
  return jwt.decode(token);
};

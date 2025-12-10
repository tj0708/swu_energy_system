import jwt from 'jsonwebtoken';
import config from '../config/env';
import { UserRole } from '../types';

export interface JwtPayload {
  userId: number;
  username: string;
  role: UserRole;
}

/**
 * 生成 JWT 令牌
 */
export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as string,
  } as jwt.SignOptions);
};

/**
 * 验证 JWT 令牌
 */
export const verifyToken = (token: string): JwtPayload => {
  try {
    const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;
    return decoded;
  } catch (error) {
    throw error;
  }
};

/**
 * 从请求头中提取令牌
 */
export const extractTokenFromHeader = (authHeader?: string): string | null => {
  if (!authHeader) {
    return null;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }

  return parts[1];
};

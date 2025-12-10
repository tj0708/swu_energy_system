import { Response, NextFunction } from 'express';
import { AuthRequest, AuthenticationError } from '../types';
import { verifyToken, extractTokenFromHeader } from '../utils/jwt';
import logger from '../utils/logger';

/**
 * JWT 认证中间件
 * 验证请求头中的 JWT 令牌，并将用户信息附加到请求对象
 */
export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    // 从请求头中提取令牌
    const token = extractTokenFromHeader(req.headers.authorization);

    if (!token) {
      throw new AuthenticationError('缺少认证令牌');
    }

    // 验证令牌
    const payload = verifyToken(token);

    // 将用户信息附加到请求对象
    req.user = {
      userId: payload.userId,
      username: payload.username,
      role: payload.role,
    };

    logger.debug('User authenticated', {
      userId: payload.userId,
      username: payload.username,
    });

    next();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      res.status(401).json({
        code: 0,
        msg: error.message,
        data: null,
      });
      return;
    }

    // JWT 验证错误
    res.status(401).json({
      code: 0,
      msg: '认证失败，令牌无效或已过期',
      data: null,
    });
  }
};

/**
 * 可选认证中间件
 * 如果提供了令牌则验证，否则继续执行
 */
export const optionalAuthenticate = (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);

    if (token) {
      const payload = verifyToken(token);
      req.user = {
        userId: payload.userId,
        username: payload.username,
        role: payload.role,
      };
    }

    next();
  } catch (error) {
    // 令牌无效时也继续执行
    next();
  }
};

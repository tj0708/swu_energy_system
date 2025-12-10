import { Request, Response, NextFunction } from 'express';
import { AppError } from '../types';
import logger from '../utils/logger';

/**
 * 全局错误处理中间件
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  // 记录错误日志
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // 如果是自定义应用错误
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      code: 0,
      msg: err.message,
      data: null,
    });
  }

  // Sequelize 验证错误
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      code: 0,
      msg: '数据验证失败',
      data: null,
    });
  }

  // Sequelize 唯一性约束错误
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      code: 0,
      msg: '数据已存在，违反唯一性约束',
      data: null,
    });
  }

  // Sequelize 外键约束错误
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      code: 0,
      msg: '关联数据不存在或存在依赖关系',
      data: null,
    });
  }

  // JWT 错误
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      code: 0,
      msg: '无效的认证令牌',
      data: null,
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      code: 0,
      msg: '认证令牌已过期',
      data: null,
    });
  }

  // 默认服务器错误
  return res.status(500).json({
    code: 0,
    msg: process.env.NODE_ENV === 'production' ? '服务器内部错误' : err.message,
    data: null,
  });
};

/**
 * 404 错误处理中间件
 */
export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    code: 0,
    msg: `路径 ${req.path} 不存在`,
    data: null,
  });
};

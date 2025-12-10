import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

/**
 * 统一响应格式中间件
 * 为 Response 对象添加 success 和 error 方法
 */
declare global {
  namespace Express {
    interface Response {
      success<T = any>(data: T, message?: string): void;
      error(message: string, statusCode?: number): void;
    }
  }
}

export const responseFormatter = (_req: Request, res: Response, next: NextFunction) => {
  // 成功响应
  res.success = function <T = any>(data: T, message: string = 'success') {
    const response: ApiResponse<T> = {
      code: 1,
      msg: message,
      data: data,
    };
    return this.json(response);
  };

  // 错误响应
  res.error = function (message: string, statusCode: number = 400) {
    const response: ApiResponse = {
      code: 0,
      msg: message,
      data: null,
    };
    return this.status(statusCode).json(response);
  };

  next();
};

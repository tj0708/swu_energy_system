import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';

/**
 * 验证结果处理中间件
 * 检查 express-validator 的验证结果，如果有错误则返回 400
 */
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((error) => {
      if (error.type === 'field') {
        return `${error.path}: ${error.msg}`;
      }
      return error.msg;
    });

    res.status(400).json({
      code: 0,
      msg: '参数验证失败',
      data: {
        errors: errorMessages,
      },
    });
    return;
  }

  next();
};

/**
 * 验证中间件包装器
 * 将验证规则和错误处理组合在一起
 */
export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // 依次执行所有验证规则
    for (const validation of validations) {
      await validation.run(req);
    }

    // 处理验证错误
    handleValidationErrors(req, res, next);
  };
};

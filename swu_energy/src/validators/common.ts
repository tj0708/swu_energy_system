import { body, param, query } from 'express-validator';

/**
 * 分页参数验证
 */
export const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('页码必须是大于 0 的整数')
    .toInt(),
  query('pageSize')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('每页记录数必须是 1-100 之间的整数')
    .toInt(),
];

/**
 * ID 参数验证（数字类型）
 */
export const numericIdValidation = (paramName: string = 'id') => [
  param(paramName)
    .isInt({ min: 1 })
    .withMessage(`${paramName} 必须是大于 0 的整数`)
    .toInt(),
];

/**
 * ID 参数验证（字符串类型）
 */
export const stringIdValidation = (paramName: string = 'id') => [
  param(paramName)
    .isString()
    .trim()
    .notEmpty()
    .withMessage(`${paramName} 不能为空`),
];

/**
 * 日期时间验证
 */
export const dateTimeValidation = (fieldName: string, isOptional: boolean = false) => {
  const validator = isOptional ? query(fieldName).optional() : query(fieldName);

  return validator
    .isISO8601()
    .withMessage(`${fieldName} 必须是有效的日期时间格式 (ISO 8601)`)
    .toDate();
};

/**
 * 枚举值验证
 */
export const enumValidation = (fieldName: string, enumValues: string[], location: 'body' | 'query' = 'body') => {
  const validator = location === 'body' ? body(fieldName) : query(fieldName);

  return validator
    .isIn(enumValues)
    .withMessage(`${fieldName} 必须是以下值之一: ${enumValues.join(', ')}`);
};

/**
 * 非空字符串验证
 */
export const nonEmptyStringValidation = (fieldName: string, maxLength?: number) => {
  let validator = body(fieldName)
    .isString()
    .trim()
    .notEmpty()
    .withMessage(`${fieldName} 不能为空`);

  if (maxLength) {
    validator = validator
      .isLength({ max: maxLength })
      .withMessage(`${fieldName} 长度不能超过 ${maxLength} 个字符`);
  }

  return validator;
};

/**
 * 可选字符串验证
 */
export const optionalStringValidation = (fieldName: string, maxLength?: number) => {
  let validator = body(fieldName)
    .optional()
    .isString()
    .trim();

  if (maxLength) {
    validator = validator
      .isLength({ max: maxLength })
      .withMessage(`${fieldName} 长度不能超过 ${maxLength} 个字符`);
  }

  return validator;
};

/**
 * 数字验证
 */
export const numberValidation = (fieldName: string, min?: number, max?: number) => {
  let validator = body(fieldName)
    .isNumeric()
    .withMessage(`${fieldName} 必须是数字`)
    .toFloat();

  if (min !== undefined) {
    validator = validator
      .isFloat({ min })
      .withMessage(`${fieldName} 必须大于等于 ${min}`);
  }

  if (max !== undefined) {
    validator = validator
      .isFloat({ max })
      .withMessage(`${fieldName} 必须小于等于 ${max}`);
  }

  return validator;
};

/**
 * 可选数字验证
 */
export const optionalNumberValidation = (fieldName: string, min?: number, max?: number) => {
  let validator = body(fieldName)
    .optional()
    .isNumeric()
    .withMessage(`${fieldName} 必须是数字`)
    .toFloat();

  if (min !== undefined) {
    validator = validator
      .isFloat({ min })
      .withMessage(`${fieldName} 必须大于等于 ${min}`);
  }

  if (max !== undefined) {
    validator = validator
      .isFloat({ max })
      .withMessage(`${fieldName} 必须小于等于 ${max}`);
  }

  return validator;
};

/**
 * 布尔值验证
 */
export const booleanValidation = (fieldName: string, isOptional: boolean = false) => {
  const validator = isOptional ? body(fieldName).optional() : body(fieldName);

  return validator
    .isBoolean()
    .withMessage(`${fieldName} 必须是布尔值`)
    .toBoolean();
};

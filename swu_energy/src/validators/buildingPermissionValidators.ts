import { body, query } from 'express-validator';
import { numericIdValidation, nonEmptyStringValidation, enumValidation } from './common';
import { PermissionLevel } from '../types';

export const getPermissionsByUserValidation = [
  query('user_id')
    .isInt({ min: 1 })
    .withMessage('user_id 必须是大于 0 的整数')
    .toInt(),
];

export const getPermissionsByBuildingValidation = [
  query('building_id')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('building_id 不能为空'),
];

export const createPermissionValidation = [
  body('user_id')
    .isInt({ min: 1 })
    .withMessage('user_id 必须是大于 0 的整数')
    .toInt(),
  nonEmptyStringValidation('building_id', 50),
  enumValidation('permission_level', Object.values(PermissionLevel)),
];

export const updatePermissionValidation = [
  body('permission_id')
    .isInt({ min: 1 })
    .withMessage('permission_id 必须是大于 0 的整数')
    .toInt(),
  enumValidation('permission_level', Object.values(PermissionLevel)),
];

export const deletePermissionValidation = numericIdValidation('id');

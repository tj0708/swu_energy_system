import { body } from 'express-validator';
import {
  paginationValidation,
  stringIdValidation,
  nonEmptyStringValidation,
  optionalStringValidation,
  optionalNumberValidation,
} from './common';

export const getMetersPaginatedValidation = [
  ...paginationValidation,
  optionalStringValidation('meter_name', 200),
  optionalStringValidation('building_id', 50),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active 必须是布尔值')
    .toBoolean(),
];

export const getMeterByIdValidation = stringIdValidation('id');

export const createMeterValidation = [
  nonEmptyStringValidation('meter_id', 50),
  nonEmptyStringValidation('meter_name', 200),
  nonEmptyStringValidation('building_id', 50),
  optionalStringValidation('parent_meter_id', 50),
  optionalStringValidation('installation_location', 200),
  optionalNumberValidation('voltage_ratio', 1),
  optionalNumberValidation('current_ratio', 1),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active 必须是布尔值')
    .toBoolean(),
  body('remarks')
    .optional()
    .isString()
    .trim()
    .withMessage('remarks 必须是字符串'),
];

export const updateMeterValidation = [
  nonEmptyStringValidation('meter_id', 50),
  optionalStringValidation('meter_name', 200),
  optionalStringValidation('building_id', 50),
  body('parent_meter_id')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null || value === '') return true;
      if (typeof value === 'string' && value.length <= 50) return true;
      throw new Error('parent_meter_id 格式不正确');
    }),
  optionalStringValidation('installation_location', 200),
  optionalNumberValidation('voltage_ratio', 1),
  optionalNumberValidation('current_ratio', 1),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active 必须是布尔值')
    .toBoolean(),
  body('remarks')
    .optional()
    .isString()
    .trim()
    .withMessage('remarks 必须是字符串'),
];

export const deleteMeterValidation = stringIdValidation('id');

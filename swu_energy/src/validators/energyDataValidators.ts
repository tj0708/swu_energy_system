import { body, query } from 'express-validator';
import {
  paginationValidation,
  numericIdValidation,
  nonEmptyStringValidation,
  optionalStringValidation,
  numberValidation,
  optionalNumberValidation,
} from './common';

export const getEnergyDataPaginatedValidation = [
  ...paginationValidation,
  optionalStringValidation('meter_id', 50),
  optionalStringValidation('building_id', 50),
  query('start_time')
    .optional()
    .isISO8601()
    .withMessage('start_time 必须是有效的日期时间格式 (ISO 8601)')
    .toDate(),
  query('end_time')
    .optional()
    .isISO8601()
    .withMessage('end_time 必须是有效的日期时间格式 (ISO 8601)')
    .toDate(),
];

export const createEnergyDataValidation = [
  nonEmptyStringValidation('meter_id', 50),
  body('reading_time')
    .isISO8601()
    .withMessage('reading_time 必须是有效的日期时间格式 (ISO 8601)')
    .toDate(),
  numberValidation('total_kwh', 0),
  optionalNumberValidation('kwh_forward', 0),
  optionalNumberValidation('ap_power', 0),
  optionalNumberValidation('voltage', 0),
  optionalNumberValidation('current', 0),
];

export const bulkImportEnergyDataValidation = [
  body('data')
    .isArray({ min: 1 })
    .withMessage('data 必须是非空数组'),
  body('data.*.meter_id')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('meter_id 不能为空')
    .isLength({ max: 50 })
    .withMessage('meter_id 长度不能超过 50 个字符'),
  body('data.*.reading_time')
    .isISO8601()
    .withMessage('reading_time 必须是有效的日期时间格式 (ISO 8601)'),
  body('data.*.total_kwh')
    .isNumeric()
    .withMessage('total_kwh 必须是数字')
    .isFloat({ min: 0 })
    .withMessage('total_kwh 必须大于等于 0'),
];

export const getStatisticsValidation = [
  optionalStringValidation('meter_id', 50),
  optionalStringValidation('building_id', 50),
  query('start_time')
    .optional()
    .isISO8601()
    .withMessage('start_time 必须是有效的日期时间格式 (ISO 8601)')
    .toDate(),
  query('end_time')
    .optional()
    .isISO8601()
    .withMessage('end_time 必须是有效的日期时间格式 (ISO 8601)')
    .toDate(),
  query('group_by')
    .optional()
    .isIn(['day', 'month', 'year'])
    .withMessage('group_by 必须是以下值之一: day, month, year'),
];

export const deleteEnergyDataValidation = numericIdValidation('id');

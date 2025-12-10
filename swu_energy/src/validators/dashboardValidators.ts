import { query } from 'express-validator';
import { BuildingType } from '../types';

export const getStatisticsDashboardValidation = [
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
  query('campus_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('campus_id 必须是大于 0 的整数')
    .toInt(),
  query('building_type')
    .optional()
    .isIn(Object.values(BuildingType))
    .withMessage(`building_type 必须是以下值之一: ${Object.values(BuildingType).join(', ')}`),
];

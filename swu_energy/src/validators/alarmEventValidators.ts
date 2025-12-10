import { body, query } from 'express-validator';
import {
  paginationValidation,
  numericIdValidation,
  optionalStringValidation,
  enumValidation,
} from './common';
import { EventStatus } from '../types';

export const getEventsPaginatedValidation = [
  ...paginationValidation,
  query('rule_id').optional().isInt({ min: 1 }).withMessage('rule_id 必须是大于 0 的整数').toInt(),
  optionalStringValidation('meter_id', 50),
  optionalStringValidation('building_id', 50),
  body('status')
    .optional()
    .isIn(Object.values(EventStatus))
    .withMessage(`status 必须是以下值之一: ${Object.values(EventStatus).join(', ')}`),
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

export const updateEventStatusValidation = [
  body('event_id')
    .isInt({ min: 1 })
    .withMessage('event_id 必须是大于 0 的整数')
    .toInt(),
  enumValidation('status', Object.values(EventStatus)),
];

export const bulkUpdateEventStatusValidation = [
  body('event_ids')
    .isArray({ min: 1 })
    .withMessage('event_ids 必须是非空数组'),
  body('event_ids.*')
    .isInt({ min: 1 })
    .withMessage('event_ids 中的每个元素必须是大于 0 的整数'),
  enumValidation('status', Object.values(EventStatus)),
];

export const deleteEventValidation = numericIdValidation('id');

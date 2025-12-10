import { body } from 'express-validator';
import {
  paginationValidation,
  numericIdValidation,
  nonEmptyStringValidation,
  optionalStringValidation,
  numberValidation,
  optionalNumberValidation,
  booleanValidation,
  enumValidation,
} from './common';
import { TargetType, RuleType } from '../types';

export const getRulesPaginatedValidation = [
  ...paginationValidation,
  optionalStringValidation('rule_name', 200),
  body('target_type')
    .optional()
    .isIn(Object.values(TargetType))
    .withMessage(`target_type 必须是以下值之一: ${Object.values(TargetType).join(', ')}`),
  body('is_enabled')
    .optional()
    .isBoolean()
    .withMessage('is_enabled 必须是布尔值')
    .toBoolean(),
];

export const getRuleByIdValidation = numericIdValidation('id');

export const createRuleValidation = [
  nonEmptyStringValidation('rule_name', 200),
  enumValidation('target_type', Object.values(TargetType)),
  nonEmptyStringValidation('target_id', 50),
  enumValidation('rule_type', Object.values(RuleType)),
  numberValidation('threshold', 0),
  body('condition_json')
    .optional()
    .isString()
    .trim()
    .withMessage('condition_json 必须是字符串'),
  body('is_enabled')
    .optional()
    .isBoolean()
    .withMessage('is_enabled 必须是布尔值')
    .toBoolean(),
];

export const updateRuleValidation = [
  body('rule_id')
    .isInt({ min: 1 })
    .withMessage('rule_id 必须是大于 0 的整数')
    .toInt(),
  optionalStringValidation('rule_name', 200),
  body('target_type')
    .optional()
    .isIn(Object.values(TargetType))
    .withMessage(`target_type 必须是以下值之一: ${Object.values(TargetType).join(', ')}`),
  optionalStringValidation('target_id', 50),
  body('rule_type')
    .optional()
    .isIn(Object.values(RuleType))
    .withMessage(`rule_type 必须是以下值之一: ${Object.values(RuleType).join(', ')}`),
  optionalNumberValidation('threshold', 0),
  body('condition_json')
    .optional()
    .isString()
    .trim()
    .withMessage('condition_json 必须是字符串'),
  body('is_enabled')
    .optional()
    .isBoolean()
    .withMessage('is_enabled 必须是布尔值')
    .toBoolean(),
];

export const deleteRuleValidation = numericIdValidation('id');

export const toggleRuleStatusValidation = [
  ...numericIdValidation('id'),
  booleanValidation('is_enabled'),
];

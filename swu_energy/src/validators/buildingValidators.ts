import { body } from 'express-validator';
import {
  paginationValidation,
  stringIdValidation,
  nonEmptyStringValidation,
  optionalStringValidation,
  optionalNumberValidation,
  enumValidation,
} from './common';
import { BuildingType } from '../types';

export const getBuildingsPaginatedValidation = [
  ...paginationValidation,
  optionalStringValidation('building_name', 200),
  body('building_type')
    .optional()
    .isIn(Object.values(BuildingType))
    .withMessage(`building_type 必须是以下值之一: ${Object.values(BuildingType).join(', ')}`),
  body('campus_id').optional().isInt({ min: 1 }).withMessage('campus_id 必须是大于 0 的整数').toInt(),
];

export const getBuildingByIdValidation = stringIdValidation('id');

export const createBuildingValidation = [
  nonEmptyStringValidation('building_id', 50),
  nonEmptyStringValidation('building_name', 200),
  enumValidation('building_type', Object.values(BuildingType)),
  body('campus_id')
    .isInt({ min: 1 })
    .withMessage('campus_id 必须是大于 0 的整数')
    .toInt(),
  optionalNumberValidation('floor_count', 1),
  optionalNumberValidation('total_area', 0),
];

export const updateBuildingValidation = [
  nonEmptyStringValidation('building_id', 50),
  optionalStringValidation('building_name', 200),
  body('building_type')
    .optional()
    .isIn(Object.values(BuildingType))
    .withMessage(`building_type 必须是以下值之一: ${Object.values(BuildingType).join(', ')}`),
  body('campus_id').optional().isInt({ min: 1 }).withMessage('campus_id 必须是大于 0 的整数').toInt(),
  optionalNumberValidation('floor_count', 1),
  optionalNumberValidation('total_area', 0),
];

export const deleteBuildingValidation = stringIdValidation('id');

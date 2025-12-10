import { body } from 'express-validator';
import { nonEmptyStringValidation, numericIdValidation, paginationValidation } from './common';

export const createCampusValidation = [
  nonEmptyStringValidation('campus_name', 100),
];

export const updateCampusValidation = [
  body('campus_id')
    .isInt({ min: 1 })
    .withMessage('campus_id 必须是大于 0 的整数')
    .toInt(),
  nonEmptyStringValidation('campus_name', 100),
];

export const getCampusByIdValidation = numericIdValidation('id');

export const deleteCampusValidation = numericIdValidation('id');

export const getCampusesPaginatedValidation = paginationValidation;

import { Router } from 'express';
import CampusController from '../controllers/CampusController';
import { authenticate } from '../middlewares/auth';
import { requireRole } from '../middlewares/authorization';
import { validate } from '../middlewares/validation';
import { UserRole } from '../types';
import {
  createCampusValidation,
  updateCampusValidation,
  getCampusByIdValidation,
  deleteCampusValidation,
  getCampusesPaginatedValidation,
} from '../validators/campusValidators';

const router = Router();

// 所有路由都需要认证
router.use(authenticate);

// GET /api/campus - 查询所有校区（支持分页）
router.get(
  '/',
  validate(getCampusesPaginatedValidation),
  CampusController.getCampusesPaginated.bind(CampusController)
);

// GET /api/campus/:id - 根据 ID 查询校区
router.get(
  '/:id',
  validate(getCampusByIdValidation),
  CampusController.getCampusById.bind(CampusController)
);

// POST /api/campus - 添加校区（仅管理员）
router.post(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(createCampusValidation),
  CampusController.createCampus.bind(CampusController)
);

// PUT /api/campus - 修改校区（仅管理员）
router.put(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(updateCampusValidation),
  CampusController.updateCampus.bind(CampusController)
);

// DELETE /api/campus/:id - 删除校区（仅超级管理员）
router.delete(
  '/:id',
  requireRole([UserRole.SUPER_ADMIN]),
  validate(deleteCampusValidation),
  CampusController.deleteCampus.bind(CampusController)
);

export default router;

import { Router } from 'express';
import BuildingPermissionController from '../controllers/BuildingPermissionController';
import { authenticate } from '../middlewares/auth';
import { requireRole } from '../middlewares/authorization';
import { validate } from '../middlewares/validation';
import { UserRole } from '../types';
import {
  getPermissionsByUserValidation,
  getPermissionsByBuildingValidation,
  createPermissionValidation,
  updatePermissionValidation,
  deletePermissionValidation,
} from '../validators/buildingPermissionValidators';

const router = Router();

// 所有路由都需要认证
router.use(authenticate);

// 按用户查询权限
router.get(
  '/by-user',
  validate(getPermissionsByUserValidation),
  BuildingPermissionController.getPermissionsByUser
);

// 按建筑查询权限
router.get(
  '/by-building',
  validate(getPermissionsByBuildingValidation),
  BuildingPermissionController.getPermissionsByBuilding
);

// 添加权限（仅管理员）
router.post(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(createPermissionValidation),
  BuildingPermissionController.createPermission
);

// 修改权限（仅管理员）
router.put(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(updatePermissionValidation),
  BuildingPermissionController.updatePermission
);

// 删除权限（仅管理员）
router.delete(
  '/:id',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(deletePermissionValidation),
  BuildingPermissionController.deletePermission
);

export default router;

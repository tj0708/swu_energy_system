import { Router } from 'express';
import BuildingController from '../controllers/BuildingController';
import { authenticate } from '../middlewares/auth';
import { requireRole } from '../middlewares/authorization';
import { validate } from '../middlewares/validation';
import { UserRole } from '../types';
import {
  getBuildingsPaginatedValidation,
  getBuildingByIdValidation,
  createBuildingValidation,
  updateBuildingValidation,
  deleteBuildingValidation,
} from '../validators/buildingValidators';

const router = Router();

// 所有路由都需要认证
router.use(authenticate);

// 查询所有建筑（不分页）
router.get('/all', BuildingController.getAllBuildings);

// 分页查询建筑（支持多条件过滤）
router.get('/', validate(getBuildingsPaginatedValidation), BuildingController.getBuildingsPaginated);

// 根据 ID 查询建筑
router.get('/:id', validate(getBuildingByIdValidation), BuildingController.getBuildingById);

// 添加建筑（仅管理员）
router.post(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(createBuildingValidation),
  BuildingController.createBuilding
);

// 修改建筑（仅管理员）
router.put(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(updateBuildingValidation),
  BuildingController.updateBuilding
);

// 删除建筑（仅管理员）
router.delete(
  '/:id',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(deleteBuildingValidation),
  BuildingController.deleteBuilding
);

export default router;

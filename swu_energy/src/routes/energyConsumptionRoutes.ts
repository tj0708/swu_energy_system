import { Router } from 'express';
import EnergyConsumptionController from '../controllers/EnergyConsumptionController';
import { authenticate } from '../middlewares/auth';
import { requireRole } from '../middlewares/authorization';
import { validate } from '../middlewares/validation';
import { UserRole } from '../types';
import {
  getEnergyDataPaginatedValidation,
  createEnergyDataValidation,
  bulkImportEnergyDataValidation,
  getStatisticsValidation,
  deleteEnergyDataValidation,
} from '../validators/energyDataValidators';

const router = Router();

// 所有路由都需要认证
router.use(authenticate);

// 分页查询能耗数据
router.get(
  '/',
  validate(getEnergyDataPaginatedValidation),
  EnergyConsumptionController.getEnergyDataPaginated
);

// 获取能耗统计
router.get(
  '/statistics',
  validate(getStatisticsValidation),
  EnergyConsumptionController.getStatistics
);

// 添加单条能耗数据（仅管理员）
router.post(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(createEnergyDataValidation),
  EnergyConsumptionController.createEnergyData
);

// 批量导入能耗数据（仅管理员）
router.post(
  '/bulk-import',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(bulkImportEnergyDataValidation),
  EnergyConsumptionController.bulkImportEnergyData
);

// 删除能耗数据（仅管理员）
router.delete(
  '/:id',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(deleteEnergyDataValidation),
  EnergyConsumptionController.deleteEnergyData
);

export default router;

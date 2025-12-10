import { Router } from 'express';
import MeterController from '../controllers/MeterController';
import { authenticate } from '../middlewares/auth';
import { requireRole } from '../middlewares/authorization';
import { validate } from '../middlewares/validation';
import { UserRole } from '../types';
import {
  getMetersPaginatedValidation,
  getMeterByIdValidation,
  createMeterValidation,
  updateMeterValidation,
  deleteMeterValidation,
} from '../validators/meterValidators';

const router = Router();

// 所有路由都需要认证
router.use(authenticate);

// 查询所有电表（不分页）
router.get('/all', MeterController.getAllMeters);

// 分页查询电表
router.get('/', validate(getMetersPaginatedValidation), MeterController.getMetersPaginated);

// 根据 ID 查询电表
router.get('/:id', validate(getMeterByIdValidation), MeterController.getMeterById);

// 查询电表层级结构
router.get('/:id/hierarchy', validate(getMeterByIdValidation), MeterController.getMeterHierarchy);

// 添加电表（仅管理员）
router.post(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(createMeterValidation),
  MeterController.createMeter
);

// 修改电表（仅管理员）
router.put(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(updateMeterValidation),
  MeterController.updateMeter
);

// 删除电表（仅管理员）
router.delete(
  '/:id',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(deleteMeterValidation),
  MeterController.deleteMeter
);

export default router;

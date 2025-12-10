import { Router } from 'express';
import AlarmRuleController from '../controllers/AlarmRuleController';
import { authenticate } from '../middlewares/auth';
import { requireRole } from '../middlewares/authorization';
import { validate } from '../middlewares/validation';
import { UserRole } from '../types';
import {
  getRulesPaginatedValidation,
  getRuleByIdValidation,
  createRuleValidation,
  updateRuleValidation,
  deleteRuleValidation,
  toggleRuleStatusValidation,
} from '../validators/alarmRuleValidators';

const router = Router();

// 所有路由都需要认证
router.use(authenticate);

// 查询所有告警规则（不分页）
router.get('/all', AlarmRuleController.getAllRules);

// 分页查询告警规则
router.get('/', validate(getRulesPaginatedValidation), AlarmRuleController.getRulesPaginated);

// 根据 ID 查询告警规则
router.get('/:id', validate(getRuleByIdValidation), AlarmRuleController.getRuleById);

// 添加告警规则（仅管理员）
router.post(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(createRuleValidation),
  AlarmRuleController.createRule
);

// 修改告警规则（仅管理员）
router.put(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(updateRuleValidation),
  AlarmRuleController.updateRule
);

// 启用/禁用告警规则（仅管理员）
router.patch(
  '/:id/toggle',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(toggleRuleStatusValidation),
  AlarmRuleController.toggleRuleStatus
);

// 删除告警规则（仅管理员）
router.delete(
  '/:id',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(deleteRuleValidation),
  AlarmRuleController.deleteRule
);

export default router;

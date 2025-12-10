import { Router } from 'express';
import AlarmEventController from '../controllers/AlarmEventController';
import { authenticate } from '../middlewares/auth';
import { requireRole } from '../middlewares/authorization';
import { validate } from '../middlewares/validation';
import { UserRole } from '../types';
import {
  getEventsPaginatedValidation,
  updateEventStatusValidation,
  bulkUpdateEventStatusValidation,
  deleteEventValidation,
} from '../validators/alarmEventValidators';

const router = Router();

// 所有路由都需要认证
router.use(authenticate);

// 分页查询告警事件
router.get('/', validate(getEventsPaginatedValidation), AlarmEventController.getEventsPaginated);

// 更新告警事件状态
router.patch(
  '/status',
  validate(updateEventStatusValidation),
  AlarmEventController.updateEventStatus
);

// 批量更新告警事件状态
router.patch(
  '/bulk-status',
  validate(bulkUpdateEventStatusValidation),
  AlarmEventController.bulkUpdateEventStatus
);

// 删除告警事件（仅管理员）
router.delete(
  '/:id',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate(deleteEventValidation),
  AlarmEventController.deleteEvent
);

export default router;

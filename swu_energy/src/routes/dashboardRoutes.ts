import { Router } from 'express';
import DashboardController from '../controllers/DashboardController';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validation';
import { getStatisticsDashboardValidation } from '../validators/dashboardValidators';

const router = Router();

// 所有路由都需要认证
router.use(authenticate);

// 实时数据看板
router.get('/realtime', DashboardController.getRealtimeDashboard);

// 能耗统计分析看板
router.get(
  '/statistics',
  validate(getStatisticsDashboardValidation),
  DashboardController.getStatisticsDashboard
);

export default router;

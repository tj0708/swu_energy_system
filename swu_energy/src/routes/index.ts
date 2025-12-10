import { Router } from 'express';
import campusRoutes from './campusRoutes';
import userRoutes from './userRoutes';
import buildingRoutes from './buildingRoutes';

const router = Router();

// 校区管理路由
router.use('/campus', campusRoutes);

// 用户管理路由
router.use('/users', userRoutes);

// 建筑管理路由
router.use('/buildings', buildingRoutes);

// 其他路由将在这里添加
import meterRoutes from './meterRoutes';
router.use('/meters', meterRoutes);

import energyConsumptionRoutes from './energyConsumptionRoutes';
router.use('/energy-consumption', energyConsumptionRoutes);

import buildingPermissionRoutes from './buildingPermissionRoutes';
router.use('/building-permissions', buildingPermissionRoutes);

import alarmRuleRoutes from './alarmRuleRoutes';
router.use('/alarm-rules', alarmRuleRoutes);

import alarmEventRoutes from './alarmEventRoutes';
router.use('/alarm-events', alarmEventRoutes);

import dashboardRoutes from './dashboardRoutes';
router.use('/dashboard', dashboardRoutes);

export default router;

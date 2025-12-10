import { Response, NextFunction } from 'express';
import { AuthRequest, AuthorizationError, UserRole, PermissionLevel } from '../types';
import BuildingPermission from '../models/BuildingPermission';
import logger from '../utils/logger';

/**
 * 角色检查中间件工厂函数
 * @param allowedRoles 允许访问的角色列表
 */
export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AuthorizationError('未认证的用户');
      }

      if (!allowedRoles.includes(req.user.role)) {
        logger.warn('Access denied - insufficient role', {
          userId: req.user.userId,
          userRole: req.user.role,
          requiredRoles: allowedRoles,
        });
        throw new AuthorizationError('权限不足，无法访问此资源');
      }

      next();
    } catch (error) {
      if (error instanceof AuthorizationError) {
        res.status(403).json({
          code: 0,
          msg: error.message,
          data: null,
        });
        return;
      }
      next(error);
    }
  };
};

/**
 * 建筑权限检查中间件工厂函数
 * @param requiredLevel 所需的权限级别
 */
export const requireBuildingPermission = (requiredLevel: PermissionLevel) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AuthorizationError('未认证的用户');
      }

      // 超级管理员和能源管理员拥有所有建筑的权限
      if (req.user.role === UserRole.SUPER_ADMIN || req.user.role === UserRole.ENERGY_ADMIN) {
        return next();
      }

      // 从请求参数中获取建筑 ID
      const buildingId = req.params.buildingId || req.body.building_id || req.query.building_id;

      if (!buildingId) {
        throw new AuthorizationError('缺少建筑 ID');
      }

      // 查询用户对该建筑的权限
      const permission = await BuildingPermission.findOne({
        where: {
          user_id: req.user.userId,
          building_id: buildingId,
        },
      });

      if (!permission) {
        logger.warn('Access denied - no building permission', {
          userId: req.user.userId,
          buildingId,
        });
        throw new AuthorizationError('无权访问此建筑');
      }

      // 检查权限级别
      if (requiredLevel === PermissionLevel.MANAGE && permission.permission_level !== PermissionLevel.MANAGE) {
        logger.warn('Access denied - insufficient building permission level', {
          userId: req.user.userId,
          buildingId,
          userLevel: permission.permission_level,
          requiredLevel,
        });
        throw new AuthorizationError('权限不足，需要管理权限');
      }

      next();
    } catch (error) {
      if (error instanceof AuthorizationError) {
        return res.status(403).json({
          code: 0,
          msg: error.message,
          data: null,
        });
      }
      next(error);
    }
  };
};

/**
 * 检查用户是否为资源所有者或管理员
 */
export const requireOwnerOrAdmin = (userIdParam: string = 'userId') => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AuthorizationError('未认证的用户');
      }

      // 管理员可以访问所有资源
      if (req.user.role === UserRole.SUPER_ADMIN || req.user.role === UserRole.ENERGY_ADMIN) {
        next();
        return;
      }

      // 检查是否为资源所有者
      const targetUserId = parseInt(req.params[userIdParam] || req.body[userIdParam]);

      if (req.user.userId !== targetUserId) {
        logger.warn('Access denied - not owner or admin', {
          userId: req.user.userId,
          targetUserId,
        });
        throw new AuthorizationError('只能访问自己的资源');
      }

      next();
    } catch (error) {
      if (error instanceof AuthorizationError) {
        res.status(403).json({
          code: 0,
          msg: error.message,
          data: null,
        });
        return;
      }
      next(error);
    }
  };
};

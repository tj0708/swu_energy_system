import { Request, Response, NextFunction } from 'express';
import BuildingPermissionService from '../services/BuildingPermissionService';

export class BuildingPermissionController {
  async getPermissionsByUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { user_id } = req.query;
      const permissions = await BuildingPermissionService.getPermissionsByUser(Number(user_id));
      res.success(permissions);
    } catch (error) {
      next(error);
    }
  }

  async getPermissionsByBuilding(req: Request, res: Response, next: NextFunction) {
    try {
      const { building_id } = req.query;
      const permissions = await BuildingPermissionService.getPermissionsByBuilding(
        building_id as string
      );
      res.success(permissions);
    } catch (error) {
      next(error);
    }
  }

  async createPermission(req: Request, res: Response, next: NextFunction) {
    try {
      const { user_id, building_id, permission_level } = req.body;
      const permission = await BuildingPermissionService.createPermission({
        user_id,
        building_id,
        permission_level,
      });
      res.success(permission, '添加成功');
    } catch (error) {
      next(error);
    }
  }

  async updatePermission(req: Request, res: Response, next: NextFunction) {
    try {
      const { permission_id, permission_level } = req.body;
      const permission = await BuildingPermissionService.updatePermission(permission_id, {
        permission_level,
      });
      res.success(permission, '修改成功');
    } catch (error) {
      next(error);
    }
  }

  async deletePermission(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await BuildingPermissionService.deletePermission(Number(id));
      res.success(null, '删除成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new BuildingPermissionController();

import { Request, Response, NextFunction } from 'express';
import BuildingService from '../services/BuildingService';

export class BuildingController {
  async getAllBuildings(_req: Request, res: Response, next: NextFunction) {
    try {
      const buildings = await BuildingService.getAllBuildings();
      res.success(buildings);
    } catch (error) {
      next(error);
    }
  }

  async getBuildingsPaginated(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, pageSize = 10, building_name, building_type, campus_id } = req.query;

      const result = await BuildingService.getBuildingsPaginated({
        page: Number(page),
        pageSize: Number(pageSize),
        building_name: building_name as string,
        building_type: building_type as string,
        campus_id: campus_id ? Number(campus_id) : undefined,
      });

      res.success(result);
    } catch (error) {
      next(error);
    }
  }

  async getBuildingById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const building = await BuildingService.getBuildingById(id);
      res.success(building);
    } catch (error) {
      next(error);
    }
  }

  async createBuilding(req: Request, res: Response, next: NextFunction) {
    try {
      const { building_id, building_name, building_type, campus_id, floor_count, total_area } =
        req.body;

      const building = await BuildingService.createBuilding({
        building_id,
        building_name,
        building_type,
        campus_id,
        floor_count,
        total_area,
      });

      res.success(building, '添加成功');
    } catch (error) {
      next(error);
    }
  }

  async updateBuilding(req: Request, res: Response, next: NextFunction) {
    try {
      const { building_id, building_name, building_type, campus_id, floor_count, total_area } =
        req.body;

      const building = await BuildingService.updateBuilding(building_id, {
        building_name,
        building_type,
        campus_id,
        floor_count,
        total_area,
      });

      res.success(building, '修改成功');
    } catch (error) {
      next(error);
    }
  }

  async deleteBuilding(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await BuildingService.deleteBuilding(id);
      res.success(null, '删除成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new BuildingController();

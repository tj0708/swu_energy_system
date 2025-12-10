import { Request, Response, NextFunction } from 'express';
import CampusService from '../services/CampusService';

export class CampusController {
  async getAllCampuses(_req: Request, res: Response, next: NextFunction) {
    try {
      const campuses = await CampusService.getAllCampuses();
      res.success(campuses);
    } catch (error) {
      next(error);
    }
  }

  async getCampusesPaginated(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, pageSize = 10, campus_name } = req.query;

      const result = await CampusService.getCampusesPaginated({
        page: Number(page),
        pageSize: Number(pageSize),
        campus_name: campus_name as string,
      });

      res.success(result);
    } catch (error) {
      next(error);
    }
  }

  async getCampusById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const campus = await CampusService.getCampusById(Number(id));
      res.success(campus);
    } catch (error) {
      next(error);
    }
  }

  async createCampus(req: Request, res: Response, next: NextFunction) {
    try {
      const { campus_name } = req.body;
      const campus = await CampusService.createCampus({ campus_name });
      res.success(campus, '添加成功');
    } catch (error) {
      next(error);
    }
  }

  async updateCampus(req: Request, res: Response, next: NextFunction) {
    try {
      const { campus_id, campus_name } = req.body;
      const campus = await CampusService.updateCampus(campus_id, { campus_name });
      res.success(campus, '修改成功');
    } catch (error) {
      next(error);
    }
  }

  async deleteCampus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await CampusService.deleteCampus(Number(id));
      res.success(null, '删除成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new CampusController();

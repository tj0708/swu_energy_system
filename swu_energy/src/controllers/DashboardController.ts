import { Request, Response, NextFunction } from 'express';
import DashboardService from '../services/DashboardService';

export class DashboardController {
  async getRealtimeDashboard(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await DashboardService.getRealtimeDashboard();
      res.success(data);
    } catch (error) {
      next(error);
    }
  }

  async getStatisticsDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const { start_time, end_time, campus_id, building_type } = req.query;

      const data = await DashboardService.getStatisticsDashboard({
        start_time: start_time ? new Date(start_time as string) : undefined,
        end_time: end_time ? new Date(end_time as string) : undefined,
        campus_id: campus_id ? Number(campus_id) : undefined,
        building_type: building_type as any,
      });

      res.success(data);
    } catch (error) {
      next(error);
    }
  }
}

export default new DashboardController();

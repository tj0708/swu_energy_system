import { Request, Response, NextFunction } from 'express';
import MeterService from '../services/MeterService';

export class MeterController {
  async getAllMeters(_req: Request, res: Response, next: NextFunction) {
    try {
      const meters = await MeterService.getAllMeters();
      res.success(meters);
    } catch (error) {
      next(error);
    }
  }

  async getMetersPaginated(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, pageSize = 10, meter_name, building_id, is_active } = req.query;

      const result = await MeterService.getMetersPaginated({
        page: Number(page),
        pageSize: Number(pageSize),
        meter_name: meter_name as string,
        building_id: building_id as string,
        is_active: is_active === 'true' ? true : is_active === 'false' ? false : undefined,
      });

      res.success(result);
    } catch (error) {
      next(error);
    }
  }

  async getMeterById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const meter = await MeterService.getMeterById(id);
      res.success(meter);
    } catch (error) {
      next(error);
    }
  }

  async getMeterHierarchy(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const hierarchy = await MeterService.getMeterHierarchy(id);
      res.success(hierarchy);
    } catch (error) {
      next(error);
    }
  }

  async createMeter(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        meter_id,
        meter_name,
        building_id,
        parent_meter_id,
        installation_location,
        voltage_ratio,
        current_ratio,
        is_active,
        remarks,
      } = req.body;

      const meter = await MeterService.createMeter({
        meter_id,
        meter_name,
        building_id,
        parent_meter_id,
        installation_location,
        voltage_ratio,
        current_ratio,
        is_active,
        remarks,
      });

      res.success(meter, '添加成功');
    } catch (error) {
      next(error);
    }
  }

  async updateMeter(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        meter_id,
        meter_name,
        building_id,
        parent_meter_id,
        installation_location,
        voltage_ratio,
        current_ratio,
        is_active,
        remarks,
      } = req.body;

      const meter = await MeterService.updateMeter(meter_id, {
        meter_name,
        building_id,
        parent_meter_id,
        installation_location,
        voltage_ratio,
        current_ratio,
        is_active,
        remarks,
      });

      res.success(meter, '修改成功');
    } catch (error) {
      next(error);
    }
  }

  async deleteMeter(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await MeterService.deleteMeter(id);
      res.success(null, '删除成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new MeterController();

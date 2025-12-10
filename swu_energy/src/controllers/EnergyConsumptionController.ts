import { Request, Response, NextFunction } from 'express';
import EnergyConsumptionService from '../services/EnergyConsumptionService';

export class EnergyConsumptionController {
  async getEnergyDataPaginated(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, pageSize = 10, meter_id, building_id, start_time, end_time } = req.query;

      const result = await EnergyConsumptionService.getEnergyDataPaginated({
        page: Number(page),
        pageSize: Number(pageSize),
        meter_id: meter_id as string,
        building_id: building_id as string,
        start_time: start_time ? new Date(start_time as string) : undefined,
        end_time: end_time ? new Date(end_time as string) : undefined,
      });

      res.success(result);
    } catch (error) {
      next(error);
    }
  }

  async createEnergyData(req: Request, res: Response, next: NextFunction) {
    try {
      const { meter_id, reading_time, total_kwh, kwh_forward, ap_power, voltage, current } =
        req.body;

      const data = await EnergyConsumptionService.createEnergyData({
        meter_id,
        reading_time: new Date(reading_time),
        total_kwh,
        kwh_forward,
        ap_power,
        voltage,
        current,
      });

      res.success(data, '添加成功');
    } catch (error) {
      next(error);
    }
  }

  async bulkImportEnergyData(req: Request, res: Response, next: NextFunction) {
    try {
      const { data } = req.body;

      if (!Array.isArray(data) || data.length === 0) {
        return res.error('data 必须是非空数组', 400);
      }

      const dataList = data.map((item) => ({
        ...item,
        reading_time: new Date(item.reading_time),
      }));

      const result = await EnergyConsumptionService.bulkImportEnergyData(dataList);

      res.success(result, '批量导入完成');
    } catch (error) {
      next(error);
    }
  }

  async getStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const { meter_id, building_id, start_time, end_time, group_by = 'day' } = req.query;

      const result = await EnergyConsumptionService.getStatistics({
        meter_id: meter_id as string,
        building_id: building_id as string,
        start_time: start_time ? new Date(start_time as string) : undefined,
        end_time: end_time ? new Date(end_time as string) : undefined,
        group_by: group_by as 'day' | 'month' | 'year',
      });

      res.success(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteEnergyData(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await EnergyConsumptionService.deleteEnergyData(Number(id));
      res.success(null, '删除成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new EnergyConsumptionController();

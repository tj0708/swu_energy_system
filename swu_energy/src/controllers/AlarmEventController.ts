import { Request, Response, NextFunction } from 'express';
import AlarmEventService from '../services/AlarmEventService';

export class AlarmEventController {
  async getEventsPaginated(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, pageSize = 10, rule_id, meter_id, building_id, status, start_time, end_time } =
        req.query;

      const result = await AlarmEventService.getEventsPaginated({
        page: Number(page),
        pageSize: Number(pageSize),
        rule_id: rule_id ? Number(rule_id) : undefined,
        meter_id: meter_id as string,
        building_id: building_id as string,
        status: status as any,
        start_time: start_time ? new Date(start_time as string) : undefined,
        end_time: end_time ? new Date(end_time as string) : undefined,
      });

      res.success(result);
    } catch (error) {
      next(error);
    }
  }

  async updateEventStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { event_id, status } = req.body;
      const event = await AlarmEventService.updateEventStatus(event_id, status);
      res.success(event, '状态更新成功');
    } catch (error) {
      next(error);
    }
  }

  async bulkUpdateEventStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { event_ids, status } = req.body;
      const affectedCount = await AlarmEventService.bulkUpdateEventStatus(event_ids, status);
      res.success({ affected_count: affectedCount }, '批量更新成功');
    } catch (error) {
      next(error);
    }
  }

  async deleteEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await AlarmEventService.deleteEvent(Number(id));
      res.success(null, '删除成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new AlarmEventController();

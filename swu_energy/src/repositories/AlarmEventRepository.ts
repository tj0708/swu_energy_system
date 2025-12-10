import AlarmEvent, { AlarmEventAttributes, AlarmEventCreationAttributes } from '../models/AlarmEvent';
import AlarmRule from '../models/AlarmRule';
import Meter from '../models/Meter';
import Building from '../models/Building';
import { PaginationParams, PaginatedResult, EventStatus } from '../types';
import { Op } from 'sequelize';

export class AlarmEventRepository {
  async findPaginated(
    params: PaginationParams & {
      rule_id?: number;
      meter_id?: string;
      building_id?: string;
      status?: EventStatus;
      start_time?: Date;
      end_time?: Date;
    }
  ): Promise<PaginatedResult<AlarmEvent>> {
    const { page = 1, pageSize = 10, rule_id, meter_id, building_id, status, start_time, end_time } =
      params;
    const offset = (page - 1) * pageSize;

    const where: any = {};
    if (rule_id) {
      where.rule_id = rule_id;
    }
    if (meter_id) {
      where.meter_id = meter_id;
    }
    if (building_id) {
      where.building_id = building_id;
    }
    if (status) {
      where.status = status;
    }
    if (start_time || end_time) {
      where.trigger_time = {};
      if (start_time) {
        where.trigger_time[Op.gte] = start_time;
      }
      if (end_time) {
        where.trigger_time[Op.lte] = end_time;
      }
    }

    const { count, rows } = await AlarmEvent.findAndCountAll({
      where,
      include: [
        { model: AlarmRule, as: 'rule' },
        { model: Meter, as: 'meter' },
        { model: Building, as: 'building' },
      ],
      limit: pageSize,
      offset,
      order: [['trigger_time', 'DESC']],
    });

    return {
      total: count,
      rows,
    };
  }

  async create(data: AlarmEventCreationAttributes): Promise<AlarmEvent> {
    return await AlarmEvent.create(data);
  }

  async update(id: number, data: Partial<AlarmEventAttributes>): Promise<AlarmEvent> {
    const event = await AlarmEvent.findByPk(id);
    if (!event) {
      throw new Error('Alarm event not found');
    }
    return await event.update(data);
  }

  async bulkUpdateStatus(ids: number[], status: EventStatus): Promise<number> {
    const [affectedCount] = await AlarmEvent.update(
      { status },
      {
        where: {
          event_id: { [Op.in]: ids },
        },
      }
    );
    return affectedCount;
  }

  async delete(id: number): Promise<void> {
    await AlarmEvent.destroy({
      where: { event_id: id },
    });
  }

  async countByStatus(status: EventStatus): Promise<number> {
    return await AlarmEvent.count({
      where: { status },
    });
  }
}

export default new AlarmEventRepository();

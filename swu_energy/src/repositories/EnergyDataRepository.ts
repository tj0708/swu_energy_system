import EnergyConsumptionData, {
  EnergyConsumptionDataCreationAttributes,
} from '../models/EnergyConsumptionData';
import Meter from '../models/Meter';
import Building from '../models/Building';
import Campus from '../models/Campus';
import { PaginationParams, PaginatedResult } from '../types';
import { Op } from 'sequelize';
import sequelize from '../config/database';

export class EnergyDataRepository {
  async findPaginated(
    params: PaginationParams & {
      meter_id?: string;
      building_id?: string;
      start_time?: Date;
      end_time?: Date;
    }
  ): Promise<PaginatedResult<EnergyConsumptionData>> {
    const { page = 1, pageSize = 10, meter_id, building_id, start_time, end_time } = params;
    const offset = (page - 1) * pageSize;

    const where: any = {};
    if (meter_id) {
      where.meter_id = meter_id;
    }
    if (start_time || end_time) {
      where.reading_time = {};
      if (start_time) {
        where.reading_time[Op.gte] = start_time;
      }
      if (end_time) {
        where.reading_time[Op.lte] = end_time;
      }
    }

    const include: any[] = [
      {
        model: Meter,
        as: 'meter',
        include: [
          {
            model: Building,
            as: 'building',
            include: [{ model: Campus, as: 'campus' }],
          },
        ],
      },
    ];

    // 如果按建筑过滤，需要添加条件
    if (building_id) {
      include[0].where = { building_id };
      include[0].required = true;
    }

    const { count, rows } = await EnergyConsumptionData.findAndCountAll({
      where,
      include,
      limit: pageSize,
      offset,
      order: [['reading_time', 'DESC']],
    });

    return {
      total: count,
      rows,
    };
  }

  async create(data: EnergyConsumptionDataCreationAttributes): Promise<EnergyConsumptionData> {
    return await EnergyConsumptionData.create(data);
  }

  async bulkCreate(data: EnergyConsumptionDataCreationAttributes[]): Promise<EnergyConsumptionData[]> {
    return await EnergyConsumptionData.bulkCreate(data);
  }

  async getStatistics(params: {
    meter_id?: string;
    building_id?: string;
    start_time?: Date;
    end_time?: Date;
    group_by?: 'day' | 'month' | 'year';
  }): Promise<any[]> {
    const { meter_id, building_id, start_time, end_time, group_by = 'day' } = params;

    const where: any = {};
    if (start_time || end_time) {
      where.reading_time = {};
      if (start_time) {
        where.reading_time[Op.gte] = start_time;
      }
      if (end_time) {
        where.reading_time[Op.lte] = end_time;
      }
    }

    let dateFormat: string;
    switch (group_by) {
      case 'year':
        dateFormat = '%Y';
        break;
      case 'month':
        dateFormat = '%Y-%m';
        break;
      case 'day':
      default:
        dateFormat = '%Y-%m-%d';
        break;
    }

    const include: any[] = [];
    if (meter_id) {
      where.meter_id = meter_id;
    } else if (building_id) {
      include.push({
        model: Meter,
        as: 'meter',
        where: { building_id },
        attributes: [],
      });
    }

    const results = await EnergyConsumptionData.findAll({
      where,
      include,
      attributes: [
        [sequelize.fn('DATE_FORMAT', sequelize.col('reading_time'), dateFormat), 'period'],
        [sequelize.fn('SUM', sequelize.col('total_kwh')), 'total_kwh'],
        [sequelize.fn('AVG', sequelize.col('ap_power')), 'avg_power'],
        [sequelize.fn('MAX', sequelize.col('ap_power')), 'max_power'],
        [sequelize.fn('MIN', sequelize.col('ap_power')), 'min_power'],
        [sequelize.fn('COUNT', sequelize.col('data_id')), 'data_count'],
      ],
      group: [sequelize.fn('DATE_FORMAT', sequelize.col('reading_time'), dateFormat)],
      order: [[sequelize.fn('DATE_FORMAT', sequelize.col('reading_time'), dateFormat), 'ASC']],
      raw: true,
    });

    return results;
  }

  async delete(id: number): Promise<void> {
    await EnergyConsumptionData.destroy({
      where: { data_id: id },
    });
  }
}

export default new EnergyDataRepository();

import Meter, { MeterAttributes, MeterCreationAttributes } from '../models/Meter';
import Building from '../models/Building';
import Campus from '../models/Campus';
import { PaginationParams, PaginatedResult } from '../types';
import { Op } from 'sequelize';

export class MeterRepository {
  async findAll(): Promise<Meter[]> {
    return await Meter.findAll({
      include: [
        {
          model: Building,
          as: 'building',
          include: [{ model: Campus, as: 'campus' }],
        },
        { model: Meter, as: 'parent_meter' },
      ],
      order: [['meter_id', 'ASC']],
    });
  }

  async findById(id: string): Promise<Meter | null> {
    return await Meter.findByPk(id, {
      include: [
        {
          model: Building,
          as: 'building',
          include: [{ model: Campus, as: 'campus' }],
        },
        { model: Meter, as: 'parent_meter' },
      ],
    });
  }

  async findPaginated(
    params: PaginationParams & {
      meter_name?: string;
      building_id?: string;
      is_active?: boolean;
    }
  ): Promise<PaginatedResult<Meter>> {
    const { page = 1, pageSize = 10, meter_name, building_id, is_active } = params;
    const offset = (page - 1) * pageSize;

    const where: any = {};
    if (meter_name) {
      where.meter_name = { [Op.like]: `%${meter_name}%` };
    }
    if (building_id) {
      where.building_id = building_id;
    }
    if (is_active !== undefined) {
      where.is_active = is_active;
    }

    const { count, rows } = await Meter.findAndCountAll({
      where,
      include: [
        {
          model: Building,
          as: 'building',
          include: [{ model: Campus, as: 'campus' }],
        },
        { model: Meter, as: 'parent_meter' },
      ],
      limit: pageSize,
      offset,
      order: [['meter_id', 'ASC']],
    });

    return {
      total: count,
      rows,
    };
  }

  async findByParentId(parentId: string): Promise<Meter[]> {
    return await Meter.findAll({
      where: { parent_meter_id: parentId },
    });
  }

  async create(data: MeterCreationAttributes): Promise<Meter> {
    return await Meter.create(data);
  }

  async update(id: string, data: Partial<MeterAttributes>): Promise<Meter> {
    const meter = await this.findById(id);
    if (!meter) {
      throw new Error('Meter not found');
    }
    return await meter.update(data);
  }

  async delete(id: string): Promise<void> {
    const meter = await this.findById(id);
    if (!meter) {
      throw new Error('Meter not found');
    }
    await meter.destroy();
  }

  async count(): Promise<number> {
    return await Meter.count();
  }

  async countByBuilding(buildingId: string): Promise<number> {
    return await Meter.count({
      where: { building_id: buildingId },
    });
  }
}

export default new MeterRepository();

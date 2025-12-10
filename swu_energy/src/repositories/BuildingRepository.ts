import Building, { BuildingAttributes, BuildingCreationAttributes } from '../models/Building';
import Campus from '../models/Campus';
import { PaginationParams, PaginatedResult } from '../types';
import { Op } from 'sequelize';

export class BuildingRepository {
  async findAll(): Promise<Building[]> {
    return await Building.findAll({
      include: [{ model: Campus, as: 'campus' }],
      order: [['building_id', 'ASC']],
    });
  }

  async findById(id: string): Promise<Building | null> {
    return await Building.findByPk(id, {
      include: [{ model: Campus, as: 'campus' }],
    });
  }

  async findPaginated(
    params: PaginationParams & {
      building_name?: string;
      building_type?: string;
      campus_id?: number;
    }
  ): Promise<PaginatedResult<Building>> {
    const { page = 1, pageSize = 10, building_name, building_type, campus_id } = params;
    const offset = (page - 1) * pageSize;

    const where: any = {};
    if (building_name) {
      where.building_name = { [Op.like]: `%${building_name}%` };
    }
    if (building_type) {
      where.building_type = building_type;
    }
    if (campus_id) {
      where.campus_id = campus_id;
    }

    const { count, rows } = await Building.findAndCountAll({
      where,
      include: [{ model: Campus, as: 'campus' }],
      limit: pageSize,
      offset,
      order: [['building_id', 'ASC']],
    });

    return {
      total: count,
      rows,
    };
  }

  async create(data: BuildingCreationAttributes): Promise<Building> {
    return await Building.create(data);
  }

  async update(id: string, data: Partial<BuildingAttributes>): Promise<Building> {
    const building = await this.findById(id);
    if (!building) {
      throw new Error('Building not found');
    }
    return await building.update(data);
  }

  async delete(id: string): Promise<void> {
    const building = await this.findById(id);
    if (!building) {
      throw new Error('Building not found');
    }
    await building.destroy();
  }

  async count(): Promise<number> {
    return await Building.count();
  }

  async countByCampus(campusId: number): Promise<number> {
    return await Building.count({
      where: { campus_id: campusId },
    });
  }
}

export default new BuildingRepository();

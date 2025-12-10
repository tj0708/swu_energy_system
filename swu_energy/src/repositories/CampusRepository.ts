import Campus, { CampusAttributes, CampusCreationAttributes } from '../models/Campus';
import { PaginationParams, PaginatedResult } from '../types';
import { Op } from 'sequelize';

export class CampusRepository {
  async findAll(): Promise<Campus[]> {
    return await Campus.findAll({
      order: [['campus_id', 'ASC']],
    });
  }

  async findById(id: number): Promise<Campus | null> {
    return await Campus.findByPk(id);
  }

  async findByName(name: string): Promise<Campus | null> {
    return await Campus.findOne({
      where: { campus_name: name },
    });
  }

  async findPaginated(
    params: PaginationParams & { campus_name?: string }
  ): Promise<PaginatedResult<Campus>> {
    const { page = 1, pageSize = 10, campus_name } = params;
    const offset = (page - 1) * pageSize;

    const where: any = {};
    if (campus_name) {
      where.campus_name = { [Op.like]: `%${campus_name}%` };
    }

    const { count, rows } = await Campus.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [['campus_id', 'ASC']],
    });

    return {
      total: count,
      rows,
    };
  }

  async create(data: CampusCreationAttributes): Promise<Campus> {
    return await Campus.create(data);
  }

  async update(id: number, data: Partial<CampusAttributes>): Promise<Campus> {
    const campus = await this.findById(id);
    if (!campus) {
      throw new Error('Campus not found');
    }
    return await campus.update(data);
  }

  async delete(id: number): Promise<void> {
    const campus = await this.findById(id);
    if (!campus) {
      throw new Error('Campus not found');
    }
    await campus.destroy();
  }

  async count(): Promise<number> {
    return await Campus.count();
  }
}

export default new CampusRepository();

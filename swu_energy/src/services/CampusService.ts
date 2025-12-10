import CampusRepository from '../repositories/CampusRepository';
import Campus from '../models/Campus';
import Building from '../models/Building';
import { PaginationParams, PaginatedResult, NotFoundError, ConflictError } from '../types';

export class CampusService {
  async getAllCampuses(): Promise<Campus[]> {
    return await CampusRepository.findAll();
  }

  async getCampusesPaginated(
    params: PaginationParams & { campus_name?: string }
  ): Promise<PaginatedResult<Campus>> {
    return await CampusRepository.findPaginated(params);
  }

  async getCampusById(id: number): Promise<Campus> {
    const campus = await CampusRepository.findById(id);
    if (!campus) {
      throw new NotFoundError(`校区 ID ${id} 不存在`);
    }
    return campus;
  }

  async createCampus(data: { campus_name: string }): Promise<Campus> {
    // 检查校区名称是否已存在
    const existing = await CampusRepository.findByName(data.campus_name);
    if (existing) {
      throw new ConflictError(`校区名称 "${data.campus_name}" 已存在`);
    }

    return await CampusRepository.create(data);
  }

  async updateCampus(id: number, data: { campus_name: string }): Promise<Campus> {
    // 检查校区是否存在
    const campus = await this.getCampusById(id);

    // 如果更改了名称，检查新名称是否已被使用
    if (data.campus_name !== campus.campus_name) {
      const existing = await CampusRepository.findByName(data.campus_name);
      if (existing) {
        throw new ConflictError(`校区名称 "${data.campus_name}" 已存在`);
      }
    }

    return await CampusRepository.update(id, data);
  }

  async deleteCampus(id: number): Promise<void> {
    // 检查校区是否存在
    await this.getCampusById(id);

    // 检查是否有关联的建筑
    const buildingCount = await Building.count({
      where: { campus_id: id },
    });

    if (buildingCount > 0) {
      throw new ConflictError(`无法删除校区，存在 ${buildingCount} 个关联的建筑`);
    }

    await CampusRepository.delete(id);
  }
}

export default new CampusService();

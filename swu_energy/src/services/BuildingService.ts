import BuildingRepository from '../repositories/BuildingRepository';
import Building from '../models/Building';
import Meter from '../models/Meter';
import Campus from '../models/Campus';
import { PaginationParams, PaginatedResult, NotFoundError, ConflictError } from '../types';
import { BuildingType } from '../types';

export class BuildingService {
  async getAllBuildings(): Promise<Building[]> {
    return await BuildingRepository.findAll();
  }

  async getBuildingsPaginated(
    params: PaginationParams & {
      building_name?: string;
      building_type?: string;
      campus_id?: number;
    }
  ): Promise<PaginatedResult<Building>> {
    return await BuildingRepository.findPaginated(params);
  }

  async getBuildingById(id: string): Promise<Building> {
    const building = await BuildingRepository.findById(id);
    if (!building) {
      throw new NotFoundError(`建筑 ID ${id} 不存在`);
    }
    return building;
  }

  async createBuilding(data: {
    building_id: string;
    building_name: string;
    building_type: BuildingType;
    campus_id: number;
    floor_count?: number;
    total_area?: number;
  }): Promise<Building> {
    // 检查建筑 ID 是否已存在
    const existing = await BuildingRepository.findById(data.building_id);
    if (existing) {
      throw new ConflictError(`建筑 ID "${data.building_id}" 已存在`);
    }

    // 检查校区是否存在
    const campus = await Campus.findByPk(data.campus_id);
    if (!campus) {
      throw new NotFoundError(`校区 ID ${data.campus_id} 不存在`);
    }

    return await BuildingRepository.create(data);
  }

  async updateBuilding(
    id: string,
    data: {
      building_name?: string;
      building_type?: BuildingType;
      campus_id?: number;
      floor_count?: number;
      total_area?: number;
    }
  ): Promise<Building> {
    // 检查建筑是否存在
    await this.getBuildingById(id);

    // 如果更改了校区，检查新校区是否存在
    if (data.campus_id) {
      const campus = await Campus.findByPk(data.campus_id);
      if (!campus) {
        throw new NotFoundError(`校区 ID ${data.campus_id} 不存在`);
      }
    }

    return await BuildingRepository.update(id, data);
  }

  async deleteBuilding(id: string): Promise<void> {
    // 检查建筑是否存在
    await this.getBuildingById(id);

    // 检查是否有关联的电表
    const meterCount = await Meter.count({
      where: { building_id: id },
    });

    if (meterCount > 0) {
      throw new ConflictError(`无法删除建筑，存在 ${meterCount} 个关联的电表`);
    }

    await BuildingRepository.delete(id);
  }
}

export default new BuildingService();

import MeterRepository from '../repositories/MeterRepository';
import Meter from '../models/Meter';
import Building from '../models/Building';
import EnergyConsumptionData from '../models/EnergyConsumptionData';
import { PaginationParams, PaginatedResult, NotFoundError, ConflictError, ValidationError } from '../types';

export class MeterService {
  async getAllMeters(): Promise<Meter[]> {
    return await MeterRepository.findAll();
  }

  async getMetersPaginated(
    params: PaginationParams & {
      meter_name?: string;
      building_id?: string;
      is_active?: boolean;
    }
  ): Promise<PaginatedResult<Meter>> {
    return await MeterRepository.findPaginated(params);
  }

  async getMeterById(id: string): Promise<Meter> {
    const meter = await MeterRepository.findById(id);
    if (!meter) {
      throw new NotFoundError(`电表 ID ${id} 不存在`);
    }
    return meter;
  }

  /**
   * 检查是否存在循环引用
   */
  private async checkCircularReference(meterId: string, parentId: string): Promise<boolean> {
    let currentId: string | null = parentId;
    const visited = new Set<string>();

    while (currentId) {
      if (currentId === meterId) {
        return true; // 发现循环引用
      }

      if (visited.has(currentId)) {
        return true; // 发现循环
      }

      visited.add(currentId);

      const parent = await MeterRepository.findById(currentId);
      if (!parent) {
        break;
      }

      currentId = parent.parent_meter_id;
    }

    return false;
  }

  async createMeter(data: {
    meter_id: string;
    meter_name: string;
    building_id: string;
    parent_meter_id?: string;
    installation_location?: string;
    voltage_ratio?: number;
    current_ratio?: number;
    is_active?: boolean;
    remarks?: string;
  }): Promise<Meter> {
    // 检查电表 ID 是否已存在
    const existing = await MeterRepository.findById(data.meter_id);
    if (existing) {
      throw new ConflictError(`电表 ID "${data.meter_id}" 已存在`);
    }

    // 检查建筑是否存在
    const building = await Building.findByPk(data.building_id);
    if (!building) {
      throw new NotFoundError(`建筑 ID ${data.building_id} 不存在`);
    }

    // 如果指定了上级电表，检查其是否存在
    if (data.parent_meter_id) {
      const parentMeter = await MeterRepository.findById(data.parent_meter_id);
      if (!parentMeter) {
        throw new NotFoundError(`上级电表 ID ${data.parent_meter_id} 不存在`);
      }

      // 检查上级电表是否在同一建筑
      if (parentMeter.building_id !== data.building_id) {
        throw new ValidationError('上级电表必须在同一建筑内');
      }
    }

    return await MeterRepository.create({
      ...data,
      is_active: data.is_active !== undefined ? data.is_active : true,
    });
  }

  async updateMeter(
    id: string,
    data: {
      meter_name?: string;
      building_id?: string;
      parent_meter_id?: string;
      installation_location?: string;
      voltage_ratio?: number;
      current_ratio?: number;
      is_active?: boolean;
      remarks?: string;
    }
  ): Promise<Meter> {
    // 检查电表是否存在
    const meter = await this.getMeterById(id);

    // 如果更改了建筑，检查新建筑是否存在
    if (data.building_id && data.building_id !== meter.building_id) {
      const building = await Building.findByPk(data.building_id);
      if (!building) {
        throw new NotFoundError(`建筑 ID ${data.building_id} 不存在`);
      }

      // 检查是否有子电表
      const childMeters = await MeterRepository.findByParentId(id);
      if (childMeters.length > 0) {
        throw new ConflictError('无法更改建筑，该电表存在子电表');
      }
    }

    // 如果更改了上级电表
    if (data.parent_meter_id !== undefined) {
      if (data.parent_meter_id) {
        // 检查上级电表是否存在
        const parentMeter = await MeterRepository.findById(data.parent_meter_id);
        if (!parentMeter) {
          throw new NotFoundError(`上级电表 ID ${data.parent_meter_id} 不存在`);
        }

        // 检查是否会造成循环引用
        const hasCircular = await this.checkCircularReference(id, data.parent_meter_id);
        if (hasCircular) {
          throw new ValidationError('不能设置该上级电表，会造成循环引用');
        }

        // 检查上级电表是否在同一建筑
        const buildingId = data.building_id || meter.building_id;
        if (parentMeter.building_id !== buildingId) {
          throw new ValidationError('上级电表必须在同一建筑内');
        }
      }
    }

    return await MeterRepository.update(id, data);
  }

  async deleteMeter(id: string): Promise<void> {
    // 检查电表是否存在
    await this.getMeterById(id);

    // 检查是否有子电表
    const childMeters = await MeterRepository.findByParentId(id);
    if (childMeters.length > 0) {
      throw new ConflictError(`无法删除电表，存在 ${childMeters.length} 个子电表`);
    }

    // 检查是否有关联的能耗数据
    const dataCount = await EnergyConsumptionData.count({
      where: { meter_id: id },
    });

    if (dataCount > 0) {
      throw new ConflictError(`无法删除电表，存在 ${dataCount} 条关联的能耗数据`);
    }

    await MeterRepository.delete(id);
  }

  /**
   * 获取电表的层级结构
   */
  async getMeterHierarchy(id: string): Promise<{
    meter: Meter;
    ancestors: Meter[];
    descendants: Meter[];
  }> {
    const meter = await this.getMeterById(id);

    // 获取所有祖先电表
    const ancestors: Meter[] = [];
    let currentId: string | null = meter.parent_meter_id;

    while (currentId) {
      const parent = await MeterRepository.findById(currentId);
      if (!parent) break;
      ancestors.unshift(parent);
      currentId = parent.parent_meter_id;
    }

    // 获取所有后代电表（递归）
    const descendants: Meter[] = [];
    const getDescendants = async (parentId: string) => {
      const children = await MeterRepository.findByParentId(parentId);
      for (const child of children) {
        descendants.push(child);
        await getDescendants(child.meter_id);
      }
    };
    await getDescendants(id);

    return {
      meter,
      ancestors,
      descendants,
    };
  }
}

export default new MeterService();

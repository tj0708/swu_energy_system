import EnergyDataRepository from '../repositories/EnergyDataRepository';
import EnergyConsumptionData from '../models/EnergyConsumptionData';
import Meter from '../models/Meter';
import { PaginationParams, PaginatedResult, NotFoundError, ValidationError } from '../types';
import sequelize from '../config/database';

export class EnergyConsumptionService {
  async getEnergyDataPaginated(
    params: PaginationParams & {
      meter_id?: string;
      building_id?: string;
      start_time?: Date;
      end_time?: Date;
    }
  ): Promise<PaginatedResult<EnergyConsumptionData>> {
    return await EnergyDataRepository.findPaginated(params);
  }

  async createEnergyData(data: {
    meter_id: string;
    reading_time: Date;
    total_kwh: number;
    kwh_forward?: number;
    ap_power?: number;
    voltage?: number;
    current?: number;
  }): Promise<EnergyConsumptionData> {
    // 检查电表是否存在
    const meter = await Meter.findByPk(data.meter_id);
    if (!meter) {
      throw new NotFoundError(`电表 ID ${data.meter_id} 不存在`);
    }

    // 验证时间格式
    if (isNaN(data.reading_time.getTime())) {
      throw new ValidationError('reading_time 必须是有效的日期时间格式');
    }

    return await EnergyDataRepository.create(data);
  }

  async bulkImportEnergyData(
    dataList: Array<{
      meter_id: string;
      reading_time: Date;
      total_kwh: number;
      kwh_forward?: number;
      ap_power?: number;
      voltage?: number;
      current?: number;
    }>
  ): Promise<{ success: number; failed: number; errors: string[] }> {
    const transaction = await sequelize.transaction();
    let successCount = 0;

    try {
      // 验证所有电表是否存在
      const meterIds = [...new Set(dataList.map((d) => d.meter_id))];
      const meters = await Meter.findAll({
        where: { meter_id: meterIds },
        attributes: ['meter_id'],
      });

      const existingMeterIds = new Set(meters.map((m) => m.meter_id));
      const invalidMeterIds = meterIds.filter((id) => !existingMeterIds.has(id));

      if (invalidMeterIds.length > 0) {
        throw new ValidationError(`以下电表 ID 不存在: ${invalidMeterIds.join(', ')}`);
      }

      // 验证时间格式
      for (let i = 0; i < dataList.length; i++) {
        if (isNaN(dataList[i].reading_time.getTime())) {
          throw new ValidationError(`第 ${i + 1} 条数据的 reading_time 格式无效`);
        }
      }

      // 批量插入
      await EnergyDataRepository.bulkCreate(dataList);
      successCount = dataList.length;

      await transaction.commit();

      return {
        success: successCount,
        failed: 0,
        errors: [],
      };
    } catch (error) {
      await transaction.rollback();

      if (error instanceof ValidationError || error instanceof NotFoundError) {
        throw error;
      }

      throw new ValidationError('批量导入失败: ' + (error as Error).message);
    }
  }

  async getStatistics(params: {
    meter_id?: string;
    building_id?: string;
    start_time?: Date;
    end_time?: Date;
    group_by?: 'day' | 'month' | 'year';
  }): Promise<any[]> {
    return await EnergyDataRepository.getStatistics(params);
  }

  async deleteEnergyData(id: number): Promise<void> {
    await EnergyDataRepository.delete(id);
  }
}

export default new EnergyConsumptionService();

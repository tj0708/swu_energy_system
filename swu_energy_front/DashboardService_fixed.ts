import EnergyConsumptionData from '../models/EnergyConsumptionData';
import Meter from '../models/Meter';
import Building from '../models/Building';
import Campus from '../models/Campus';
import AlarmEvent from '../models/AlarmEvent';
import { EventStatus, BuildingType } from '../types';
import { Op, QueryTypes } from 'sequelize';
import sequelize from '../config/database';

export class DashboardService {
  /**
   * 实时数据看板
   */
  async getRealtimeDashboard(): Promise<{
    total_power: number;
    today_total_kwh: number;
    building_count: number;
    meter_count: number;
    active_alarm_count: number;
    power_ranking: any[];
    recent_alarms: any[];
    energy_trend: any[];
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 获取最新的功率数据并计算总功率 - 使用原生SQL查询修复
    const latestPowerQuery = `
      SELECT COALESCE(SUM(ap_power), 0) as total_power
      FROM energy_consumption ec
      INNER JOIN (
        SELECT meter_id, MAX(reading_time) as max_time
        FROM energy_consumption
        GROUP BY meter_id
      ) latest ON ec.meter_id = latest.meter_id AND ec.reading_time = latest.max_time
    `;

    const [powerResult]: any = await sequelize.query(latestPowerQuery, {
      type: QueryTypes.SELECT
    });
    const totalPower = Number(powerResult?.total_power || 0);

    // 今日总用电量
    const todayData: any = await EnergyConsumptionData.findAll({
      where: {
        reading_time: { [Op.gte]: today },
      },
      attributes: [[sequelize.fn('SUM', sequelize.col('total_kwh')), 'total']],
      raw: true,
    });
    const todayTotalKwh = todayData[0]?.total || 0;

    // 建筑和电表统计
    const buildingCount = await Building.count();
    const meterCount = await Meter.count();

    // 活跃告警数量
    const activeAlarmCount = await AlarmEvent.count({
      where: { status: EventStatus.NEW },
    });

    // 功率排名（前10）
    const powerRanking = await this.getPowerRanking(10);

    // 最近告警（前10）
    const recentAlarms = await AlarmEvent.findAll({
      limit: 10,
      order: [['trigger_time', 'DESC']],
      include: [
        { model: Meter, as: 'meter' },
        { model: Building, as: 'building' },
      ],
    });

    // 能耗趋势（最近7天）
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const energyTrend = await EnergyConsumptionData.findAll({
      where: {
        reading_time: { [Op.gte]: sevenDaysAgo },
      },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('reading_time')), 'date'],
        [sequelize.fn('SUM', sequelize.col('total_kwh')), 'total_kwh'],
      ],
      group: [sequelize.fn('DATE', sequelize.col('reading_time'))],
      order: [[sequelize.fn('DATE', sequelize.col('reading_time')), 'ASC']],
      raw: true,
    });

    return {
      total_power: Math.round(totalPower * 100) / 100,
      today_total_kwh: Math.round(todayTotalKwh * 100) / 100,
      building_count: buildingCount,
      meter_count: meterCount,
      active_alarm_count: activeAlarmCount,
      power_ranking: powerRanking,
      recent_alarms: recentAlarms,
      energy_trend: energyTrend,
    };
  }

  /**
   * 能耗统计分析看板
   */
  async getStatisticsDashboard(params: {
    start_time?: Date;
    end_time?: Date;
    campus_id?: number;
    building_type?: BuildingType;
  }): Promise<{
    total_kwh: number;
    avg_daily_kwh: number;
    peak_power: number;
    avg_power: number;
    by_building_type: any[];
    by_campus: any[];
    trend: any[];
    comparison: any;
  }> {
    const { start_time, end_time, campus_id, building_type } = params;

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

    // 应用过滤条件
    if (campus_id || building_type) {
      include[0].include[0].where = {};
      if (campus_id) {
        include[0].include[0].where.campus_id = campus_id;
      }
      if (building_type) {
        include[0].include[0].where.building_type = building_type;
      }
      include[0].include[0].required = true;
      include[0].required = true;
    }

    // 总用电量和功率统计
    const summary: any = await EnergyConsumptionData.findAll({
      where,
      include,
      attributes: [
        [sequelize.fn('SUM', sequelize.col('total_kwh')), 'total_kwh'],
        [sequelize.fn('AVG', sequelize.col('ap_power')), 'avg_power'],
        [sequelize.fn('MAX', sequelize.col('ap_power')), 'peak_power'],
      ],
      raw: true,
    });

    const totalKwh = summary[0]?.total_kwh || 0;
    const avgPower = summary[0]?.avg_power || 0;
    const peakPower = summary[0]?.peak_power || 0;

    // 计算日均用电量
    let avgDailyKwh = 0;
    if (start_time && end_time) {
      const days = Math.ceil((end_time.getTime() - start_time.getTime()) / (1000 * 60 * 60 * 24));
      avgDailyKwh = days > 0 ? totalKwh / days : 0;
    }

    // 按建筑类型统计
    const byBuildingType = await this.getStatsByBuildingType(where, campus_id);

    // 按校区统计
    const byCampus = await this.getStatsByCampus(where, building_type);

    // 趋势分析（按天）
    const trend = await this.getTrendData(where, include);

    // 同比环比计算
    const comparison = await this.getComparison(start_time, end_time, campus_id, building_type);

    return {
      total_kwh: Math.round(totalKwh * 100) / 100,
      avg_daily_kwh: Math.round(avgDailyKwh * 100) / 100,
      peak_power: Math.round(peakPower * 100) / 100,
      avg_power: Math.round(avgPower * 100) / 100,
      by_building_type: byBuildingType,
      by_campus: byCampus,
      trend: trend,
      comparison: comparison,
    };
  }

  private async getPowerRanking(limit: number): Promise<any[]> {
    // 使用原生SQL查询修复功率排名，包含完整的电表数据
    const rankingQuery = `
      SELECT 
        ec.meter_id,
        ec.ap_power as power,
        ec.voltage,
        ec.current,
        ec.total_kwh,
        ec.reading_time,
        m.meter_name,
        b.building_name
      FROM energy_consumption ec
      INNER JOIN (
        SELECT meter_id, MAX(reading_time) as max_time
        FROM energy_consumption
        GROUP BY meter_id
      ) latest ON ec.meter_id = latest.meter_id AND ec.reading_time = latest.max_time
      INNER JOIN meter m ON ec.meter_id = m.meter_id
      LEFT JOIN building b ON m.building_id = b.building_id
      ORDER BY ec.ap_power DESC
      LIMIT ?
    `;

    const results: any = await sequelize.query(rankingQuery, {
      replacements: [limit],
      type: QueryTypes.SELECT
    });

    return results.map((r: any) => ({
      meter: {
        meter_id: r.meter_id,
        meter_name: r.meter_name,
        building: r.building_name ? { building_name: r.building_name } : null
      },
      power: Number(r.power || 0),
      voltage: Number(r.voltage || 0),
      current: Number(r.current || 0),
      total_kwh: Number(r.total_kwh || 0),
      reading_time: r.reading_time
    }));
  }

  private async getStatsByBuildingType(where: any, campusId?: number): Promise<any[]> {
    const buildingWhere: any = {};
    if (campusId) {
      buildingWhere.campus_id = campusId;
    }

    const results = await EnergyConsumptionData.findAll({
      where,
      include: [
        {
          model: Meter,
          as: 'meter',
          required: true,
          include: [
            {
              model: Building,
              as: 'building',
              where: buildingWhere,
              required: true,
              attributes: ['building_type'],
            },
          ],
          attributes: [],
        },
      ],
      attributes: [
        [sequelize.col('meter.building.building_type'), 'building_type'],
        [sequelize.fn('SUM', sequelize.col('total_kwh')), 'total_kwh'],
        [sequelize.fn('COUNT', sequelize.col('data_id')), 'count'],
      ],
      group: [sequelize.col('meter.building.building_type')],
      raw: true,
    });

    return results;
  }

  private async getStatsByCampus(where: any, buildingType?: BuildingType): Promise<any[]> {
    const buildingWhere: any = {};
    if (buildingType) {
      buildingWhere.building_type = buildingType;
    }

    const results = await EnergyConsumptionData.findAll({
      where,
      include: [
        {
          model: Meter,
          as: 'meter',
          required: true,
          include: [
            {
              model: Building,
              as: 'building',
              where: buildingWhere,
              required: true,
              include: [
                {
                  model: Campus,
                  as: 'campus',
                  attributes: ['campus_id', 'campus_name'],
                },
              ],
              attributes: [],
            },
          ],
          attributes: [],
        },
      ],
      attributes: [
        [sequelize.col('meter.building.campus.campus_id'), 'campus_id'],
        [sequelize.col('meter.building.campus.campus_name'), 'campus_name'],
        [sequelize.fn('SUM', sequelize.col('total_kwh')), 'total_kwh'],
        [sequelize.fn('COUNT', sequelize.col('data_id')), 'count'],
      ],
      group: [
        sequelize.col('meter.building.campus.campus_id'),
        sequelize.col('meter.building.campus.campus_name'),
      ],
      raw: true,
    });

    return results;
  }

  private async getTrendData(where: any, include: any[]): Promise<any[]> {
    const results = await EnergyConsumptionData.findAll({
      where,
      include,
      attributes: [
        [sequelize.fn('DATE', sequelize.col('reading_time')), 'date'],
        [sequelize.fn('SUM', sequelize.col('total_kwh')), 'total_kwh'],
        [sequelize.fn('AVG', sequelize.col('ap_power')), 'avg_power'],
      ],
      group: [sequelize.fn('DATE', sequelize.col('reading_time'))],
      order: [[sequelize.fn('DATE', sequelize.col('reading_time')), 'ASC']],
      raw: true,
    });

    return results;
  }

  private async getComparison(
    startTime?: Date,
    endTime?: Date,
    campusId?: number,
    buildingType?: BuildingType
  ): Promise<any> {
    if (!startTime || !endTime) {
      return null;
    }

    const duration = endTime.getTime() - startTime.getTime();

    // 环比（上一周期）
    const prevStart = new Date(startTime.getTime() - duration);
    const prevEnd = new Date(startTime.getTime());

    const currentData = await this.getPeriodData(startTime, endTime, campusId, buildingType);
    const prevData = await this.getPeriodData(prevStart, prevEnd, campusId, buildingType);

    const momChange = prevData > 0 ? ((currentData - prevData) / prevData) * 100 : 0;

    // 同比（去年同期）
    const yearAgo = 365 * 24 * 60 * 60 * 1000;
    const yoyStart = new Date(startTime.getTime() - yearAgo);
    const yoyEnd = new Date(endTime.getTime() - yearAgo);

    const yoyData = await this.getPeriodData(yoyStart, yoyEnd, campusId, buildingType);
    const yoyChange = yoyData > 0 ? ((currentData - yoyData) / yoyData) * 100 : 0;

    return {
      current_period: Math.round(currentData * 100) / 100,
      previous_period: Math.round(prevData * 100) / 100,
      mom_change: Math.round(momChange * 100) / 100,
      year_ago_period: Math.round(yoyData * 100) / 100,
      yoy_change: Math.round(yoyChange * 100) / 100,
    };
  }

  private async getPeriodData(
    startTime: Date,
    endTime: Date,
    campusId?: number,
    buildingType?: BuildingType
  ): Promise<number> {
    const where: any = {
      reading_time: {
        [Op.gte]: startTime,
        [Op.lte]: endTime,
      },
    };

    const include: any[] = [];
    if (campusId || buildingType) {
      include.push({
        model: Meter,
        as: 'meter',
        required: true,
        include: [
          {
            model: Building,
            as: 'building',
            where: {
              ...(campusId && { campus_id: campusId }),
              ...(buildingType && { building_type: buildingType }),
            },
            required: true,
          },
        ],
      });
    }

    const result: any = await EnergyConsumptionData.findAll({
      where,
      include,
      attributes: [[sequelize.fn('SUM', sequelize.col('total_kwh')), 'total']],
      raw: true,
    });

    return result[0]?.total || 0;
  }
}

export default new DashboardService();

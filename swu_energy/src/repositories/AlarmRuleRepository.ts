import AlarmRule, { AlarmRuleAttributes, AlarmRuleCreationAttributes } from '../models/AlarmRule';
import { PaginationParams, PaginatedResult } from '../types';
import { Op } from 'sequelize';

export class AlarmRuleRepository {
  async findAll(): Promise<AlarmRule[]> {
    return await AlarmRule.findAll({
      order: [['rule_id', 'ASC']],
    });
  }

  async findById(id: number): Promise<AlarmRule | null> {
    return await AlarmRule.findByPk(id);
  }

  async findPaginated(
    params: PaginationParams & {
      rule_name?: string;
      target_type?: string;
      is_enabled?: boolean;
    }
  ): Promise<PaginatedResult<AlarmRule>> {
    const { page = 1, pageSize = 10, rule_name, target_type, is_enabled } = params;
    const offset = (page - 1) * pageSize;

    const where: any = {};
    if (rule_name) {
      where.rule_name = { [Op.like]: `%${rule_name}%` };
    }
    if (target_type) {
      where.target_type = target_type;
    }
    if (is_enabled !== undefined) {
      where.is_enabled = is_enabled;
    }

    const { count, rows } = await AlarmRule.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [['rule_id', 'ASC']],
    });

    return {
      total: count,
      rows,
    };
  }

  async findEnabledRules(): Promise<AlarmRule[]> {
    return await AlarmRule.findAll({
      where: { is_enabled: true },
    });
  }

  async create(data: AlarmRuleCreationAttributes): Promise<AlarmRule> {
    return await AlarmRule.create(data);
  }

  async update(id: number, data: Partial<AlarmRuleAttributes>): Promise<AlarmRule> {
    const rule = await this.findById(id);
    if (!rule) {
      throw new Error('Alarm rule not found');
    }
    return await rule.update(data);
  }

  async delete(id: number): Promise<void> {
    await AlarmRule.destroy({
      where: { rule_id: id },
    });
  }
}

export default new AlarmRuleRepository();

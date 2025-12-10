import AlarmRuleRepository from '../repositories/AlarmRuleRepository';
import AlarmRule from '../models/AlarmRule';
import Meter from '../models/Meter';
import Building from '../models/Building';
import AlarmEvent from '../models/AlarmEvent';
import { PaginationParams, PaginatedResult, NotFoundError, ConflictError, ValidationError } from '../types';
import { TargetType, RuleType } from '../types';

export class AlarmRuleService {
  async getAllRules(): Promise<AlarmRule[]> {
    return await AlarmRuleRepository.findAll();
  }

  async getRulesPaginated(
    params: PaginationParams & {
      rule_name?: string;
      target_type?: string;
      is_enabled?: boolean;
    }
  ): Promise<PaginatedResult<AlarmRule>> {
    return await AlarmRuleRepository.findPaginated(params);
  }

  async getRuleById(id: number): Promise<AlarmRule> {
    const rule = await AlarmRuleRepository.findById(id);
    if (!rule) {
      throw new NotFoundError(`告警规则 ID ${id} 不存在`);
    }
    return rule;
  }

  async createRule(data: {
    rule_name: string;
    target_type: TargetType;
    target_id: string;
    rule_type: RuleType;
    threshold: number;
    condition_json?: string;
    is_enabled?: boolean;
  }): Promise<AlarmRule> {
    // 验证目标是否存在
    await this.validateTarget(data.target_type, data.target_id);

    // 验证阈值
    if (data.threshold < 0) {
      throw new ValidationError('阈值必须大于等于 0');
    }

    return await AlarmRuleRepository.create({
      ...data,
      is_enabled: data.is_enabled !== undefined ? data.is_enabled : true,
    });
  }

  async updateRule(
    id: number,
    data: {
      rule_name?: string;
      target_type?: TargetType;
      target_id?: string;
      rule_type?: RuleType;
      threshold?: number;
      condition_json?: string;
      is_enabled?: boolean;
    }
  ): Promise<AlarmRule> {
    // 检查规则是否存在
    await this.getRuleById(id);

    // 如果更改了目标，验证新目标是否存在
    if (data.target_type && data.target_id) {
      await this.validateTarget(data.target_type, data.target_id);
    }

    // 验证阈值
    if (data.threshold !== undefined && data.threshold < 0) {
      throw new ValidationError('阈值必须大于等于 0');
    }

    return await AlarmRuleRepository.update(id, data);
  }

  async deleteRule(id: number): Promise<void> {
    // 检查规则是否存在
    await this.getRuleById(id);

    // 检查是否有关联的告警事件
    const eventCount = await AlarmEvent.count({
      where: { rule_id: id },
    });

    if (eventCount > 0) {
      throw new ConflictError(`无法删除告警规则，存在 ${eventCount} 个关联的告警事件`);
    }

    await AlarmRuleRepository.delete(id);
  }

  async toggleRuleStatus(id: number, isEnabled: boolean): Promise<AlarmRule> {
    return await this.updateRule(id, { is_enabled: isEnabled });
  }

  private async validateTarget(targetType: TargetType, targetId: string): Promise<void> {
    if (targetType === TargetType.METER) {
      const meter = await Meter.findByPk(targetId);
      if (!meter) {
        throw new NotFoundError(`电表 ID ${targetId} 不存在`);
      }
    } else if (targetType === TargetType.BUILDING) {
      const building = await Building.findByPk(targetId);
      if (!building) {
        throw new NotFoundError(`建筑 ID ${targetId} 不存在`);
      }
    }
  }
}

export default new AlarmRuleService();

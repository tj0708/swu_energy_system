import { Request, Response, NextFunction } from 'express';
import AlarmRuleService from '../services/AlarmRuleService';

export class AlarmRuleController {
  async getAllRules(_req: Request, res: Response, next: NextFunction) {
    try {
      const rules = await AlarmRuleService.getAllRules();
      res.success(rules);
    } catch (error) {
      next(error);
    }
  }

  async getRulesPaginated(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, pageSize = 10, rule_name, target_type, is_enabled } = req.query;

      const result = await AlarmRuleService.getRulesPaginated({
        page: Number(page),
        pageSize: Number(pageSize),
        rule_name: rule_name as string,
        target_type: target_type as string,
        is_enabled: is_enabled === 'true' ? true : is_enabled === 'false' ? false : undefined,
      });

      res.success(result);
    } catch (error) {
      next(error);
    }
  }

  async getRuleById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const rule = await AlarmRuleService.getRuleById(Number(id));
      res.success(rule);
    } catch (error) {
      next(error);
    }
  }

  async createRule(req: Request, res: Response, next: NextFunction) {
    try {
      const { rule_name, target_type, target_id, rule_type, threshold, condition_json, is_enabled } =
        req.body;

      const rule = await AlarmRuleService.createRule({
        rule_name,
        target_type,
        target_id,
        rule_type,
        threshold,
        condition_json,
        is_enabled,
      });

      res.success(rule, '添加成功');
    } catch (error) {
      next(error);
    }
  }

  async updateRule(req: Request, res: Response, next: NextFunction) {
    try {
      const { rule_id, rule_name, target_type, target_id, rule_type, threshold, condition_json, is_enabled } =
        req.body;

      const rule = await AlarmRuleService.updateRule(rule_id, {
        rule_name,
        target_type,
        target_id,
        rule_type,
        threshold,
        condition_json,
        is_enabled,
      });

      res.success(rule, '修改成功');
    } catch (error) {
      next(error);
    }
  }

  async deleteRule(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await AlarmRuleService.deleteRule(Number(id));
      res.success(null, '删除成功');
    } catch (error) {
      next(error);
    }
  }

  async toggleRuleStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { is_enabled } = req.body;

      const rule = await AlarmRuleService.toggleRuleStatus(Number(id), is_enabled);
      res.success(rule, '状态更新成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new AlarmRuleController();

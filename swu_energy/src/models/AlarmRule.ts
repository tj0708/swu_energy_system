import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import { TargetType, RuleType } from '../types';

export interface AlarmRuleAttributes {
  rule_id: number;
  rule_name: string;
  target_type: TargetType;
  target_id: string;
  rule_type: RuleType;
  threshold: number;
  condition_json?: string | null;
  is_enabled: boolean;
}

export interface AlarmRuleCreationAttributes
  extends Omit<AlarmRuleAttributes, 'rule_id'> { }

class AlarmRule
  extends Model<AlarmRuleAttributes, AlarmRuleCreationAttributes>
  implements AlarmRuleAttributes {
  public rule_id!: number;
  public rule_name!: string;
  public target_type!: TargetType;
  public target_id!: string;
  public rule_type!: RuleType;
  public threshold!: number;
  public condition_json!: string | null;
  public is_enabled!: boolean;
}

AlarmRule.init(
  {
    rule_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    rule_name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    target_type: {
      type: DataTypes.ENUM(...Object.values(TargetType)),
      allowNull: false,
    },
    target_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    rule_type: {
      type: DataTypes.ENUM(...Object.values(RuleType)),
      allowNull: false,
    },
    threshold: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    condition_json: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    is_enabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'alarm_rule',
    timestamps: false,
    underscored: true,
  }
);

export default AlarmRule;

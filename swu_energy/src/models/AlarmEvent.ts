import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import { EventStatus } from '../types';
import AlarmRule from './AlarmRule';
import Meter from './Meter';
import Building from './Building';

export interface AlarmEventAttributes {
  event_id: number;
  rule_id: number;
  meter_id?: string | null;
  building_id?: string | null;
  trigger_value: number;
  trigger_time: Date;
  alarm_message: string;
  status: EventStatus;
}

export interface AlarmEventCreationAttributes
  extends Omit<AlarmEventAttributes, 'event_id'> { }

class AlarmEvent
  extends Model<AlarmEventAttributes, AlarmEventCreationAttributes>
  implements AlarmEventAttributes {
  public event_id!: number;
  public rule_id!: number;
  public meter_id!: string | null;
  public building_id!: string | null;
  public trigger_value!: number;
  public trigger_time!: Date;
  public alarm_message!: string;
  public status!: EventStatus;
}

AlarmEvent.init(
  {
    event_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    rule_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'alarm_rule',
        key: 'rule_id',
      },
    },
    meter_id: {
      type: DataTypes.STRING(50),
      allowNull: true,
      references: {
        model: 'meter',
        key: 'meter_id',
      },
    },
    building_id: {
      type: DataTypes.STRING(50),
      allowNull: true,
      references: {
        model: 'building',
        key: 'building_id',
      },
    },
    trigger_value: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    trigger_time: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    alarm_message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(EventStatus)),
      allowNull: false,
      defaultValue: EventStatus.NEW,
    },
  },
  {
    sequelize,
    tableName: 'alarm_event',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        fields: ['rule_id'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['trigger_time'],
      },
    ],
  }
);

// Associations
AlarmEvent.belongsTo(AlarmRule, { foreignKey: 'rule_id', as: 'rule' });
AlarmRule.hasMany(AlarmEvent, { foreignKey: 'rule_id', as: 'events' });

AlarmEvent.belongsTo(Meter, { foreignKey: 'meter_id', as: 'meter' });
Meter.hasMany(AlarmEvent, { foreignKey: 'meter_id', as: 'alarm_events' });

AlarmEvent.belongsTo(Building, { foreignKey: 'building_id', as: 'building' });
Building.hasMany(AlarmEvent, { foreignKey: 'building_id', as: 'alarm_events' });

export default AlarmEvent;

import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import Building from './Building';

export interface MeterAttributes {
  meter_id: string;
  meter_name: string;
  building_id: string;
  parent_meter_id?: string | null;
  installation_location?: string | null;
  voltage_ratio?: number | null;
  current_ratio?: number | null;
  is_active: boolean;
  remarks?: string | null;
}

export interface MeterCreationAttributes extends MeterAttributes { }

class Meter extends Model<MeterAttributes, MeterCreationAttributes> implements MeterAttributes {
  public meter_id!: string;
  public meter_name!: string;
  public building_id!: string;
  public parent_meter_id!: string | null;
  public installation_location!: string | null;
  public voltage_ratio!: number | null;
  public current_ratio!: number | null;
  public is_active!: boolean;
  public remarks!: string | null;
}

Meter.init(
  {
    meter_id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
    },
    meter_name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    building_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
      references: {
        model: 'building',
        key: 'building_id',
      },
    },
    parent_meter_id: {
      type: DataTypes.STRING(50),
      allowNull: true,
      references: {
        model: 'meter',
        key: 'meter_id',
      },
    },
    installation_location: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    voltage_ratio: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    current_ratio: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'meter',
    timestamps: false,
    underscored: true,
  }
);

// Associations
Meter.belongsTo(Building, { foreignKey: 'building_id', as: 'building' });
Building.hasMany(Meter, { foreignKey: 'building_id', as: 'meters' });

Meter.belongsTo(Meter, { foreignKey: 'parent_meter_id', as: 'parent_meter' });
Meter.hasMany(Meter, { foreignKey: 'parent_meter_id', as: 'child_meters' });

export default Meter;

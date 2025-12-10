import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import Meter from './Meter';

export interface EnergyConsumptionDataAttributes {
  data_id: number;
  meter_id: string;
  reading_time: Date;
  total_kwh: number;
  kwh_forward?: number | null;
  ap_power?: number | null;
  voltage?: number | null;
  current?: number | null;
}

export interface EnergyConsumptionDataCreationAttributes
  extends Omit<EnergyConsumptionDataAttributes, 'data_id'> { }

class EnergyConsumptionData
  extends Model<EnergyConsumptionDataAttributes, EnergyConsumptionDataCreationAttributes>
  implements EnergyConsumptionDataAttributes {
  public data_id!: number;
  public meter_id!: string;
  public reading_time!: Date;
  public total_kwh!: number;
  public kwh_forward!: number | null;
  public ap_power!: number | null;
  public voltage!: number | null;
  public current!: number | null;
}

EnergyConsumptionData.init(
  {
    data_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    meter_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
      references: {
        model: 'meter',
        key: 'meter_id',
      },
    },
    reading_time: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    total_kwh: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    kwh_forward: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
    },
    ap_power: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    voltage: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    current: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'energy_consumption',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        fields: ['meter_id', 'reading_time'],
      },
      {
        fields: ['reading_time'],
      },
    ],
  }
);

// Associations
EnergyConsumptionData.belongsTo(Meter, { foreignKey: 'meter_id', as: 'meter' });
Meter.hasMany(EnergyConsumptionData, { foreignKey: 'meter_id', as: 'energy_data' });

export default EnergyConsumptionData;

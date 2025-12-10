import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import { BuildingType } from '../types';
import Campus from './Campus';

export interface BuildingAttributes {
  building_id: string;
  building_name: string;
  building_type: BuildingType;
  campus_id: number;
  floor_count?: number | null;
  total_area?: number | null;
}

export interface BuildingCreationAttributes extends BuildingAttributes { }

class Building extends Model<BuildingAttributes, BuildingCreationAttributes> implements BuildingAttributes {
  public building_id!: string;
  public building_name!: string;
  public building_type!: BuildingType;
  public campus_id!: number;
  public floor_count!: number | null;
  public total_area!: number | null;
}

Building.init(
  {
    building_id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
    },
    building_name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    building_type: {
      type: DataTypes.ENUM(...Object.values(BuildingType)),
      allowNull: false,
    },
    campus_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'campus',
        key: 'campus_id',
      },
    },
    floor_count: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    total_area: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'building',
    timestamps: false,
    underscored: true,
  }
);

// Associations
Building.belongsTo(Campus, { foreignKey: 'campus_id', as: 'campus' });
Campus.hasMany(Building, { foreignKey: 'campus_id', as: 'buildings' });

export default Building;

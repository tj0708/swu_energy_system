import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';

export interface CampusAttributes {
  campus_id: number;
  campus_name: string;
}

export interface CampusCreationAttributes extends Omit<CampusAttributes, 'campus_id'> { }

class Campus extends Model<CampusAttributes, CampusCreationAttributes> implements CampusAttributes {
  public campus_id!: number;
  public campus_name!: string;
}

Campus.init(
  {
    campus_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    campus_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'campus',
    timestamps: false,
    underscored: true,
  }
);

export default Campus;

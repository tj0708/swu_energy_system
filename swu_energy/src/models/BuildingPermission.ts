import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import { PermissionLevel } from '../types';
import User from './User';
import Building from './Building';

export interface BuildingPermissionAttributes {
  permission_id: number;
  user_id: number;
  building_id: string;
  permission_level: PermissionLevel;
}

export interface BuildingPermissionCreationAttributes
  extends Omit<BuildingPermissionAttributes, 'permission_id'> { }

class BuildingPermission
  extends Model<BuildingPermissionAttributes, BuildingPermissionCreationAttributes>
  implements BuildingPermissionAttributes {
  public permission_id!: number;
  public user_id!: number;
  public building_id!: string;
  public permission_level!: PermissionLevel;
}

BuildingPermission.init(
  {
    permission_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'sys_user',
        key: 'user_id',
      },
    },
    building_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
      references: {
        model: 'building',
        key: 'building_id',
      },
    },
    permission_level: {
      type: DataTypes.ENUM(...Object.values(PermissionLevel)),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'building_permission',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'building_id'],
      },
    ],
  }
);

// Associations
BuildingPermission.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(BuildingPermission, { foreignKey: 'user_id', as: 'building_permissions' });

BuildingPermission.belongsTo(Building, { foreignKey: 'building_id', as: 'building' });
Building.hasMany(BuildingPermission, { foreignKey: 'building_id', as: 'permissions' });

export default BuildingPermission;

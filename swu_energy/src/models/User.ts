import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import { UserRole } from '../types';

export interface UserAttributes {
  user_id: number;
  username: string;
  password_hash: string;
  real_name: string;
  department?: string | null;
  role: UserRole;
}

export interface UserCreationAttributes extends Omit<UserAttributes, 'user_id'> { }

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public user_id!: number;
  public username!: string;
  public password_hash!: string;
  public real_name!: string;
  public department!: string | null;
  public role!: UserRole;
}

User.init(
  {
    user_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    real_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    department: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    role: {
      type: DataTypes.ENUM(...Object.values(UserRole)),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'sys_user',
    timestamps: false,
    underscored: true,
  }
);

export default User;

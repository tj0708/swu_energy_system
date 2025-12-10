import User from '../models/User';
import { UserRole, NotFoundError, ConflictError, AuthenticationError, PaginationParams, PaginatedResult } from '../types';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { Op } from 'sequelize';

export class UserService {
  async getAllUsers(): Promise<Omit<User, 'password_hash'>[]> {
    const users = await User.findAll({
      attributes: { exclude: ['password_hash'] },
      order: [['user_id', 'ASC']],
    });
    return users as any;
  }

  async getUsersPaginated(params: PaginationParams & {
    username?: string;
    real_name?: string;
    role?: UserRole;
    department?: string;
  }): Promise<PaginatedResult<Omit<User, 'password_hash'>>> {
    const { page = 1, pageSize = 10, username, real_name, role, department } = params;
    const offset = (page - 1) * pageSize;

    const where: any = {};
    if (username) where.username = { [Op.like]: `%${username}%` };
    if (real_name) where.real_name = { [Op.like]: `%${real_name}%` };
    if (role) where.role = role;
    if (department) where.department = { [Op.like]: `%${department}%` };

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password_hash'] },
      limit: pageSize,
      offset,
      order: [['user_id', 'ASC']],
    });

    return { total: count, rows: rows as any };
  }

  async getUserById(id: number): Promise<Omit<User, 'password_hash'>> {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password_hash'] },
    });
    if (!user) throw new NotFoundError(`用户 ID ${id} 不存在`);
    return user as any;
  }

  async createUser(data: {
    username: string;
    password: string;
    real_name: string;
    department?: string;
    role: UserRole;
  }): Promise<Omit<User, 'password_hash'>> {
    const existing = await User.findOne({ where: { username: data.username } });
    if (existing) throw new ConflictError(`用户名 "${data.username}" 已存在`);

    const password_hash = await hashPassword(data.password);
    const user = await User.create({ ...data, password_hash });

    const { password_hash: _, ...userWithoutPassword } = user.toJSON();
    return userWithoutPassword as any;
  }

  async updateUser(id: number, data: {
    username: string;
    real_name: string;
    department?: string;
    role: UserRole;
    password?: string;
  }): Promise<Omit<User, 'password_hash'>> {
    const user = await User.findByPk(id);
    if (!user) throw new NotFoundError(`用户 ID ${id} 不存在`);

    if (data.username !== user.username) {
      const existing = await User.findOne({ where: { username: data.username } });
      if (existing) throw new ConflictError(`用户名 "${data.username}" 已存在`);
    }

    const updateData: any = { ...data };
    if (data.password) {
      updateData.password_hash = await hashPassword(data.password);
      delete updateData.password;
    }

    await user.update(updateData);
    const { password_hash: _, ...userWithoutPassword } = user.toJSON();
    return userWithoutPassword as any;
  }

  async deleteUser(id: number): Promise<void> {
    const user = await User.findByPk(id);
    if (!user) throw new NotFoundError(`用户 ID ${id} 不存在`);
    await user.destroy();
  }

  async login(username: string, password: string): Promise<{
    user: Omit<User, 'password_hash'>;
    token: string;
  }> {
    const user = await User.findOne({ where: { username } });
    if (!user) throw new AuthenticationError('用户名或密码错误');

    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) throw new AuthenticationError('用户名或密码错误');

    const token = generateToken({
      userId: user.user_id,
      username: user.username,
      role: user.role,
    });

    const { password_hash: _, ...userWithoutPassword } = user.toJSON();
    return { user: userWithoutPassword as any, token };
  }
}

export default new UserService();

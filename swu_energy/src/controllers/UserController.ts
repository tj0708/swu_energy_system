import { Request, Response, NextFunction } from 'express';
import UserService from '../services/UserService';
import { UserRole } from '../types';

export class UserController {
  async getAllUsers(_req: Request, res: Response, next: NextFunction) {
    try {
      const users = await UserService.getAllUsers();
      res.success(users);
    } catch (error) {
      next(error);
    }
  }

  async getUsersPaginated(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, pageSize = 10, username, real_name, role, department } = req.query;
      const result = await UserService.getUsersPaginated({
        page: Number(page),
        pageSize: Number(pageSize),
        username: username as string,
        real_name: real_name as string,
        role: role as UserRole,
        department: department as string,
      });
      res.success(result);
    } catch (error) {
      next(error);
    }
  }

  async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const user = await UserService.getUserById(Number(id));
      res.success(user);
    } catch (error) {
      next(error);
    }
  }

  async createUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { username, password, real_name, department, role } = req.body;
      const user = await UserService.createUser({ username, password, real_name, department, role });
      res.success(user, '添加成功');
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { user_id, username, real_name, department, role, password } = req.body;
      const user = await UserService.updateUser(user_id, { username, real_name, department, role, password });
      res.success(user, '修改成功');
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await UserService.deleteUser(Number(id));
      res.success(null, '删除成功');
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { username, password } = req.body;
      const result = await UserService.login(username, password);
      res.success(result, '登录成功');
    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();

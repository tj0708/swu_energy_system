import { Router } from 'express';
import UserController from '../controllers/UserController';
import { authenticate } from '../middlewares/auth';
import { requireRole } from '../middlewares/authorization';
import { validate } from '../middlewares/validation';
import { UserRole } from '../types';
import { body } from 'express-validator';
import { paginationValidation, numericIdValidation } from '../validators/common';

const router = Router();

// 登录路由（不需要认证）
router.post(
  '/login',
  validate([
    body('username').trim().notEmpty().withMessage('用户名不能为空'),
    body('password').notEmpty().withMessage('密码不能为空'),
  ]),
  UserController.login.bind(UserController)
);

// 以下路由需要认证
router.use(authenticate);

// GET /api/users - 查询所有用户（支持分页）
router.get(
  '/',
  validate(paginationValidation),
  UserController.getUsersPaginated.bind(UserController)
);

// GET /api/users/:id - 根据 ID 查询用户
router.get(
  '/:id',
  validate(numericIdValidation('id')),
  UserController.getUserById.bind(UserController)
);

// POST /api/users - 添加用户（仅管理员）
router.post(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate([
    body('username').trim().notEmpty().isLength({ max: 50 }).withMessage('用户名不能为空且长度不超过50'),
    body('password').notEmpty().isLength({ min: 6 }).withMessage('密码不能为空且长度至少6位'),
    body('real_name').trim().notEmpty().isLength({ max: 100 }).withMessage('真实姓名不能为空且长度不超过100'),
    body('department').optional().trim().isLength({ max: 100 }),
    body('role').isIn(Object.values(UserRole)).withMessage('角色无效'),
  ]),
  UserController.createUser.bind(UserController)
);

// PUT /api/users - 修改用户（仅管理员）
router.put(
  '/',
  requireRole([UserRole.SUPER_ADMIN, UserRole.ENERGY_ADMIN]),
  validate([
    body('user_id').isInt({ min: 1 }).toInt(),
    body('username').trim().notEmpty().isLength({ max: 50 }),
    body('real_name').trim().notEmpty().isLength({ max: 100 }),
    body('department').optional().trim().isLength({ max: 100 }),
    body('role').isIn(Object.values(UserRole)),
    body('password').optional().isLength({ min: 6 }),
  ]),
  UserController.updateUser.bind(UserController)
);

// DELETE /api/users/:id - 删除用户（仅超级管理员）
router.delete(
  '/:id',
  requireRole([UserRole.SUPER_ADMIN]),
  validate(numericIdValidation('id')),
  UserController.deleteUser.bind(UserController)
);

export default router;

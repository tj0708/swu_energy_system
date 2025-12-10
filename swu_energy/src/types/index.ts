import { Request } from 'express';

// User roles
export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ENERGY_ADMIN = 'energy_admin',
  BUILDING_ADMIN = 'building_admin',
}

// Building types
export enum BuildingType {
  TEACHING = '教学楼',
  DORMITORY = '学生宿舍',
  LABORATORY = '实验室',
  ADMINISTRATIVE = '行政楼',
  LIBRARY = '图书馆',
  CANTEEN = '食堂',
  SPORTS = '体育场馆',
}

// Permission levels
export enum PermissionLevel {
  VIEW = 'view',
  MANAGE = 'manage',
}

// Alarm target types
export enum TargetType {
  METER = 'meter',
  BUILDING = 'building',
}

// Alarm rule types
export enum RuleType {
  POWER_OVER = 'power_over',
  ENERGY_SPIKE = 'energy_spike',
  ENERGY_DROP = 'energy_drop',
  OFF_HOURS = 'off_hours',
}

// Alarm event status
export enum EventStatus {
  NEW = 'new',
  ACKNOWLEDGED = 'acknowledged',
  RESOLVED = 'resolved',
}

// API Response
export interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T | null;
}

// Pagination
export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  total: number;
  rows: T[];
}

// Authenticated Request
export interface AuthRequest extends Request {
  user?: {
    userId: number;
    username: string;
    role: UserRole;
  };
}

// Error types
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(401, message);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(403, message);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(404, message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource conflict') {
    super(409, message);
  }
}

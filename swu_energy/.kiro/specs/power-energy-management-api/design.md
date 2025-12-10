# 设计文档

## 概述

西南大学电力能耗管理系统是一个基于 Node.js 和 Express 框架构建的 RESTful API 服务。系统采用分层架构设计，使用 MySQL 作为关系型数据库，实现校区、建筑、电表、能耗数据、用户、权限、告警规则和告警事件的全生命周期管理。系统提供实时数据看板和多维度统计分析功能，支持基于 JWT 的身份认证和基于角色的访问控制（RBAC）。

## 架构

### 系统架构

系统采用经典的三层架构：

```
┌─────────────────────────────────────────┐
│          API Layer (Routes)             │
│  - 路由定义                              │
│  - 请求验证                              │
│  - 响应格式化                            │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│       Business Logic Layer              │
│  - 业务逻辑处理                          │
│  - 数据验证                              │
│  - 权限检查                              │
│  - 告警规则评估                          │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│      Data Access Layer (DAL)            │
│  - 数据库操作                            │
│  - 查询构建                              │
│  - 事务管理                              │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│          MySQL Database                 │
│  - 数据持久化                            │
│  - 关系约束                              │
│  - 索引优化                              │
└─────────────────────────────────────────┘
```

### 技术栈

- **运行时**: Node.js 18+
- **Web 框架**: Express.js 4.x
- **数据库**: MySQL 8.0+
- **ORM**: Sequelize 6.x
- **身份认证**: JWT (jsonwebtoken)
- **密码加密**: bcrypt
- **参数验证**: express-validator
- **日志**: winston
- **API 文档**: Swagger/OpenAPI 3.0

## 组件和接口

### 1. 中间件组件

#### 1.1 认证中间件 (authMiddleware)

```typescript
interface AuthMiddleware {
  verifyToken(req: Request, res: Response, next: NextFunction): void;
  extractUser(token: string): UserPayload;
}

interface UserPayload {
  userId: number;
  username: string;
  role: UserRole;
}
```

#### 1.2 权限中间件 (permissionMiddleware)

```typescript
interface PermissionMiddleware {
  requireRole(roles: UserRole[]): Middleware;
  checkBuildingPermission(permissionLevel: PermissionLevel): Middleware;
}
```

#### 1.3 验证中间件 (validationMiddleware)

```typescript
interface ValidationMiddleware {
  validateRequest(schema: ValidationSchema): Middleware;
  handleValidationErrors(req: Request, res: Response, next: NextFunction): void;
}
```

#### 1.4 错误处理中间件 (errorMiddleware)

```typescript
interface ErrorMiddleware {
  handleError(err: Error, req: Request, res: Response, next: NextFunction): void;
  notFoundHandler(req: Request, res: Response): void;
}
```

### 2. 服务组件

#### 2.1 校区服务 (CampusService)

```typescript
interface CampusService {
  getAllCampuses(): Promise<Campus[]>;
  getCampusesPaginated(params: PaginationParams): Promise<PaginatedResult<Campus>>;
  getCampusById(id: number): Promise<Campus | null>;
  createCampus(data: CreateCampusDTO): Promise<Campus>;
  updateCampus(id: number, data: UpdateCampusDTO): Promise<Campus>;
  deleteCampus(id: number): Promise<void>;
}
```

#### 2.2 建筑服务 (BuildingService)

```typescript
interface BuildingService {
  getAllBuildings(): Promise<Building[]>;
  getBuildingsPaginated(params: BuildingQueryParams): Promise<PaginatedResult<Building>>;
  getBuildingById(id: string): Promise<Building | null>;
  createBuilding(data: CreateBuildingDTO): Promise<Building>;
  updateBuilding(id: string, data: UpdateBuildingDTO): Promise<Building>;
  deleteBuilding(id: string): Promise<void>;
}
```

#### 2.3 电表服务 (MeterService)

```typescript
interface MeterService {
  getAllMeters(): Promise<Meter[]>;
  getMetersPaginated(params: MeterQueryParams): Promise<PaginatedResult<Meter>>;
  getMeterById(id: string): Promise<Meter | null>;
  createMeter(data: CreateMeterDTO): Promise<Meter>;
  updateMeter(id: string, data: UpdateMeterDTO): Promise<Meter>;
  deleteMeter(id: string): Promise<void>;
  getMeterHierarchy(meterId: string): Promise<MeterHierarchy>;
}
```

#### 2.4 能耗数据服务 (EnergyConsumptionService)

```typescript
interface EnergyConsumptionService {
  createEnergyData(data: CreateEnergyDataDTO): Promise<EnergyData>;
  batchCreateEnergyData(dataList: CreateEnergyDataDTO[]): Promise<BatchResult>;
  getEnergyDataPaginated(params: EnergyQueryParams): Promise<PaginatedResult<EnergyData>>;
  getEnergyStatistics(params: StatisticsParams): Promise<EnergyStatistics[]>;
}
```

#### 2.5 用户服务 (UserService)

```typescript
interface UserService {
  getAllUsers(): Promise<User[]>;
  getUsersPaginated(params: UserQueryParams): Promise<PaginatedResult<User>>;
  getUserById(id: number): Promise<User | null>;
  createUser(data: CreateUserDTO): Promise<User>;
  updateUser(id: number, data: UpdateUserDTO): Promise<User>;
  deleteUser(id: number): Promise<void>;
  login(username: string, password: string): Promise<LoginResponse>;
  hashPassword(password: string): Promise<string>;
  comparePassword(password: string, hash: string): Promise<boolean>;
}
```

#### 2.6 建筑权限服务 (BuildingPermissionService)

```typescript
interface BuildingPermissionService {
  getPermissionsByUserId(userId: number): Promise<BuildingPermission[]>;
  getPermissionsByBuildingId(buildingId: string): Promise<BuildingPermission[]>;
  createPermission(data: CreatePermissionDTO): Promise<BuildingPermission>;
  updatePermission(id: number, data: UpdatePermissionDTO): Promise<BuildingPermission>;
  deletePermission(id: number): Promise<void>;
  checkUserPermission(userId: number, buildingId: string, level: PermissionLevel): Promise<boolean>;
}
```

#### 2.7 告警规则服务 (AlarmRuleService)

```typescript
interface AlarmRuleService {
  getAllRules(): Promise<AlarmRule[]>;
  getRulesPaginated(params: RuleQueryParams): Promise<PaginatedResult<AlarmRule>>;
  getRuleById(id: number): Promise<AlarmRule | null>;
  createRule(data: CreateRuleDTO): Promise<AlarmRule>;
  updateRule(id: number, data: UpdateRuleDTO): Promise<AlarmRule>;
  deleteRule(id: number): Promise<void>;
  updateRuleStatus(id: number, isEnabled: boolean): Promise<AlarmRule>;
  evaluateRules(energyData: EnergyData): Promise<void>;
}
```

#### 2.8 告警事件服务 (AlarmEventService)

```typescript
interface AlarmEventService {
  getEventsPaginated(params: EventQueryParams): Promise<PaginatedResult<AlarmEvent>>;
  updateEventStatus(id: number, status: EventStatus): Promise<AlarmEvent>;
  batchUpdateEventStatus(ids: number[], status: EventStatus): Promise<BatchResult>;
  deleteEvent(id: number): Promise<void>;
  createEvent(data: CreateEventDTO): Promise<AlarmEvent>;
}
```

#### 2.9 数据看板服务 (DashboardService)

```typescript
interface DashboardService {
  getRealtimeDashboard(params: DashboardParams): Promise<RealtimeDashboard>;
  getAnalysisDashboard(params: AnalysisParams): Promise<AnalysisDashboard>;
}
```

### 3. 数据访问组件

#### 3.1 仓储接口 (Repository Pattern)

```typescript
interface Repository<T, ID> {
  findAll(): Promise<T[]>;
  findById(id: ID): Promise<T | null>;
  findByCondition(condition: any): Promise<T[]>;
  create(data: Partial<T>): Promise<T>;
  update(id: ID, data: Partial<T>): Promise<T>;
  delete(id: ID): Promise<void>;
  count(condition?: any): Promise<number>;
}
```

每个实体都有对应的仓储实现：
- CampusRepository
- BuildingRepository
- MeterRepository
- EnergyDataRepository
- UserRepository
- BuildingPermissionRepository
- AlarmRuleRepository
- AlarmEventRepository

## 数据模型

### 1. 校区 (Campus)

```typescript
interface Campus {
  campus_id: number;          // 主键，自增
  campus_name: string;        // 校区名称，唯一
  created_at: Date;           // 创建时间
  updated_at: Date;           // 更新时间
}
```

### 2. 建筑 (Building)

```typescript
interface Building {
  building_id: string;        // 主键，如 "BB-A01"
  building_name: string;      // 建筑名称
  building_type: BuildingType; // 建筑类型
  campus_id: number;          // 外键，关联 Campus
  floor_count: number | null; // 楼层数
  total_area: number | null;  // 总面积（平方米）
  created_at: Date;
  updated_at: Date;
}

enum BuildingType {
  TEACHING = '教学楼',
  DORMITORY = '学生宿舍',
  LABORATORY = '实验室',
  ADMINISTRATIVE = '行政楼',
  LIBRARY = '图书馆',
  CANTEEN = '食堂',
  SPORTS = '体育场馆'
}
```

### 3. 电表 (Meter)

```typescript
interface Meter {
  meter_id: string;           // 主键，如 "M001"
  meter_name: string;         // 电表名称
  building_id: string;        // 外键，关联 Building
  parent_meter_id: string | null; // 外键，关联上级 Meter
  installation_location: string | null; // 安装位置
  voltage_ratio: number | null; // 电压互感器变比
  current_ratio: number | null; // 电流互感器变比
  is_active: boolean;         // 是否启用
  remarks: string | null;     // 备注
  created_at: Date;
  updated_at: Date;
}
```

### 4. 能耗数据 (EnergyConsumptionData)

```typescript
interface EnergyConsumptionData {
  data_id: number;            // 主键，自增
  meter_id: string;           // 外键，关联 Meter
  reading_time: Date;         // 数据读取时间
  total_kwh: number;          // 总有功电量（千瓦时）
  kwh_forward: number | null; // 正向有功总电量
  ap_power: number | null;    // 瞬时总有功功率（千瓦）
  voltage: number | null;     // 电压
  current: number | null;     // 电流
  created_at: Date;
}
```

### 5. 用户 (User)

```typescript
interface User {
  user_id: number;            // 主键，自增
  username: string;           // 用户名，唯一
  password_hash: string;      // 密码哈希
  real_name: string;          // 真实姓名
  department: string | null;  // 部门
  role: UserRole;             // 角色
  created_at: Date;
  updated_at: Date;
}

enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ENERGY_ADMIN = 'energy_admin',
  BUILDING_ADMIN = 'building_admin'
}
```

### 6. 建筑权限 (BuildingPermission)

```typescript
interface BuildingPermission {
  permission_id: number;      // 主键，自增
  user_id: number;            // 外键，关联 User
  building_id: string;        // 外键，关联 Building
  permission_level: PermissionLevel; // 权限级别
  created_at: Date;
  updated_at: Date;
}

enum PermissionLevel {
  VIEW = 'view',
  MANAGE = 'manage'
}
```

### 7. 告警规则 (AlarmRule)

```typescript
interface AlarmRule {
  rule_id: number;            // 主键，自增
  rule_name: string;          // 规则名称
  target_type: TargetType;    // 目标类型
  target_id: string;          // 目标 ID
  rule_type: RuleType;        // 规则类型
  threshold: number;          // 阈值
  condition_json: string | null; // 条件 JSON
  is_enabled: boolean;        // 是否启用
  created_at: Date;
  updated_at: Date;
}

enum TargetType {
  METER = 'meter',
  BUILDING = 'building'
}

enum RuleType {
  POWER_OVER = 'power_over',
  ENERGY_SPIKE = 'energy_spike',
  ENERGY_DROP = 'energy_drop',
  OFF_HOURS = 'off_hours'
}
```

### 8. 告警事件 (AlarmEvent)

```typescript
interface AlarmEvent {
  event_id: number;           // 主键，自增
  rule_id: number;            // 外键，关联 AlarmRule
  meter_id: string | null;    // 外键，关联 Meter
  building_id: string | null; // 外键，关联 Building
  trigger_value: number;      // 触发值
  trigger_time: Date;         // 触发时间
  alarm_message: string;      // 告警信息
  status: EventStatus;        // 状态
  created_at: Date;
  updated_at: Date;
}

enum EventStatus {
  NEW = 'new',
  ACKNOWLEDGED = 'acknowledged',
  RESOLVED = 'resolved'
}
```

### 数据库关系图

```
Campus (1) ──< (N) Building
Building (1) ──< (N) Meter
Meter (1) ──< (N) EnergyConsumptionData
Meter (1) ──< (N) Meter (parent_meter_id)
User (1) ──< (N) BuildingPermission >── (N) Building
AlarmRule (1) ──< (N) AlarmEvent
Meter (1) ──< (N) AlarmEvent
Building (1) ──< (N) AlarmEvent
```

## 正确性属性

*属性是一个特征或行为，应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的正式陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

### 属性 1：校区 CRUD 操作的数据一致性

*对于任何*校区，当创建后通过 ID 查询时，返回的校区数据应该与创建时提供的数据一致
**验证：需求 1.3, 1.4**

### 属性 2：分页查询的数据完整性

*对于任何*分页查询，所有页面返回的记录总数应该等于 total 字段的值，且不应有重复或遗漏的记录
**验证：需求 1.2, 2.2, 3.2, 4.3, 5.2, 7.2, 8.1**

### 属性 3：建筑类型枚举验证

*对于任何*建筑创建或更新请求，如果建筑类型不在允许的枚举值中，系统应该拒绝请求并返回验证错误
**验证：需求 2.7**

### 属性 4：电表层级关系的完整性

*对于任何*电表，如果指定了上级电表 ID，则该上级电表必须存在于系统中，且不能形成循环引用
**验证：需求 3.7**

### 属性 5：能耗数据批量导入的原子性

*对于任何*批量导入操作，成功计数加失败计数应该等于输入数据的总数
**验证：需求 4.2**

### 属性 6：能耗统计计算的准确性

*对于任何*时间段的能耗统计，总用电量应该等于该时间段内所有能耗数据记录的 total_kwh 之和
**验证：需求 4.4**

### 属性 7：用户密码的安全性

*对于任何*用户查询操作，返回的用户数据不应包含密码或密码哈希字段
**验证：需求 5.4**

### 属性 8：用户登录的身份验证

*对于任何*登录请求，只有当用户名存在且密码正确时，系统才应返回成功响应和 JWT 令牌
**验证：需求 5.7, 5.9**

### 属性 9：用户角色枚举验证

*对于任何*用户创建或更新请求，如果角色不在允许的枚举值中，系统应该拒绝请求并返回验证错误
**验证：需求 5.8**

### 属性 10：建筑权限的唯一性

*对于任何*用户和建筑的组合，系统中最多只能存在一条权限记录
**验证：需求 12.6**

### 属性 11：告警规则目标类型验证

*对于任何*告警规则，如果目标类型是 meter，则目标 ID 必须是有效的电表 ID；如果目标类型是 building，则目标 ID 必须是有效的建筑 ID
**验证：需求 7.8, 12.7**

### 属性 12：告警事件自动创建

*对于任何*启用的告警规则，当新的能耗数据满足触发条件时，系统应该自动创建相应的告警事件
**验证：需求 8.6**

### 属性 13：告警事件批量更新的一致性

*对于任何*批量状态更新操作，成功更新的事件数加失败的事件数应该等于输入的事件 ID 数组长度
**验证：需求 8.3**

### 属性 14：实时看板总功率计算

*对于任何*实时看板查询，返回的总功率应该等于所有活跃电表最新能耗数据的 ap_power 之和
**验证：需求 9.2**

### 属性 15：统计分析百分比计算

*对于任何*按建筑类型或校区的统计分析，所有分类的百分比之和应该等于 100%（允许舍入误差）
**验证：需求 10.3, 10.4**

### 属性 16：API 响应格式一致性

*对于任何*API 响应，都应该包含 code、msg 和 data 三个字段，且 code 为 1 表示成功，0 表示失败
**验证：需求 11.1, 11.2, 11.3**

### 属性 17：JWT 认证的强制性

*对于任何*非登录接口的请求，如果请求头中缺少有效的 JWT 令牌，系统应该返回 401 错误
**验证：需求 11.4, 11.5**

### 属性 18：时间格式的标准化

*对于任何*包含时间字段的 API 响应，时间格式应该符合 ISO 8601 标准（YYYY-MM-DD HH:mm:ss）
**验证：需求 11.8**

### 属性 19：分页参数的标准化

*对于任何*分页查询，响应应该包含 total 和 rows 字段，且 rows 数组的长度不应超过 pageSize
**验证：需求 11.9, 11.10**

### 属性 20：校区名称唯一性约束

*对于任何*校区创建或更新操作，如果校区名称已存在，系统应该拒绝请求并返回错误
**验证：需求 12.1**

### 属性 21：外键完整性约束

*对于任何*创建或更新操作，如果引用的外键 ID 不存在，系统应该拒绝请求并返回错误
**验证：需求 12.2, 12.3, 12.4**

### 属性 22：级联删除保护

*对于任何*删除操作，如果存在关联的子记录，系统应该拒绝删除并返回错误信息
**验证：需求 12.8, 12.9, 12.10**

## 错误处理

### 错误响应格式

所有错误响应遵循统一格式：

```typescript
interface ErrorResponse {
  code: 0;
  msg: string;
  data: null | {
    errors?: ValidationError[];
    details?: string;
  };
}
```

### 错误类型

1. **验证错误 (400 Bad Request)**
   - 参数缺失或格式错误
   - 数据验证失败
   - 业务规则违反

2. **认证错误 (401 Unauthorized)**
   - JWT 令牌缺失或无效
   - 令牌过期
   - 登录凭据错误

3. **权限错误 (403 Forbidden)**
   - 用户角色不足
   - 建筑访问权限不足

4. **资源不存在 (404 Not Found)**
   - 请求的资源 ID 不存在

5. **冲突错误 (409 Conflict)**
   - 唯一性约束冲突
   - 并发更新冲突

6. **服务器错误 (500 Internal Server Error)**
   - 数据库连接失败
   - 未预期的异常

### 错误处理策略

1. **输入验证**: 在控制器层使用 express-validator 进行参数验证
2. **业务验证**: 在服务层进行业务规则验证
3. **数据库约束**: 利用数据库约束确保数据完整性
4. **事务管理**: 对于复杂操作使用数据库事务确保原子性
5. **日志记录**: 使用 winston 记录所有错误和关键操作
6. **错误传播**: 使用自定义错误类在各层之间传播错误信息

## 测试策略

### 单元测试

使用 Jest 框架对各个组件进行单元测试：

1. **服务层测试**
   - 测试业务逻辑的正确性
   - 使用 mock 隔离数据库依赖
   - 覆盖正常流程和异常流程

2. **中间件测试**
   - 测试认证和授权逻辑
   - 测试参数验证逻辑
   - 测试错误处理逻辑

3. **工具函数测试**
   - 测试密码加密和验证
   - 测试 JWT 生成和验证
   - 测试日期时间处理

### 集成测试

使用 Supertest 进行 API 集成测试：

1. **API 端点测试**
   - 测试每个 API 端点的请求和响应
   - 测试认证和授权流程
   - 测试错误响应

2. **数据库集成测试**
   - 使用测试数据库
   - 测试数据的 CRUD 操作
   - 测试事务和并发

### 属性基础测试 (Property-Based Testing)

使用 fast-check 库进行属性基础测试，验证系统的正确性属性：

**测试库**: fast-check (JavaScript/TypeScript 的属性基础测试库)

**配置**: 每个属性测试运行至少 100 次迭代

**测试标注格式**: 每个属性测试必须包含注释，格式为：
```typescript
// Feature: power-energy-management-api, Property X: [属性描述]
// Validates: Requirements X.Y
```

**属性测试示例**:

```typescript
// Feature: power-energy-management-api, Property 1: 校区 CRUD 操作的数据一致性
// Validates: Requirements 1.3, 1.4
test('创建校区后查询应返回一致的数据', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.string({ minLength: 1, maxLength: 50 }),
      async (campusName) => {
        const created = await campusService.createCampus({ campus_name: campusName });
        const retrieved = await campusService.getCampusById(created.campus_id);
        expect(retrieved.campus_name).toBe(campusName);
      }
    ),
    { numRuns: 100 }
  );
});
```

**属性测试覆盖**:
- 属性 1-22: 每个属性都应有对应的属性测试
- 数据生成器: 为每种数据类型创建合适的生成器
- 边界条件: 测试空值、极值、特殊字符等边界情况
- 不变量: 验证系统在各种操作后保持的不变量

### 端到端测试

模拟真实用户场景的完整流程测试：

1. **用户注册和登录流程**
2. **能耗数据采集和查询流程**
3. **告警规则配置和触发流程**
4. **数据看板查询流程**

### 性能测试

使用 Artillery 或 k6 进行性能测试：

1. **负载测试**: 测试系统在正常负载下的性能
2. **压力测试**: 测试系统的极限承载能力
3. **并发测试**: 测试系统处理并发请求的能力

### 测试覆盖率目标

- 代码覆盖率: ≥ 80%
- 分支覆盖率: ≥ 75%
- 函数覆盖率: ≥ 90%
- 行覆盖率: ≥ 80%

### 测试数据管理

1. **测试数据生成**: 使用 faker.js 生成测试数据
2. **数据库迁移**: 使用 Sequelize migrations 管理数据库结构
3. **数据清理**: 每个测试后清理测试数据
4. **测试隔离**: 确保测试之间相互独立

### 持续集成

1. **自动化测试**: 在 CI/CD 流程中自动运行所有测试
2. **代码质量检查**: 使用 ESLint 和 Prettier 确保代码质量
3. **测试报告**: 生成详细的测试报告和覆盖率报告

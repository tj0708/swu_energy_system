# 西南大学电力能耗管理系统 API

## 项目简介

西南大学电力能耗管理系统是一个综合性的能源监控和管理平台，提供完整的 RESTful API 服务，支持校区管理、建筑管理、电表管理、能耗数据采集、用户权限控制、告警规则配置和实时数据看板等功能。

## 技术栈

- **运行时**: Node.js 18+
- **Web 框架**: Express.js 4.x
- **数据库**: MySQL 8.0+
- **ORM**: Sequelize 6.x
- **语言**: TypeScript 5.x
- **身份认证**: JWT
- **密码加密**: bcrypt
- **参数验证**: express-validator
- **日志**: winston
- **测试**: Jest + Supertest + fast-check

## 快速开始

### 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0
- MySQL >= 8.0

### 安装

```bash
# 克隆项目
git clone <repository-url>
cd power-energy-management-api

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库连接等信息
```

### 数据库设置

```bash
# 创建数据库
mysql -u root -p
CREATE DATABASE power_energy_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 运行迁移
npm run db:migrate
```

### 运行

```bash
# 开发模式
npm run dev

# 生产模式
npm run build
npm start
```

服务将在 http://localhost:3000 启动

### 测试

```bash
# 运行所有测试
npm test

# 运行测试并监听变化
npm run test:watch

# 查看测试覆盖率
npm test -- --coverage
```

### 代码质量

```bash
# 运行 ESLint
npm run lint

# 自动修复 ESLint 问题
npm run lint:fix

# 格式化代码
npm run format
```

## 项目结构

```
power-energy-management-api/
├── src/
│   ├── config/          # 配置文件
│   ├── models/          # 数据模型
│   ├── repositories/    # 数据访问层
│   ├── services/        # 业务逻辑层
│   ├── controllers/     # 控制器
│   ├── routes/          # 路由定义
│   ├── middlewares/     # 中间件
│   ├── utils/           # 工具函数
│   ├── types/           # TypeScript 类型定义
│   ├── app.ts           # Express 应用配置
│   └── server.ts        # 服务器入口
├── logs/                # 日志文件
├── .env.example         # 环境变量示例
├── package.json         # 项目依赖
├── tsconfig.json        # TypeScript 配置
└── README.md            # 项目文档
```

## API 文档

API 文档将在服务启动后通过 Swagger UI 访问：
http://localhost:3000/api-docs

## 环境变量

查看 `.env.example` 文件了解所有可配置的环境变量。

主要配置项：
- `PORT`: 服务端口（默认 3000）
- `DB_HOST`: 数据库主机
- `DB_NAME`: 数据库名称
- `DB_USER`: 数据库用户
- `DB_PASSWORD`: 数据库密码
- `JWT_SECRET`: JWT 密钥

## 开发指南

### 代码规范

- 使用 TypeScript 进行类型安全开发
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码
- 编写单元测试和集成测试
- 提交前运行 `npm run lint` 和 `npm test`

### Git 提交规范

使用语义化提交信息：
- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建/工具相关

## 许可证

MIT License

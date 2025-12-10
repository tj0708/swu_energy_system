# 第五部分：主要功能介绍

## 幻灯片 31：功能模块总览

### 系统功能架构
```
┌─────────────────────────────────────────┐
│         西南大学电力能耗管理系统          │
└───────────────┬─────────────────────────┘
                │
    ┌───────────┴───────────┐
    │                       │
┌───┴────┐            ┌────┴────┐
│基础管理│            │核心功能  │
└───┬────┘            └────┬────┘
    │                      │
    ├─ 校区管理            ├─ 实时监控看板
    ├─ 建筑管理            ├─ 统计分析看板
    ├─ 电表管理            ├─ 告警规则管理
    ├─ 用户管理            ├─ 告警事件处理
    └─ 权限管理            └─ 能耗数据管理
```

### 10大功能模块
1. 用户认证与授权
2. 校区管理
3. 建筑管理
4. 电表管理
5. 能耗数据管理
6. 实时监控看板
7. 统计分析看板
8. 用户与权限管理
9. 告警规则管理
10. 告警事件处理

---

## 幻灯片 32：功能1 - 用户认证与授权

### 功能描述
提供安全的用户登录和基于角色的访问控制

### 核心API
```
POST /api/users/login
```

### 请求示例
```json
{
  "username": "admin",
  "password": "password123"
}
```

### 响应示例
```json
{
  "code": 1,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "user_id": 1,
      "username": "admin",
      "real_name": "系统管理员",
      "role": "super_admin"
    }
  }
}
```

### 技术实现
- **JWT Token** - 无状态认证
- **bcrypt加密** - 密码安全存储（强度10）
- **Token有效期** - 24小时
- **角色权限** - 3种角色（super_admin, energy_admin, building_admin）

### 安全特性
- ✅ 密码加密存储
- ✅ Token自动过期
- ✅ 请求频率限制（100次/15分钟）
- ✅ 基于角色的访问控制（RBAC）

---

## 幻灯片 33：功能2 - 校区管理

### 功能描述
管理学校的各个校区信息

### 核心API
```
GET    /api/campus          # 查询所有校区
GET    /api/campus/:id      # 查询单个校区
POST   /api/campus          # 添加校区
PUT    /api/campus          # 修改校区
DELETE /api/campus/:id      # 删除校区
```

### 数据示例
```json
{
  "campus_id": 1,
  "campus_name": "北碚校区"
}
```

### 业务规则
- 校区名称必须唯一
- 删除校区前需检查是否有关联建筑
- 支持分页查询

### 实际数据
系统管理15个校区：
- 北碚校区（主校区）
- 荣昌校区
- 宜宾研究院
- 西塔学院
- 等...

---

## 幻灯片 34：功能3 - 建筑管理

### 功能描述
管理各校区的建筑信息，支持多条件查询

### 核心API
```
GET    /api/buildings                    # 查询建筑列表
GET    /api/buildings/:id                # 查询单个建筑
POST   /api/buildings                    # 添加建筑
PUT    /api/buildings                    # 修改建筑
DELETE /api/buildings/:id                # 删除建筑
GET    /api/buildings?campus_id=1        # 按校区查询
GET    /api/buildings?building_type=教学楼 # 按类型查询
```

### 数据示例
```json
{
  "building_id": "BB-A01",
  "building_name": "第一教学楼",
  "building_type": "教学楼",
  "campus_id": 1,
  "floor_count": 8,
  "total_area": 15000.00
}
```

### 建筑类型
- 教学楼（3栋）
- 学生宿舍（4栋）
- 实验室（3栋）
- 行政楼（1栋）
- 图书馆（1栋）
- 食堂（2栋）
- 体育场馆（1栋）

### 业务规则
- 建筑编号唯一
- 必须关联到校区
- 支持多条件组合查询
- 支持分页

---

## 幻灯片 35：功能4 - 电表管理

### 功能描述
管理电表信息，支持树形层级结构

### 核心API
```
GET    /api/meters                    # 查询电表列表
GET    /api/meters/:id                # 查询单个电表
POST   /api/meters                    # 添加电表
PUT    /api/meters                    # 修改电表
DELETE /api/meters/:id                # 删除电表
GET    /api/meters/:id/hierarchy      # 查询电表层级关系
```

### 数据示例
```json
{
  "meter_id": "M001",
  "meter_name": "第一教学楼-总进线",
  "building_id": "BB-A01",
  "parent_meter_id": null,
  "installation_location": "配电房总开关柜",
  "voltage_ratio": 10000,
  "current_ratio": 100,
  "is_active": true,
  "remarks": "主计量表"
}
```

### 层级结构示例
```
第一教学楼 (BB-A01)
├── M001 (总进线) - 主计量表
    ├── M002 (1-3层照明)
    ├── M003 (4-6层照明)
    ├── M004 (中央空调)
    └── M005 (电梯动力)
```

### 技术亮点
- **树形结构** - 支持多级层级
- **自关联** - parent_meter_id外键
- **层级查询** - 查询祖先和后代电表
- **分项计量** - 便于精细化管理

---

## 幻灯片 36：功能5 - 能耗数据管理

### 功能描述
采集、存储和查询能耗数据，支持批量导入和统计分析

### 核心API
```
POST   /api/energy-consumption              # 单条数据录入
POST   /api/energy-consumption/bulk-import  # 批量导入
GET    /api/energy-consumption              # 查询数据
GET    /api/energy-consumption/statistics   # 统计分析
```

### 单条数据录入
```json
{
  "meter_id": "M001",
  "reading_time": "2025-12-09T10:00:00Z",
  "total_kwh": 1500.50,
  "kwh_forward": 1500.50,
  "ap_power": 62.5,
  "voltage": 220.0,
  "current": 10.5
}
```

### 批量导入
```json
{
  "data": [
    {"meter_id": "M001", "reading_time": "...", "total_kwh": 1562.75, ...},
    {"meter_id": "M001", "reading_time": "...", "total_kwh": 1625.00, ...},
    {"meter_id": "M002", "reading_time": "...", "total_kwh": 800.00, ...}
  ]
}
```

### 查询功能
- 按电表查询
- 按时间范围查询
- 按日/月/年统计
- 支持分页

### 性能优化
- 索引优化（meter_id + reading_time）
- 批量导入（1000条/次）
- 查询响应时间 < 3秒

---

## 幻灯片 37：功能6 - 实时监控看板

### 功能描述
实时展示全校用电情况，提供关键指标和排名

### 核心API
```
GET /api/dashboard/realtime
```

### 响应数据结构
```json
{
  "total_power": 400.5,           // 当前总功率(kW)
  "today_total_kwh": 2425.50,     // 今日总用电量(kWh)
  "building_count": 15,           // 建筑数量
  "meter_count": 15,              // 电表数量
  "active_alarm_count": 3,        // 活跃告警数
  "power_ranking": [...],         // 功率排名(前10)
  "recent_alarms": [...],         // 最近告警(前10)
  "energy_trend": [...]           // 能耗趋势(最近7天)
}
```

### 展示内容
1. **总功率** - 所有电表最新功率总和
2. **今日用电量** - 今天累计用电量
3. **统计数据** - 建筑数、电表数、告警数
4. **功率排名** - 当前功率最高的10个电表
5. **最近告警** - 最新的10条告警记录
6. **能耗趋势** - 最近7天的用电趋势图

### 技术实现
- SQL聚合查询
- 实时数据计算
- 多表关联查询
- 数据缓存优化

---

## 幻灯片 38：功能7 - 统计分析看板

### 功能描述
提供多维度的能耗统计分析和同比环比对比

### 核心API
```
GET /api/dashboard/statistics?start_time=...&end_time=...
```

### 查询参数
- start_time - 开始时间
- end_time - 结束时间
- campus_id - 校区ID（可选）
- building_type - 建筑类型（可选）

### 响应数据结构
```json
{
  "total_kwh": 50000.00,          // 总用电量
  "avg_daily_kwh": 1666.67,       // 日均用电量
  "peak_power": 500.00,           // 峰值功率
  "avg_power": 350.00,            // 平均功率
  "by_building_type": [...],      // 按建筑类型统计
  "by_campus": [...],             // 按校区统计
  "trend": [...],                 // 趋势数据(按天)
  "comparison": {                 // 同比环比
    "mom_change": 5.2,            // 环比增长(%)
    "yoy_change": -3.5            // 同比增长(%)
  }
}
```

### 分析维度
1. **时间维度** - 按日/月/年统计
2. **空间维度** - 按校区/建筑统计
3. **类型维度** - 按建筑类型统计
4. **对比维度** - 同比/环比分析

### 业务价值
- 发现用电规律
- 识别异常用电
- 支持节能决策
- 评估节能效果

---

## 幻灯片 39：功能8 - 用户与权限管理

### 用户管理
```
GET    /api/users          # 查询用户列表
GET    /api/users/:id      # 查询单个用户
POST   /api/users          # 添加用户
PUT    /api/users          # 修改用户
DELETE /api/users/:id      # 删除用户
```

### 用户数据示例
```json
{
  "username": "energyadmin",
  "password": "password123",
  "real_name": "能源管理员",
  "department": "能源管理部",
  "role": "energy_admin"
}
```

### 建筑权限管理
```
POST   /api/building-permissions              # 添加权限
GET    /api/building-permissions/by-user      # 查询用户权限
GET    /api/building-permissions/by-building  # 查询建筑授权
PUT    /api/building-permissions              # 修改权限
DELETE /api/building-permissions/:id          # 删除权限
```

### 权限数据示例
```json
{
  "user_id": 2,
  "building_id": "BB-A01",
  "permission_level": "view"  // view或manage
}
```

### 权限控制
- **超级管理员** - 全部权限
- **能源管理员** - 能耗数据管理
- **建筑管理员** - 仅限授权建筑

---

## 幻灯片 40：功能9 - 告警规则管理

### 功能描述
配置灵活的告警规则，自动检测异常用电

### 核心API
```
GET    /api/alarm-rules              # 查询规则列表
POST   /api/alarm-rules              # 添加规则
PUT    /api/alarm-rules              # 修改规则
DELETE /api/alarm-rules/:id          # 删除规则
PATCH  /api/alarm-rules/:id/toggle   # 启用/禁用规则
```

### 规则配置示例
```json
{
  "rule_name": "第一教学楼功率超限告警",
  "target_type": "meter",
  "target_id": "M001",
  "rule_type": "power_over",
  "threshold": 100.0,
  "condition_json": "{\"duration\": 300}",
  "is_enabled": true
}
```

### 4种告警类型
1. **功率超限 (power_over)**
   - 当功率超过阈值时触发
   - 用于防止过载

2. **能耗突增 (energy_spike)**
   - 短时间内能耗异常增长
   - 可能表示设备故障

3. **能耗骤降 (energy_drop)**
   - 能耗异常下降
   - 可能表示设备停运

4. **非工作时段用电 (off_hours)**
   - 非工作时间检测到用电
   - 发现能源浪费

### 规则特性
- 支持针对电表或建筑
- 自定义阈值和条件
- 动态启用/禁用
- 灵活的条件配置（JSON）

---

## 幻灯片 41：功能10 - 告警事件处理

### 功能描述
记录告警事件，支持状态跟踪和批量处理

### 核心API
```
GET   /api/alarm-events              # 查询告警列表
GET   /api/alarm-events?status=new   # 按状态查询
PATCH /api/alarm-events/status       # 更新单个告警状态
PATCH /api/alarm-events/bulk-status  # 批量更新状态
```

### 告警事件示例
```json
{
  "event_id": 1,
  "rule_id": 1,
  "meter_id": "M001",
  "building_id": "BB-A01",
  "trigger_value": 105.5,
  "trigger_time": "2025-12-09T14:30:00Z",
  "alarm_message": "功率超限：当前功率105.5kW，超过阈值100.0kW",
  "status": "new"
}
```

### 告警状态流转
```
new (新建)
  ↓ 管理员查看
acknowledged (已确认)
  ↓ 问题处理
resolved (已解决)
```

### 处理功能
- 查看告警详情
- 确认告警
- 解决告警
- 批量处理
- 状态统计

### 业务价值
- 及时发现异常
- 跟踪处理进度
- 减少人工巡检
- 提高响应速度

---

## 幻灯片 42：API设计规范

### RESTful API设计
- **统一的URL结构** - `/api/资源名`
- **标准HTTP方法** - GET, POST, PUT, DELETE, PATCH
- **资源命名** - 使用复数名词
- **版本控制** - 通过URL或Header

### 统一响应格式
```json
{
  "code": 1,              // 1=成功, 0=失败
  "msg": "操作成功",       // 消息描述
  "data": {...}           // 响应数据
}
```

### 分页响应格式
```json
{
  "code": 1,
  "msg": "success",
  "data": {
    "total": 100,         // 总记录数
    "rows": [...]         // 当前页数据
  }
}
```

### 错误处理
- **400** - 参数错误
- **401** - 未认证
- **403** - 无权限
- **404** - 资源不存在
- **500** - 服务器错误

### API文档
- 完整的接口文档
- 请求/响应示例
- 错误码说明
- 测试用例

---

## 幻灯片 43：功能演示流程

### 演示顺序
1. **用户登录** (2分钟)
   - 展示JWT认证
   - 获取Token

2. **基础数据管理** (3分钟)
   - 查看校区列表
   - 查看建筑列表
   - 查看电表层级

3. **能耗数据** (3分钟)
   - 录入数据
   - 查询数据
   - 统计分析

4. **实时监控** (5分钟)
   - 总功率展示
   - 功率排名
   - 能耗趋势

5. **统计分析** (5分钟)
   - 多维度统计
   - 同比环比
   - 趋势分析

6. **告警系统** (4分钟)
   - 配置规则
   - 查看告警
   - 处理告警

7. **权限管理** (3分钟)
   - 用户管理
   - 权限分配
   - 角色演示

### 演示工具
- Postman / Apifox
- 准备好的Collection
- 测试数据

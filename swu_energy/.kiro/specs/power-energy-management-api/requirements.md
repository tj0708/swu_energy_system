# 需求文档

## 简介

西南大学电力能耗管理系统是一个综合性的能源监控和管理平台，用于监测、分析和优化校园内各建筑的电力消耗。系统提供完整的 RESTful API 服务，支持校区管理、建筑管理、电表管理、能耗数据采集、用户权限控制、告警规则配置和实时数据看板等功能。

## 术语表

- **System**: 西南大学电力能耗管理系统
- **Campus**: 校区，指大学的物理校园区域
- **Building**: 建筑，校区内的具体建筑物
- **Meter**: 电表，用于测量电力消耗的设备
- **Energy Consumption Data**: 能耗数据，电表采集的电力使用记录
- **User**: 用户，系统的操作人员
- **Alarm Rule**: 告警规则，定义触发告警的条件
- **Alarm Event**: 告警事件，规则触发后生成的告警记录
- **Dashboard**: 数据看板，展示实时和统计数据的界面
- **API**: 应用程序编程接口
- **RESTful**: 表述性状态传递架构风格
- **JWT**: JSON Web Token，用于身份认证的令牌
- **CRUD**: 创建、读取、更新、删除操作

## 需求

### 需求 1：校区管理

**用户故事：** 作为系统管理员，我想要管理校区信息，以便组织和分类不同校区的建筑和能耗数据。

#### 验收标准

1. WHEN 系统管理员请求所有校区列表 THEN THE System SHALL 返回包含所有校区 ID 和名称的数据集合
2. WHEN 系统管理员提供分页参数和可选的校区名称过滤条件 THEN THE System SHALL 返回符合条件的分页校区数据
3. WHEN 系统管理员提供有效的校区名称 THEN THE System SHALL 创建新校区并返回成功响应
4. WHEN 系统管理员提供校区 ID THEN THE System SHALL 返回该校区的详细信息
5. WHEN 系统管理员提供校区 ID 和更新的校区信息 THEN THE System SHALL 更新校区数据并返回成功响应
6. WHEN 系统管理员提供校区 ID THEN THE System SHALL 删除该校区并返回成功响应

### 需求 2：建筑管理

**用户故事：** 作为能源管理员，我想要管理建筑信息，以便跟踪每栋建筑的能耗情况和基本属性。

#### 验收标准

1. WHEN 能源管理员请求所有建筑列表 THEN THE System SHALL 返回包含建筑 ID、名称、类型、所属校区、楼层数和总面积的数据集合
2. WHEN 能源管理员提供分页参数和可选的建筑名称、类型或校区 ID 过滤条件 THEN THE System SHALL 返回符合条件的分页建筑数据
3. WHEN 能源管理员提供有效的建筑 ID、名称、类型、校区 ID 以及可选的楼层数和总面积 THEN THE System SHALL 创建新建筑并返回成功响应
4. WHEN 能源管理员提供建筑 ID THEN THE System SHALL 返回该建筑的详细信息
5. WHEN 能源管理员提供建筑 ID 和更新的建筑信息 THEN THE System SHALL 更新建筑数据并返回成功响应
6. WHEN 能源管理员提供建筑 ID THEN THE System SHALL 删除该建筑并返回成功响应
7. THE System SHALL 支持以下建筑类型：教学楼、学生宿舍、实验室、行政楼、图书馆、食堂、体育场馆

### 需求 3：电表管理

**用户故事：** 作为建筑管理员，我想要管理电表设备，以便监控不同区域和层级的电力消耗。

#### 验收标准

1. WHEN 建筑管理员请求所有电表列表 THEN THE System SHALL 返回包含电表 ID、名称、所属建筑、上级电表、安装位置、互感器变比、启用状态和备注的数据集合
2. WHEN 建筑管理员提供分页参数和可选的电表名称、建筑 ID 或启用状态过滤条件 THEN THE System SHALL 返回符合条件的分页电表数据
3. WHEN 建筑管理员提供有效的电表 ID、名称、建筑 ID 以及可选的上级电表 ID、安装位置、互感器变比、启用状态和备注 THEN THE System SHALL 创建新电表并返回成功响应
4. WHEN 建筑管理员提供电表 ID THEN THE System SHALL 返回该电表的详细信息
5. WHEN 建筑管理员提供电表 ID 和更新的电表信息 THEN THE System SHALL 更新电表数据并返回成功响应
6. WHEN 建筑管理员提供电表 ID THEN THE System SHALL 删除该电表并返回成功响应
7. THE System SHALL 支持电表的层级结构，允许电表具有上级电表关系

### 需求 4：能耗数据管理

**用户故事：** 作为数据采集系统，我想要记录和查询能耗数据，以便分析电力使用模式和趋势。

#### 验收标准

1. WHEN 数据采集系统提供电表 ID、读取时间、总有功电量以及可选的正向电量、瞬时功率、电压和电流 THEN THE System SHALL 保存能耗数据并返回成功响应
2. WHEN 数据采集系统提供包含多条能耗数据的数组 THEN THE System SHALL 批量保存所有数据并返回成功和失败的统计信息
3. WHEN 用户提供分页参数和可选的电表 ID、建筑 ID、开始时间或结束时间过滤条件 THEN THE System SHALL 返回符合条件的分页能耗数据
4. WHEN 用户提供统计类型（日、月、年）、开始时间、结束时间以及可选的电表 ID、建筑 ID 或校区 ID THEN THE System SHALL 返回指定时间段内的能耗统计数据，包括总用电量、平均功率、最大功率和最小功率
5. THE System SHALL 记录能耗数据的读取时间，精确到秒

### 需求 5：用户管理

**用户故事：** 作为系统管理员，我想要管理用户账户和角色，以便控制系统访问权限和操作范围。

#### 验收标准

1. WHEN 系统管理员请求所有用户列表 THEN THE System SHALL 返回包含用户 ID、用户名、真实姓名、部门和角色的数据集合
2. WHEN 系统管理员提供分页参数和可选的用户名、真实姓名、角色或部门过滤条件 THEN THE System SHALL 返回符合条件的分页用户数据
3. WHEN 系统管理员提供有效的用户名、密码、真实姓名、角色以及可选的部门 THEN THE System SHALL 创建新用户并返回成功响应
4. WHEN 系统管理员提供用户 ID THEN THE System SHALL 返回该用户的详细信息（不包含密码）
5. WHEN 系统管理员提供用户 ID 和更新的用户信息 THEN THE System SHALL 更新用户数据并返回成功响应
6. WHEN 系统管理员提供用户 ID THEN THE System SHALL 删除该用户并返回成功响应
7. WHEN 用户提供有效的用户名和密码 THEN THE System SHALL 验证凭据并返回包含用户信息和 JWT 令牌的响应
8. THE System SHALL 支持三种用户角色：超级管理员（super_admin）、能源管理员（energy_admin）、建筑管理员（building_admin）
9. WHEN 用户提供的密码不正确 THEN THE System SHALL 拒绝登录并返回错误响应

### 需求 6：建筑权限管理

**用户故事：** 作为系统管理员，我想要为用户分配建筑访问权限，以便控制用户可以查看和管理的建筑范围。

#### 验收标准

1. WHEN 系统管理员提供用户 ID THEN THE System SHALL 返回该用户的所有建筑权限，包括权限 ID、建筑 ID、权限级别、建筑名称和建筑类型
2. WHEN 系统管理员提供建筑 ID THEN THE System SHALL 返回该建筑的所有用户权限，包括权限 ID、用户 ID、权限级别、用户名、真实姓名和角色
3. WHEN 系统管理员提供用户 ID、建筑 ID 和权限级别 THEN THE System SHALL 创建新的建筑权限并返回成功响应
4. WHEN 系统管理员提供权限 ID 和更新的权限级别 THEN THE System SHALL 更新建筑权限并返回成功响应
5. WHEN 系统管理员提供权限 ID THEN THE System SHALL 删除该建筑权限并返回成功响应
6. THE System SHALL 支持两种权限级别：查看（view）和管理（manage）

### 需求 7：告警规则管理

**用户故事：** 作为能源管理员，我想要配置告警规则，以便在能耗异常时及时收到通知。

#### 验收标准

1. WHEN 能源管理员请求所有告警规则列表 THEN THE System SHALL 返回包含规则 ID、名称、目标类型、目标 ID、规则类型、阈值和启用状态的数据集合
2. WHEN 能源管理员提供分页参数和可选的规则名称、目标类型、目标 ID 或启用状态过滤条件 THEN THE System SHALL 返回符合条件的分页告警规则数据
3. WHEN 能源管理员提供有效的规则名称、目标类型、目标 ID、规则类型、阈值以及可选的条件 JSON 和启用状态 THEN THE System SHALL 创建新告警规则并返回成功响应
4. WHEN 能源管理员提供规则 ID THEN THE System SHALL 返回该告警规则的详细信息
5. WHEN 能源管理员提供规则 ID 和更新的规则信息 THEN THE System SHALL 更新告警规则并返回成功响应
6. WHEN 能源管理员提供规则 ID THEN THE System SHALL 删除该告警规则并返回成功响应
7. WHEN 能源管理员提供规则 ID 和启用状态 THEN THE System SHALL 更新规则的启用状态并返回成功响应
8. THE System SHALL 支持两种目标类型：电表（meter）和建筑（building）
9. THE System SHALL 支持四种规则类型：功率超限（power_over）、能耗突增（energy_spike）、能耗骤降（energy_drop）、非工作时段用电（off_hours）

### 需求 8：告警事件管理

**用户故事：** 作为能源管理员，我想要查看和处理告警事件，以便及时响应能耗异常情况。

#### 验收标准

1. WHEN 能源管理员提供分页参数和可选的规则 ID、电表 ID、建筑 ID、状态、开始时间或结束时间过滤条件 THEN THE System SHALL 返回符合条件的分页告警事件数据
2. WHEN 能源管理员提供事件 ID 和新状态 THEN THE System SHALL 更新告警事件状态并返回成功响应
3. WHEN 能源管理员提供事件 ID 数组和新状态 THEN THE System SHALL 批量更新所有事件的状态并返回成功和失败的统计信息
4. WHEN 能源管理员提供事件 ID THEN THE System SHALL 删除该告警事件并返回成功响应
5. THE System SHALL 支持三种告警事件状态：新建（new）、已确认（acknowledged）、已解决（resolved）
6. WHEN 告警规则被触发 THEN THE System SHALL 自动创建告警事件，记录规则 ID、电表 ID、建筑 ID、触发值、触发时间和告警消息

### 需求 9：实时数据看板

**用户故事：** 作为能源管理员，我想要查看实时能耗数据看板，以便快速了解当前的能源使用状况。

#### 验收标准

1. WHEN 能源管理员请求实时数据看板并提供可选的校区 ID 或建筑 ID THEN THE System SHALL 返回总功率、今日总用电量、建筑总数、电表总数、活跃告警数量、功率排名前列的建筑、最近告警事件和能耗趋势数据
2. THE System SHALL 计算并返回当前时刻的总功率（千瓦）
3. THE System SHALL 计算并返回当日累计用电量（千瓦时）
4. THE System SHALL 返回功率最高的前 N 栋建筑及其当前功率
5. THE System SHALL 返回最近的告警事件列表
6. THE System SHALL 返回当日的能耗趋势数据，按时间点展示功率变化

### 需求 10：能耗统计分析

**用户故事：** 作为能源管理员，我想要查看能耗统计分析数据，以便评估能源使用效率和制定节能策略。

#### 验收标准

1. WHEN 能源管理员提供时间范围（日、周、月、年或自定义）以及可选的校区 ID 或建筑类型 THEN THE System SHALL 返回该时间段的能耗统计分析数据
2. THE System SHALL 计算并返回总用电量、日均用电量、峰值功率和平均功率
3. THE System SHALL 按建筑类型统计用电量，并计算每种类型的用电量和占比
4. THE System SHALL 按校区统计用电量，并计算每个校区的用电量和占比
5. THE System SHALL 返回能耗趋势数据，按日期展示用电量变化
6. THE System SHALL 计算并返回同比和环比数据，用于对比分析

### 需求 11：API 通用功能

**用户故事：** 作为 API 使用者，我想要系统提供统一的接口规范和错误处理，以便更容易地集成和使用 API。

#### 验收标准

1. THE System SHALL 对所有 API 响应使用统一的 JSON 格式，包含 code（响应码）、msg（提示信息）和 data（返回数据）字段
2. WHEN API 调用成功 THEN THE System SHALL 返回响应码 1
3. WHEN API 调用失败 THEN THE System SHALL 返回响应码 0 和相应的错误信息
4. THE System SHALL 对除登录接口外的所有接口进行身份认证，要求请求头包含有效的 JWT 令牌
5. WHEN 请求缺少或包含无效的认证令牌 THEN THE System SHALL 返回 401 未授权错误
6. THE System SHALL 验证所有必填参数的存在性和格式正确性
7. WHEN 请求参数验证失败 THEN THE System SHALL 返回 400 错误和具体的验证错误信息
8. THE System SHALL 使用 ISO 8601 格式处理所有时间参数（YYYY-MM-DD HH:mm:ss）
9. THE System SHALL 对所有分页查询使用统一的分页参数：page（页码，从 1 开始）和 pageSize（每页记录数，默认 10）
10. THE System SHALL 在分页响应中返回 total（总记录数）和 rows（数据列表）字段

### 需求 12：数据验证和完整性

**用户故事：** 作为系统架构师，我想要确保数据的有效性和完整性，以便维护系统的稳定性和数据质量。

#### 验收标准

1. WHEN 创建或更新校区时 THEN THE System SHALL 验证校区名称的唯一性
2. WHEN 创建或更新建筑时 THEN THE System SHALL 验证建筑 ID 的唯一性和所属校区的存在性
3. WHEN 创建或更新电表时 THEN THE System SHALL 验证电表 ID 的唯一性、所属建筑的存在性以及上级电表的存在性（如果提供）
4. WHEN 创建能耗数据时 THEN THE System SHALL 验证电表 ID 的存在性和读取时间的有效性
5. WHEN 创建或更新用户时 THEN THE System SHALL 验证用户名的唯一性和角色的有效性
6. WHEN 创建建筑权限时 THEN THE System SHALL 验证用户 ID 和建筑 ID 的存在性，以及同一用户对同一建筑的权限唯一性
7. WHEN 创建告警规则时 THEN THE System SHALL 验证目标 ID（电表或建筑）的存在性和阈值的有效性
8. THE System SHALL 在删除校区前检查是否存在关联的建筑
9. THE System SHALL 在删除建筑前检查是否存在关联的电表
10. THE System SHALL 在删除电表前检查是否存在关联的能耗数据或告警规则

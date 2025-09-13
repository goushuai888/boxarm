# BoxArm 后端 API 服务器

## 快速启动

### 1. 环境要求
- Node.js 18.0+
- MySQL 8.0+
- pnpm 包管理器

### 2. 安装依赖
```bash
pnpm install
```

### 3. 数据库设置

#### 方式一：使用 Docker（推荐）
```bash
# 启动 MySQL
docker run -d --name boxarm-mysql -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=root123 \
  -e MYSQL_DATABASE=boxarm \
  -e MYSQL_CHARACTER_SET_SERVER=utf8mb4 \
  -e MYSQL_COLLATION_SERVER=utf8mb4_unicode_ci \
  mysql:8.0 --default-authentication-plugin=mysql_native_password
```

#### 方式二：本地安装
确保 MySQL 已安装并运行，然后配置 `.env` 文件。

### 4. 数据库迁移
```bash
# 生成 Prisma 客户端
npx prisma generate

# 运行数据库迁移
npx prisma db push

# 填充测试数据
pnpm seed
```

### 5. 启动开发服务器
```bash
pnpm dev
```

服务器将在 http://localhost:3000 启动

### 6. 测试
```bash
# 运行所有测试
pnpm test

# 运行测试并监听文件变化
pnpm test:watch

# 查看测试覆盖率
pnpm test:coverage
```

## 🎉 架构说明

**已移除Redis依赖，采用纯MySQL架构：**

- ✅ **更简单的部署**: 无需维护Redis服务
- ✅ **减少依赖**: 降低系统复杂度和故障点
- ✅ **成本优化**: 减少内存使用和服务器资源
- ✅ **MySQL性能**: 现代MySQL性能足以满足大多数场景

## API 端点

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息
- `POST /api/auth/change-password` - 修改密码

### 设备管理接口
- `POST /api/devices` - 创建设备
- `GET /api/devices` - 获取设备列表
- `GET /api/devices/statistics` - 获取设备统计
- `GET /api/devices/online` - 获取在线设备
- `GET /api/devices/offline` - 获取离线设备
- `PUT /api/devices/:id` - 更新设备
- `DELETE /api/devices/:id` - 删除设备

### 系统监控接口
- `POST /api/system/logs` - 创建日志
- `GET /api/system/logs` - 获取日志列表
- `GET /api/system/logs/statistics` - 获取日志统计
- `GET /api/system/health` - 获取系统健康状态

## 默认账户

- 管理员账户：`admin` / `admin123`
- 测试账户：`user` / `user123`

## 环境变量

复制 `.env.example` 到 `.env` 并根据需要修改配置：

```bash
cp .env.example .env
```

## 开发工具

### Prisma Studio
```bash
pnpm studio
```

### 代码检查
```bash
pnpm lint
pnpm lint:fix
```

### 类型检查
```bash
pnpm type-check
```

### 构建生产版本
```bash
pnpm build
```

## Docker 部署

```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f
```

## 项目结构

```
backend/
├── src/
│   ├── config/          # 配置文件
│   ├── controllers/     # 控制器
│   ├── middleware/      # 中间件
│   ├── routes/          # 路由定义
│   ├── services/        # 业务逻辑层
│   ├── types/           # TypeScript 类型定义
│   ├── utils/           # 工具函数
│   └── app.ts           # 应用入口
├── prisma/              # 数据库模式和迁移
├── tests/               # 测试文件
├── scripts/             # 脚本文件
└── logs/                # 日志文件
```

## 故障排除

### 数据库连接失败
1. 检查 MySQL 是否启动
2. 验证 `.env` 文件中的数据库配置
3. 确保 MySQL 用户有正确权限

### 端口被占用
1. 检查 3000 端口是否被占用
2. 修改 `.env` 文件中的 PORT 值

### Redis 连接失败
1. 检查 Redis 是否启动
2. 验证 Redis 连接配置
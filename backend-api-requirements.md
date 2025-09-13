# BoxArm 设备管理系统 - 后端API需求文档

## 项目概述

BoxArm是一个设备监控管理系统，用于管理和监控各类设备的运行状态、资源使用情况和性能指标。系统提供设备管理、实时监控、用户认证等功能。

## 技术栈

### 核心框架
- **运行时**: Node.js 18+
- **Web框架**: Fastify 4.x
- **类型检查**: TypeScript 5.x

### 数据库相关
- **数据库**: MySQL 8.0+
- **ORM**: Prisma 或 Knex.js
- **连接池**: fastify-mysql 或 mysql2

### 认证和安全
- **JWT**: fastify-jwt
- **密码加密**: bcrypt
- **API限流**: fastify-rate-limit
- **CORS**: fastify-cors

### 缓存和会话
- **缓存**: Redis
- **连接**: fastify-redis

### 文档和工具
- **API文档**: fastify-swagger
- **数据验证**: fastify-zod 或 Joi
- **日志**: pino (Fastify内置)
- **环境配置**: dotenv

### 测试
- **单元测试**: Jest 或 Tap
- **集成测试**: supertest
- **性能测试**: autocannon 或 k6

## 数据库设计 (MySQL)

### 1. 用户表 (users)

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' COMMENT 'admin, user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 2. 设备表 (devices)

```sql
CREATE TABLE devices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id VARCHAR(100) UNIQUE NOT NULL COMMENT '设备唯一标识',
    device_name VARCHAR(100) NOT NULL,
    type VARCHAR(50) COMMENT '设备类型 (服务器/PC/其他)',
    status ENUM('online', 'offline') DEFAULT 'offline' COMMENT '设备状态',
    ip_address VARCHAR(45) COMMENT 'IP地址 (支持IPv6)',
    mac_address VARCHAR(17) COMMENT 'MAC地址',
    location VARCHAR(100) COMMENT '设备位置',
    order_number INT COMMENT '设备编号 (用于排序)',
    system_info JSON COMMENT '系统信息 (JSON格式)',
    remarks TEXT COMMENT '备注信息',
    uptime INT COMMENT '运行时间(秒)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_heartbeat TIMESTAMP NULL COMMENT '最后心跳时间',
    INDEX idx_device_id (device_id),
    INDEX idx_status (status),
    INDEX idx_order_number (order_number),
    INDEX idx_last_heartbeat (last_heartbeat)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 3. 设备监控数据表 (device_metrics)

```sql
CREATE TABLE device_metrics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id INT NOT NULL,
    cpu_usage DECIMAL(5,2) COMMENT 'CPU使用率',
    memory_usage DECIMAL(5,2) COMMENT '内存使用率',
    disk_usage DECIMAL(5,2) COMMENT '磁盘使用率',
    temperature DECIMAL(5,2) COMMENT '温度',
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
    INDEX idx_device_metrics_device_id (device_id),
    INDEX idx_device_metrics_recorded_at (recorded_at),
    INDEX idx_device_metrics_device_time (device_id, recorded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 数据库管理规则

#### 连接配置
```typescript
// config/database.ts
export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  database: process.env.DB_NAME || 'boxarm',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root123',
  charset: 'utf8mb4',
  timezone: '+08:00',
  connectionLimit: 10,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true,
  pool: {
    min: 2,
    max: 10,
    acquireTimeoutMillis: 30000,
    createTimeoutMillis: 30000,
    destroyTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    reapIntervalMillis: 1000,
    createRetryIntervalMillis: 200
  }
}
```

#### Docker 数据库管理
```bash
# Docker 数据库容器管理
docker run -d \
  --name boxarm-mysql \
  -e MYSQL_ROOT_PASSWORD=root123 \
  -e MYSQL_DATABASE=boxarm \
  -e MYSQL_USER=boxarm_user \
  -e MYSQL_PASSWORD=boxarm_password \
  -p 3306:3306 \
  -v mysql_data:/var/lib/mysql \
  mysql:8.0 \
  --character-set-server=utf8mb4 \
  --collation-server=utf8mb4_unicode_ci \
  --default-time-zone='+08:00'

# 数据库备份
docker exec boxarm-mysql mysqldump -u root -proot123 boxarm > backup_$(date +%Y%m%d_%H%M%S).sql

# 数据库恢复
docker exec -i boxarm-mysql mysql -u root -proot123 boxarm < backup_20240112_140500.sql

# 进入数据库容器
docker exec -it boxarm-mysql mysql -u root -proot123

# 查看数据库状态
docker stats boxarm-mysql
docker logs boxarm-mysql

# 重启数据库
docker restart boxarm-mysql

# 停止数据库
docker stop boxarm-mysql

# 删除数据库容器
docker rm -f boxarm-mysql
```

## API接口设计

### 通用响应格式

```json
{
    "success": true,
    "message": "操作成功",
    "data": {},
    "error": null
}
```

### 错误响应格式

```json
{
    "success": false,
    "message": "错误信息",
    "data": null,
    "error": {
        "code": "ERROR_CODE",
        "details": "详细错误信息"
    }
}
```

### 分页响应格式

```json
{
    "success": true,
    "message": "获取成功",
    "data": [],
    "pagination": {
        "total": 100,
        "page": 1,
        "limit": 20,
        "pages": 5
    }
}
```

---

## 1. 用户认证模块

### 1.1 用户登录

**POST** `/api/auth/login`

**请求体:**
```json
{
    "username": "admin",
    "password": "password123"
}
```

**响应:**
```json
{
    "success": true,
    "message": "登录成功",
    "data": {
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "user": {
            "id": 1,
            "username": "admin",
            "email": "admin@example.com",
            "role": "admin"
        }
    }
}
```

### 1.2 用户注册

**POST** `/api/auth/register`

**请求体:**
```json
{
    "username": "newuser",
    "email": "user@example.com",
    "password": "password123",
    "role": "user"
}
```

### 1.3 获取当前用户信息

**GET** `/api/auth/me`

**请求头:**
```
Authorization: Bearer <token>
```

**响应:**
```json
{
    "success": true,
    "message": "获取成功",
    "data": {
        "id": 1,
        "username": "admin",
        "email": "admin@example.com",
        "role": "admin",
        "created_at": "2023-01-01T00:00:00Z"
    }
}
```

### 1.4 用户登出

**POST** `/api/auth/logout`

**请求头:**
```
Authorization: Bearer <token>
```

---

## 2. 设备管理模块

### 2.1 获取设备列表

**GET** `/api/devices`

**查询参数:**
- `page` (可选): 页码，默认1
- `limit` (可选): 每页数量，默认20
- `status` (可选): 设备状态筛选 ('online', 'offline')
- `search` (可选): 搜索关键词 (搜索设备名称、IP、编号、备注)

**响应:**
```json
{
    "success": true,
    "message": "获取设备列表成功",
    "data": [
        {
            "id": 1,
            "device_id": "srv-001",
            "device_name": "主服务器",
            "type": "服务器",
            "status": "online",
            "ip_address": "192.168.1.100",
            "mac_address": "00:11:22:33:44:55",
            "location": "机房A",
            "order_number": 1,
            "system_info": "{\"os\":\"Linux\",\"kernel\":\"5.4.0\"}",
            "remarks": "主要业务服务器",
            "uptime": 86400,
            "created_at": "2023-01-01T00:00:00Z",
            "updated_at": "2023-01-01T00:00:00Z",
            "last_heartbeat": "2024-01-12T14:05:00Z",
            "cpu_usage": 23.5,
            "memory_usage": 45.2,
            "disk_usage": 78.9,
            "temperature": 38.5
        }
    ],
    "pagination": {
        "total": 25,
        "page": 1,
        "limit": 20,
        "pages": 2
    }
}
```

### 2.2 获取设备详情

**GET** `/api/devices/{id}`

**响应:**
```json
{
    "success": true,
    "message": "获取设备详情成功",
    "data": {
        "id": 1,
        "device_id": "srv-001",
        "device_name": "主服务器",
        "type": "服务器",
        "status": "online",
        "ip_address": "192.168.1.100",
        "mac_address": "00:11:22:33:44:55",
        "location": "机房A",
        "order_number": 1,
        "system_info": "{\"os\":\"Linux\",\"kernel\":\"5.4.0\"}",
        "remarks": "主要业务服务器",
        "uptime": 86400,
        "created_at": "2023-01-01T00:00:00Z",
        "updated_at": "2023-01-01T00:00:00Z",
        "last_heartbeat": "2024-01-12T14:05:00Z",
        "metrics": {
            "cpu_usage": 23.5,
            "memory_usage": 45.2,
            "disk_usage": 78.9,
            "temperature": 38.5,
            "recorded_at": "2024-01-12T14:05:00Z"
        }
    }
}
```

### 2.3 创建设备

**POST** `/api/devices`

**请求体:**
```json
{
    "device_id": "srv-002",
    "device_name": "新服务器",
    "type": "服务器",
    "ip_address": "192.168.1.101",
    "mac_address": "00:11:22:33:44:56",
    "location": "机房B",
    "order_number": 2,
    "system_info": "{\"os\":\"Linux\",\"kernel\":\"5.4.0\"}",
    "remarks": "新添加的服务器"
}
```

### 2.4 更新设备

**PUT** `/api/devices/{id}`

**请求体:**
```json
{
    "device_name": "更新后的服务器名称",
    "order_number": 3,
    "remarks": "更新后的备注信息",
    "location": "机房C"
}
```

### 2.5 删除设备

**DELETE** `/api/devices/{id}`

**响应:**
```json
{
    "success": true,
    "message": "设备删除成功"
}
```

---

## 3. 设备监控模块

### 3.1 更新设备状态

**POST** `/api/devices/{id}/heartbeat`

**请求体:**
```json
{
    "cpu_usage": 25.3,
    "memory_usage": 47.8,
    "disk_usage": 76.5,
    "temperature": 39.2,
    "uptime": 90000,
    "system_info": "{\"os\":\"Linux\",\"kernel\":\"5.4.0\",\"memory\":\"16GB\",\"cpu\":\"8核\"}"
}
```

**说明:** 此接口由设备端调用，用于上报心跳和监控数据

### 3.2 获取设备统计信息

**GET** `/api/devices/stats`

**响应:**
```json
{
    "success": true,
    "message": "获取统计信息成功",
    "data": {
        "total": 25,
        "online": 18,
        "offline": 7,
        "onlineRate": 72.0
    }
}
```

### 3.3 获取设备历史监控数据

**GET** `/api/devices/{id}/metrics`

**查询参数:**
- `start_time` (可选): 开始时间 (ISO 8601格式)
- `end_time` (可选): 结束时间 (ISO 8601格式)
- `interval` (可选): 时间间隔 ('1h', '6h', '1d', '7d')，默认'1h'

**响应:**
```json
{
    "success": true,
    "message": "获取历史数据成功",
    "data": [
        {
            "timestamp": "2024-01-12T14:00:00Z",
            "cpu_usage": 23.5,
            "memory_usage": 45.2,
            "disk_usage": 78.9,
            "temperature": 38.5
        }
    ]
}
```

---

## 4. 系统管理模块

### 4.1 获取系统健康状态

**GET** `/api/system/health`

**响应:**
```json
{
    "success": true,
    "message": "系统正常",
    "data": {
        "status": "healthy",
        "timestamp": "2024-01-12T14:05:00Z",
        "uptime": 86400,
        "version": "1.0.0"
    }
}
```

---

## 错误代码定义

| 错误代码 | 说明 | HTTP状态码 |
|---------|------|-----------|
| AUTH_REQUIRED | 需要身份验证 | 401 |
| AUTH_INVALID | 无效的认证信息 | 401 |
| FORBIDDEN | 权限不足 | 403 |
| NOT_FOUND | 资源不存在 | 404 |
| VALIDATION_ERROR | 数据验证失败 | 400 |
| DUPLICATE_ENTRY | 重复数据 | 409 |
| INTERNAL_ERROR | 内部服务器错误 | 500 |

## Fastify 实现建议

### 1. 项目结构

```
src/
├── config/
│   ├── database.ts
│   └── redis.ts
├── plugins/
│   ├── auth.ts          # JWT认证插件
│   ├── cors.ts          # CORS配置
│   ├── rateLimit.ts     # 限流插件
│   └── swagger.ts       # API文档插件
├── routes/
│   ├── auth.ts          # 认证路由
│   ├── devices.ts       # 设备管理路由
│   └── system.ts        # 系统管理路由
├── services/
│   ├── authService.ts   # 认证服务
│   ├── deviceService.ts # 设备服务
│   └── cacheService.ts  # 缓存服务
├── schemas/
│   ├── auth.ts          # 认证相关验证模式
│   └── device.ts        # 设备相关验证模式
├── utils/
│   ├── errorHandler.ts  # 错误处理
│   └── logger.ts        # 日志工具
└── app.ts               # 主应用文件
```

### 2. Fastify 最佳实践

#### 路由装饰器模式
```typescript
import { FastifyInstance, RouteShorthandOptions } from 'fastify'

const deviceRoutes = async (fastify: FastifyInstance) => {
  // 获取设备列表
  fastify.get('/devices', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'number', minimum: 1, default: 1 },
          limit: { type: 'number', minimum: 1, maximum: 100, default: 20 },
          status: { type: 'string', enum: ['online', 'offline'] },
          search: { type: 'string', minLength: 1, maxLength: 100 }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'array' },
            pagination: {
              type: 'object',
              properties: {
                total: { type: 'number' },
                page: { type: 'number' },
                limit: { type: 'number' },
                pages: { type: 'number' }
              }
            }
          }
        }
      }
    },
    preHandler: [fastify.authenticate]
  }, async (request, reply) => {
    const { page, limit, status, search } = request.query
    return deviceService.getDevices({ page, limit, status, search })
  })
}
```

#### 插件化架构
```typescript
// auth.ts 认证插件
import fp from 'fastify-plugin'
import jwt from '@fastify/jwt'

export default fp(async (fastify) => {
  fastify.register(jwt, {
    secret: process.env.JWT_SECRET || 'your-secret-key'
  })

  fastify.decorate('authenticate', async (request, reply) => {
    try {
      await request.jwtVerify()
    } catch (err) {
      reply.code(401).send({
        success: false,
        message: '无效的认证信息',
        error: { code: 'AUTH_INVALID' }
      })
    }
  })

  fastify.decorate('verifyAdmin', async (request, reply) => {
    const { role } = request.user
    if (role !== 'admin') {
      reply.code(403).send({
        success: false,
        message: '权限不足',
        error: { code: 'FORBIDDEN' }
      })
    }
  })
})
```

### 3. 数据验证 (Zod)

```typescript
// schemas/device.ts
import { z } from 'zod'

export const createDeviceSchema = z.object({
  body: z.object({
    device_id: z.string().min(1).max(100),
    device_name: z.string().min(1).max(100),
    type: z.string().optional(),
    ip_address: z.string().ip().optional(),
    mac_address: z.string().regex(/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/).optional(),
    location: z.string().max(100).optional(),
    order_number: z.number().int().positive().optional(),
    system_info: z.string().optional(),
    remarks: z.string().max(500).optional()
  })
})

export const heartbeatSchema = z.object({
  params: z.object({
    id: z.string().transform(Number)
  }),
  body: z.object({
    cpu_usage: z.number().min(0).max(100).optional(),
    memory_usage: z.number().min(0).max(100).optional(),
    disk_usage: z.number().min(0).max(100).optional(),
    temperature: z.number().min(-50).max(150).optional(),
    uptime: z.number().int().positive().optional(),
    system_info: z.string().optional()
  })
})
```

### 4. 性能优化策略

#### 数据库连接池配置
```typescript
// config/database.ts
export const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  pool: {
    min: 2,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000
  }
}
```

#### Redis缓存策略
```typescript
// services/cacheService.ts
import { createClient } from 'redis'

class CacheService {
  private client: any

  constructor() {
    this.client = createClient({
      url: process.env.REDIS_URL
    })
  }

  async getDeviceStats(key: string) {
    const cached = await this.client.get(key)
    if (cached) {
      return JSON.parse(cached)
    }
    
    const stats = await deviceService.getStats()
    await this.client.setex(key, 300, JSON.stringify(stats)) // 5分钟缓存
    return stats
  }
}
```

### 5. 错误处理

```typescript
// utils/errorHandler.ts
export const errorHandler = (error: any, request: any, reply: any) => {
  fastify.log.error(error)

  if (error.validation) {
    return reply.code(400).send({
      success: false,
      message: '数据验证失败',
      error: {
        code: 'VALIDATION_ERROR',
        details: error.message
      }
    })
  }

  if (error.code === '23505') { // PostgreSQL唯一约束违反
    return reply.code(409).send({
      success: false,
      message: '数据已存在',
      error: { code: 'DUPLICATE_ENTRY' }
    })
  }

  reply.code(500).send({
    success: false,
    message: '服务器内部错误',
    error: { code: 'INTERNAL_ERROR' }
  })
}
```

### 6. 日志配置

```typescript
// utils/logger.ts
import pino from 'pino'
import pretty from 'pino-pretty'

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => {
      return { level: label }
    }
  }
}, pretty({
  colorize: true,
  translateTime: 'yyyy-mm-dd HH:MM:ss',
  ignore: 'pid,hostname'
}))

export default logger
```

### 7. Swagger/OpenAPI 文档

```typescript
// plugins/swagger.ts
export default fp(async (fastify) => {
  fastify.register(import('@fastify/swagger'), {
    swagger: {
      info: {
        title: 'BoxArm API',
        description: '设备管理系统 API 文档',
        version: '1.0.0'
      },
      host: 'localhost:3000',
      schemes: ['http', 'https'],
      consumes: ['application/json'],
      produces: ['application/json']
    }
  })

  fastify.register(import('@fastify/swagger-ui'), {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'full',
      deepLinking: false
    }
  })
})
```

## 依赖配置

### package.json 核心依赖

```json
{
  "name": "boxarm-backend",
  "version": "1.0.0",
  "scripts": {
    "dev": "tsx watch src/app.ts",
    "build": "tsc",
    "start": "node dist/app.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src/**/*.ts",
    "migrate": "prisma migrate dev",
    "studio": "prisma studio"
  },
  "dependencies": {
    "fastify": "^4.24.0",
    "@fastify/cors": "^8.4.0",
    "@fastify/jwt": "^7.2.0",
    "@fastify/rate-limit": "^9.1.0",
    "@fastify/redis": "^6.1.1",
    "@fastify/swagger": "^8.12.0",
    "@fastify/swagger-ui": "^1.10.1",
    "@fastify/postgres": "^5.2.0",
    "redis": "^4.6.8",
    "bcrypt": "^5.1.1",
    "zod": "^3.22.4",
    "dotenv": "^16.3.1",
    "pino": "^8.16.0",
    "pino-pretty": "^10.2.3"
  },
  "devDependencies": {
    "@types/node": "^20.8.0",
    "@types/bcrypt": "^5.0.2",
    "@types/jest": "^29.5.5",
    "@typescript-eslint/eslint-plugin": "^6.7.5",
    "@typescript-eslint/parser": "^6.7.5",
    "eslint": "^8.51.0",
    "jest": "^29.7.0",
    "supertest": "^6.3.3",
    "tsx": "^3.14.0",
    "typescript": "^5.2.2",
    "prisma": "^5.4.2",
    "@prisma/client": "^5.4.2"
  }
}
```

### 环境变量配置 (.env.example)

```bash
# 服务器配置
PORT=3000
NODE_ENV=development
LOG_LEVEL=info

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=boxarm
DB_USER=root
DB_PASSWORD=root123
DB_CHARSET=utf8mb4
DB_TIMEZONE=+08:00

# Redis配置
REDIS_URL=redis://localhost:6379

# JWT配置
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# 限流配置
RATE_LIMIT_MAX=100
RATE_LIMIT_TIME_WINDOW=60000

# CORS配置
CORS_ORIGIN=http://localhost:5173
```

## 部署要求

### 生产环境要求
- **Node.js**: 18.0+
- **MySQL**: 8.0+
- **Redis**: 7.0+
- **PM2**: 进程管理器

### Docker 部署

#### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist
COPY prisma ./prisma

RUN npx prisma generate

EXPOSE 3000

CMD ["npm", "start"]
```

#### docker-compose.yml
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=db
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
    restart: unless-stopped

  db:
    image: mysql:8.0
    environment:
      - MYSQL_DATABASE=boxarm
      - MYSQL_ROOT_PASSWORD=root123
      - MYSQL_CHARACTER_SET_SERVER=utf8mb4
      - MYSQL_COLLATION_SERVER=utf8mb4_unicode_ci
    volumes:
      - mysql_data:/var/lib/mysql
      - ./scripts/init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "3306:3306"
    command: --default-authentication-plugin=mysql_native_password

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  mysql_data:
  redis_data:
```

## 测试策略

### 1. 单元测试 (Jest)

```typescript
// tests/deviceService.test.ts
import { deviceService } from '../src/services/deviceService'
import { mockDeviceData } from './__mocks__/deviceData'

describe('DeviceService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('getDevices', () => {
    it('应该返回设备列表和分页信息', async () => {
      const result = await deviceService.getDevices({ page: 1, limit: 10 })
      
      expect(result.success).toBe(true)
      expect(result.data).toBeInstanceOf(Array)
      expect(result.pagination).toBeDefined()
    })
  })

  describe('createDevice', () => {
    it('应该成功创建新设备', async () => {
      const deviceData = mockDeviceData.valid()
      const result = await deviceService.createDevice(deviceData)
      
      expect(result.success).toBe(true)
      expect(result.data).toMatchObject({
        device_id: deviceData.device_id,
        device_name: deviceData.device_name
      })
    })
  })
})
```

### 2. 集成测试 (supertest)

```typescript
// tests/routes/deviceRoutes.test.ts
import app from '../src/app'
import request from 'supertest'

describe('Device Routes', () => {
  let authToken: string

  beforeAll(async () => {
    // 获取认证token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'password123' })
    
    authToken = loginResponse.body.data.token
  })

  describe('GET /api/devices', () => {
    it('应该返回设备列表', async () => {
      const response = await request(app)
        .get('/api/devices')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
      
      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)
    })
  })

  describe('POST /api/devices', () => {
    it('应该创建新设备', async () => {
      const newDevice = {
        device_id: 'test-001',
        device_name: '测试设备',
        ip_address: '192.168.1.100'
      }

      const response = await request(app)
        .post('/api/devices')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newDevice)
        .expect(201)
      
      expect(response.body.success).toBe(true)
      expect(response.body.data.device_id).toBe(newDevice.device_id)
    })
  })
})
```

### 3. 性能测试 (autocannon)

```bash
# 安装autocannon
npm install -g autocannon

# 测试API性能
autocannon -c 10 -d 30 -p 10 http://localhost:3000/api/devices

# 测试认证接口性能
autocannon -c 50 -d 60 -H "Authorization: Bearer your-token" http://localhost:3000/api/devices/stats
```

### 4. 负载测试 (k6)

```javascript
// tests/load/device-api.js
import http from 'k6/http'
import { check } from 'k6'

export let options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 50 },
    { duration: '20s', target: 0 },
  ],
}

export default function () {
  const params = {
    headers: {
      'Authorization': 'Bearer ' + __ENV.TOKEN,
    },
  }

  let responses = http.batch([
    ['GET', 'http://localhost:3000/api/devices', null, params],
    ['GET', 'http://localhost:3000/api/devices/stats', null, params],
  ])

  check(responses[0], {
    'device list status was 200': (r) => r.status == 200,
    'device list has devices': (r) => JSON.parse(r.body).data.length > 0,
  })
}
```

## 监控和运维

### 1. 应用监控

```typescript
// plugins/monitoring.ts
export default fp(async (fastify) => {
  // 健康检查端点
  fastify.get('/health', async () => {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: '1.0.0'
    }
  })

  // 指标收集
  fastify.addHook('onRequest', (request, reply, done) => {
    const start = Date.now()
    
    reply.on('send', () => {
      const duration = Date.now() - start
      fastify.log.info({
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        duration: duration
      })
    })
    
    done()
  })
})
```

### 2. PM2 配置

```json
{
  "apps": [
    {
      "name": "boxarm-backend",
      "script": "dist/app.js",
      "instances": "max",
      "exec_mode": "cluster",
      "env": {
        "NODE_ENV": "production",
        "PORT": 3000
      },
      "log_file": "logs/combined.log",
      "out_file": "logs/out.log",
      "error_file": "logs/error.log",
      "log_date_format": "YYYY-MM-DD HH:mm:ss Z",
      "max_memory_restart": "1G",
      "node_args": "--max-old-space-size=1024"
    }
  ]
}
```

## 部署指南

### 开发环境部署

1. **启动开发数据库**:
```bash
# 启动 MySQL 容器
docker run -d --name boxarm-mysql -p 3306:3306 \
  -e MYSQL_ROOT_PASSWORD=root123 \
  -e MYSQL_DATABASE=boxarm \
  -e MYSQL_CHARACTER_SET_SERVER=utf8mb4 \
  -e MYSQL_COLLATION_SERVER=utf8mb4_unicode_ci \
  mysql:8.0 --default-authentication-plugin=mysql_native_password

# 启动 Redis 容器
docker run -d --name boxarm-redis -p 6379:6379 redis:7-alpine
```

2. **安装依赖**:
```bash
npm install
```

3. **运行开发服务器**:
```bash
npm run dev
```

### 生产环境部署

1. **使用 Docker Compose**:
```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f app
```

2. **使用 PM2 部署**:
```bash
# 安装 PM2
npm install -g pm2

# 构建项目
npm run build

# 启动应用
pm2 start ecosystem.config.json

# 保存 PM2 配置
pm2 save
pm2 startup
```

### 数据库维护

**备份脚本**:
```bash
#!/bin/bash
# backup.sh
BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# 备份数据库
docker exec boxarm-mysql mysqldump -u root -proot123 boxarm > $BACKUP_DIR/boxarm_$DATE.sql

# 压缩备份
gzip $BACKUP_DIR/boxarm_$DATE.sql

# 删除 7 天前的备份
find $BACKUP_DIR -name "*.gz" -mtime +7 -delete
```

**恢复脚本**:
```bash
#!/bin/bash
# restore.sh
BACKUP_FILE=$1

if [ -z "$BACKUP_FILE" ]; then
  echo "Usage: ./restore.sh <backup_file>"
  exit 1
fi

# 恢复数据库
docker exec -i boxarm-mysql mysql -u root -proot123 boxarm < $BACKUP_FILE
```

### 监控和日志

1. **应用监控**:
```bash
# PM2 监控
pm2 monit

# 查看应用状态
pm2 status

# 重启应用
pm2 restart boxarm-backend
```

2. **数据库监控**:
```bash
# 查看数据库状态
docker exec boxarm-mysql mysqladmin -u root -proot123 status

# 查看慢查询日志
docker exec boxarm-mysql mysql -u root -proot123 -e "SHOW VARIABLES LIKE 'slow_query_log';"
```

3. **系统监控**:
```bash
# 查看系统资源使用
docker stats

# 查看容器日志
docker logs boxarm-mysql
docker logs boxarm-redis
```

---

*文档版本: 1.2*  
*创建时间: 2024-01-12*  
*最后更新: 2024-01-12*  
*数据库: MySQL 8.0*  
*技术栈: Node.js + Fastify + TypeScript*
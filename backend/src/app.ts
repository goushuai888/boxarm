import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import bcrypt from 'bcryptjs';
import { config } from './config';
import { logger } from './config/logger';
import { testConnection } from './config/database';
import { authRoutes } from './routes/auth';
import { deviceRoutes } from './routes/device';
import { systemMonitorRoutes } from './routes/systemMonitor';
import swaggerPlugin from './plugins/swagger';

// 创建 Fastify 实例
const fastify = Fastify({
  logger: true,
});

// 添加 bcrypt 到 Fastify 实例
fastify.decorate('bcrypt', bcrypt);

// 注册插件
async function registerPlugins() {
  // CORS
  await fastify.register(cors, {
    origin: config.cors.origin,
    credentials: config.cors.credentials,
  });

  // 安全头
  await fastify.register(helmet, {
    global: true,
  });

  // 限流
  await fastify.register(rateLimit, {
    global: true,
    max: config.rateLimit.max,
    timeWindow: config.rateLimit.timeWindow,
    errorResponseBuilder: (request, context) => ({
      success: false,
      message: 'Too many requests',
      error: `Rate limit exceeded, try again later.`,
      statusCode: 429,
      retryAfter: context.after,
    }),
  });

  // JWT
  await fastify.register(jwt, {
    secret: config.jwt.secret,
    sign: {
      expiresIn: config.jwt.expiresIn,
    },
  });

  // 文件上传
  await fastify.register(multipart, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
    },
  });

  // Swagger API 文档
  await fastify.register(swaggerPlugin);
}

// 注册路由
async function registerRoutes() {
  // 健康检查
  fastify.get('/health', {
    schema: {
      tags: ['Health'],
      summary: '健康检查',
      description: '检查服务器运行状态',
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            timestamp: { type: 'string' },
            version: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
    return {
      success: true,
      message: 'OK',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    };
  });

  // API 路由
  await fastify.register(authRoutes, { prefix: '/api/auth' });
  await fastify.register(deviceRoutes, { prefix: '/api/devices' });
  await fastify.register(systemMonitorRoutes, { prefix: '/api/system' });

  // 404 处理
  fastify.setNotFoundHandler(async (request, reply) => {
    return reply.status(404).send({
      success: false,
      message: 'Route not found',
      error: `Path ${request.method} ${request.url} not found`,
    });
  });
}

// 错误处理
fastify.setErrorHandler((error, request, reply) => {
  logger.error('Error occurred:', error);

  // 验证错误
  if (error.validation) {
    return reply.status(400).send({
      success: false,
      message: 'Validation error',
      error: error.message,
    });
  }

  // JWT 错误
  if (error.code === 'FST_JWT_NO_AUTHORIZATION_IN_COOKIE' ||
      error.code === 'FST_JWT_BAD_TOKEN' ||
      error.code === 'FST_JWT_AUTHENTICATION_TOKEN_EXPIRED') {
    return reply.status(401).send({
      success: false,
      message: 'Authentication failed',
      error: error.message,
    });
  }

  // 默认错误
  reply.status(500).send({
    success: false,
    message: 'Internal server error',
    error: config.nodeEnv === 'development' ? error.message : 'Something went wrong',
  });
});

// 启动服务器
async function start() {
  try {
    // 注册插件
    await registerPlugins();

    // 注册路由
    await registerRoutes();

    // 测试数据库连接
    await testConnection();

    // 启动服务器
    await fastify.listen({
      port: config.port,
      host: '0.0.0.0',
    });

    logger.info(`Server started successfully on port ${config.port}`);
    logger.info(`Environment: ${config.nodeEnv}`);
    
  } catch (_error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// 优雅关闭
process.on('SIGINT', async () => {
  logger.info('Received SIGINT. Graceful shutdown...');
  await fastify.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM. Graceful shutdown...');
  await fastify.close();
  process.exit(0);
});

// 启动应用
start();

export { fastify };
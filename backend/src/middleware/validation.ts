import Joi from 'joi';
import { FastifyRequest, FastifyReply } from 'fastify';

// 用户注册验证
export const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('ADMIN', 'USER').optional(),
});

// 用户登录验证
export const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
});

// 更新用户信息验证
export const updateProfileSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).optional(),
  email: Joi.string().email().optional(),
});

// 设备创建验证
export const createDeviceSchema = Joi.object({
  deviceId: Joi.string().required(),
  deviceName: Joi.string().required(),
  systemInfo: Joi.object({
    cpu: Joi.object({
      usage: Joi.number().min(0).max(100).required(),
      cores: Joi.number().integer().min(1).required(),
      model: Joi.string().optional(),
    }).required(),
    memory: Joi.object({
      usage: Joi.number().min(0).max(100).required(),
      total: Joi.number().min(0).required(),
      available: Joi.number().min(0).required(),
    }).required(),
    disk: Joi.object({
      usage: Joi.number().min(0).max(100).required(),
      total: Joi.number().min(0).required(),
      available: Joi.number().min(0).required(),
    }).required(),
    temperature: Joi.number().optional(),
    network: Joi.object({
      upload: Joi.number().min(0).optional(),
      download: Joi.number().min(0).optional(),
    }).optional(),
    uptime: Joi.number().min(0).optional(),
  }).optional(),
});

// 设备更新验证
export const updateDeviceSchema = Joi.object({
  deviceName: Joi.string().optional(),
  status: Joi.string().valid('ONLINE', 'OFFLINE').optional(),
  systemInfo: Joi.object().optional(),
  order_number: Joi.number().integer().optional(),
  created_at: Joi.string().isoDate().optional(),
  remarks: Joi.string().allow('').optional(),
});

// 系统信息更新验证
export const updateSystemInfoSchema = Joi.object({
  cpu: Joi.object({
    usage: Joi.number().min(0).max(100).required(),
    cores: Joi.number().integer().min(1).required(),
    model: Joi.string().optional(),
  }).optional(),
  memory: Joi.object({
    usage: Joi.number().min(0).max(100).required(),
    total: Joi.number().min(0).required(),
    available: Joi.number().min(0).required(),
  }).optional(),
  disk: Joi.object({
    usage: Joi.number().min(0).max(100).required(),
    total: Joi.number().min(0).required(),
    available: Joi.number().min(0).required(),
  }).optional(),
  temperature: Joi.number().optional(),
  network: Joi.object({
    upload: Joi.number().min(0).optional(),
    download: Joi.number().min(0).optional(),
  }).optional(),
  uptime: Joi.number().min(0).optional(),
});

// 日志创建验证
export const createLogSchema = Joi.object({
  deviceId: Joi.string().required(),
  level: Joi.string().valid('info', 'warn', 'error', 'debug').optional(),
  message: Joi.string().required(),
  data: Joi.object().optional(),
});

// 验证中间件
export const validateSchema = (schema: Joi.ObjectSchema) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await schema.validateAsync(request.body);
    } catch (_error) {
      if (error instanceof Joi.ValidationError) {
        return reply.status(400).send({
          success: false,
          message: 'Validation error',
          error: error.details.map(detail => detail.message).join(', '),
        });
      }
      return reply.status(500).send({
        success: false,
        message: 'Internal server error',
      });
    }
  };
};

// 查询参数验证
export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string().default('createdAt'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  search: Joi.string().optional(),
});

export const deviceQuerySchema = paginationSchema.keys({
  status: Joi.string().valid('ONLINE', 'OFFLINE', 'online', 'offline').optional(),
  deviceId: Joi.string().optional(),
});

export const logQuerySchema = paginationSchema.keys({
  deviceId: Joi.string().optional(),
  level: Joi.string().valid('info', 'warn', 'error', 'debug').optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
});

// 查询参数验证中间件
export const validateQuery = (schema: Joi.ObjectSchema) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const validatedQuery = await schema.validateAsync(request.query);
      request.query = validatedQuery;
    } catch (_error) {
      if (error instanceof Joi.ValidationError) {
        return reply.status(400).send({
          success: false,
          message: 'Query validation error',
          error: error.details.map(detail => detail.message).join(', '),
        });
      }
      return reply.status(500).send({
        success: false,
        message: 'Internal server error',
      });
    }
  };
};
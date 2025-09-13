import { FastifyInstance } from 'fastify';
import { AuthController } from '../controllers/authController';
import { authMiddleware } from '../middleware/auth';
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  validateSchema,
} from '../middleware/validation';

export async function authRoutes(fastify: FastifyInstance) {
  const authController = new AuthController();

  // 公开路由
  fastify.post('/register', {
    schema: {
      tags: ['Auth'],
      summary: '用户注册',
      description: '创建新用户账户',
      body: {
        type: 'object',
        required: ['username', 'email', 'password'],
        properties: {
          username: { type: 'string', minLength: 3, maxLength: 30 },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          role: { type: 'string', enum: ['ADMIN', 'USER'] }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                user: {
                  type: 'object',
                  properties: {
                    id: { type: 'integer' },
                    username: { type: 'string' },
                    email: { type: 'string' },
                    role: { type: 'string' }
                  }
                },
                token: { type: 'string' }
              }
            }
          }
        }
      }
    },
    preHandler: validateSchema(registerSchema),
  }, authController.register);

  fastify.post('/login', {
    schema: {
      tags: ['Auth'],
      summary: '用户登录',
      description: '用户身份验证',
      body: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                user: {
                  type: 'object',
                  properties: {
                    id: { type: 'integer' },
                    username: { type: 'string' },
                    email: { type: 'string' },
                    role: { type: 'string' }
                  }
                },
                token: { type: 'string' }
              }
            }
          }
        }
      }
    },
    preHandler: validateSchema(loginSchema),
  }, authController.login);

  // 需要认证的路由
  fastify.get('/me', {
    schema: {
      tags: ['Auth'],
      summary: '获取当前用户信息',
      description: '获取当前登录用户的详细信息',
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                username: { type: 'string' },
                email: { type: 'string' },
                role: { type: 'string' },
                createdAt: { type: 'string' }
              }
            }
          }
        }
      }
    },
    preHandler: authMiddleware,
  }, authController.getCurrentUser);

  fastify.put('/profile', {
    schema: {
      tags: ['Auth'],
      summary: '更新用户信息',
      description: '更新当前用户的基本信息',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        properties: {
          username: { type: 'string', minLength: 3, maxLength: 30 },
          email: { type: 'string', format: 'email' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                username: { type: 'string' },
                email: { type: 'string' },
                role: { type: 'string' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' }
              }
            }
          }
        }
      }
    },
    preHandler: [authMiddleware, validateSchema(updateProfileSchema)],
  }, authController.updateProfile);

  fastify.post('/change-password', {
    schema: {
      tags: ['Auth'],
      summary: '修改密码',
      description: '修改当前用户的密码',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['oldPassword', 'newPassword'],
        properties: {
          oldPassword: { type: 'string' },
          newPassword: { type: 'string', minLength: 6 }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    },
    preHandler: authMiddleware,
  }, authController.changePassword);

  fastify.post('/refresh-token', {
    schema: {
      tags: ['Auth'],
      summary: '刷新Token',
      description: '刷新访问令牌',
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                token: { type: 'string' }
              }
            }
          }
        }
      }
    },
    preHandler: authMiddleware,
  }, authController.refreshToken);

  fastify.post('/logout', {
    schema: {
      tags: ['Auth'],
      summary: '用户登出',
      description: '退出当前登录状态',
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    },
    preHandler: authMiddleware,
  }, authController.logout);

  // 检查邮箱是否可用
  fastify.post('/check-email', {
    schema: {
      tags: ['Auth'],
      summary: '检查邮箱是否已被占用',
      description: '检查邮箱地址是否已被其他用户注册',
      body: {
        type: 'object',
        required: ['email'],
        properties: {
          email: { type: 'string', format: 'email' }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                available: { type: 'boolean' }
              }
            }
          }
        }
      }
    }
  }, authController.checkEmailAvailability);

  // 检查用户名是否可用
  fastify.post('/check-username', {
    schema: {
      tags: ['Auth'],
      summary: '检查用户名是否已被占用',
      description: '检查用户名是否已被其他用户注册',
      body: {
        type: 'object',
        required: ['username'],
        properties: {
          username: { type: 'string', minLength: 3, maxLength: 20 }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                available: { type: 'boolean' }
              }
            }
          }
        }
      }
    }
  }, authController.checkUsernameAvailability);
}
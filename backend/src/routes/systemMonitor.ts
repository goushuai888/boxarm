import { FastifyInstance } from 'fastify';
import { SystemMonitorController } from '../controllers/systemMonitorController';
import { authMiddleware, adminAuthMiddleware } from '../middleware/auth';
import {
  createLogSchema,
  validateSchema,
  logQuerySchema,
  validateQuery,
} from '../middleware/validation';

export async function systemMonitorRoutes(fastify: FastifyInstance) {
  const systemMonitorController = new SystemMonitorController();

  // 日志管理路由
  fastify.post('/logs', {
    preHandler: [authMiddleware, validateSchema(createLogSchema)],
  }, systemMonitorController.createLog);

  fastify.get('/logs', {
    preHandler: [authMiddleware, validateQuery(logQuerySchema)],
  }, systemMonitorController.getLogs);

  fastify.get('/logs/statistics', {
    preHandler: authMiddleware,
  }, systemMonitorController.getLogStatistics);

  fastify.get('/logs/recent-errors', {
    preHandler: authMiddleware,
  }, systemMonitorController.getRecentErrors);

  fastify.delete('/logs/:id', {
    preHandler: [authMiddleware, adminAuthMiddleware],
  }, systemMonitorController.deleteLog);

  fastify.post('/logs/clear-old', {
    preHandler: [authMiddleware, adminAuthMiddleware],
  }, systemMonitorController.clearOldLogs);

  // 设备特定日志
  fastify.get('/device/:deviceId/logs', {
    preHandler: authMiddleware,
  }, systemMonitorController.getDeviceLogs);

  fastify.delete('/device/:deviceId/logs', {
    preHandler: [authMiddleware, adminAuthMiddleware],
  }, systemMonitorController.deleteDeviceLogs);

  // 系统监控路由
  fastify.get('/health', {
    preHandler: authMiddleware,
  }, systemMonitorController.getSystemHealth);

  fastify.get('/device/:deviceId/realtime-metrics', {
    preHandler: authMiddleware,
  }, systemMonitorController.getRealtimeMetrics);
}
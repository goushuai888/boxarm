import { FastifyInstance } from 'fastify';
import { DeviceController } from '../controllers/deviceController';
import { authMiddleware, adminAuthMiddleware } from '../middleware/auth';
import {
  createDeviceSchema,
  updateDeviceSchema,
  updateSystemInfoSchema,
  validateSchema,
  deviceQuerySchema,
  validateQuery,
} from '../middleware/validation';

export async function deviceRoutes(fastify: FastifyInstance) {
  const deviceController = new DeviceController();

  // 设备管理路由 - 需要认证
  fastify.post('/', {
    preHandler: [authMiddleware, validateSchema(createDeviceSchema)],
  }, deviceController.createDevice);

  fastify.get('/', {
    preHandler: [authMiddleware, validateQuery(deviceQuerySchema)],
  }, deviceController.getDevices);

  fastify.get('/statistics', {
    preHandler: authMiddleware,
  }, deviceController.getDeviceStatistics);

  fastify.get('/online', {
    preHandler: authMiddleware,
  }, deviceController.getOnlineDevices);

  fastify.get('/offline', {
    preHandler: authMiddleware,
  }, deviceController.getOfflineDevices);

  fastify.post('/batch-update-status', {
    preHandler: [authMiddleware, adminAuthMiddleware],
  }, deviceController.batchUpdateDeviceStatus);

  // 单个设备操作
  fastify.get('/:id', {
    preHandler: authMiddleware,
  }, deviceController.getDeviceById);

  fastify.put('/:id', {
    preHandler: [authMiddleware, validateSchema(updateDeviceSchema)],
  }, deviceController.updateDevice);

  fastify.delete('/:id', {
    preHandler: [authMiddleware, adminAuthMiddleware],
  }, deviceController.deleteDevice);

  // 通过设备ID操作
  fastify.get('/device/:deviceId', {
    preHandler: authMiddleware,
  }, deviceController.getDeviceByDeviceId);

  fastify.put('/device/:deviceId', {
    preHandler: [authMiddleware, validateSchema(updateDeviceSchema)],
  }, deviceController.updateDeviceByDeviceId);

  fastify.delete('/device/:deviceId', {
    preHandler: [authMiddleware, adminAuthMiddleware],
  }, deviceController.deleteDeviceByDeviceId);

  fastify.patch('/device/:deviceId/status', {
    preHandler: authMiddleware,
  }, deviceController.updateDeviceStatus);

  fastify.patch('/device/:deviceId/system-info', {
    preHandler: [authMiddleware, validateSchema(updateSystemInfoSchema)],
  }, deviceController.updateSystemInfo);
}
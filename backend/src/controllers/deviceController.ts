import { FastifyRequest, FastifyReply } from 'fastify';
import { DeviceService } from '../services/deviceService';
import { formatResponse, generatePagination } from '../utils';
import { CreateDeviceInput, UpdateDeviceInput, DeviceQuery } from '../types';

export class DeviceController {
  private deviceService: DeviceService;

  constructor() {
    this.deviceService = new DeviceService();
  }

  // 创建设备
  createDevice = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const deviceData = request.body as CreateDeviceInput;
      const device = await this.deviceService.create(deviceData);

      return reply.status(201).send(
        formatResponse(true, 'Device created successfully', device)
      );
    } catch (_error) {
      if (_error instanceof Error) {
        return reply.status(400).send(
          formatResponse(false, _error.message)
        );
      }
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取设备列表
  getDevices = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const query = request.query as DeviceQuery;
      const { devices, total } = await this.deviceService.findAll(query);
      
      const pagination = generatePagination(
        query.page || 1,
        query.limit || 10,
        total
      );

      return reply.status(200).send(
        formatResponse(true, 'Devices retrieved successfully', {
          devices,
          pagination,
        })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取设备详情
  getDeviceById = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = request.params as { id: string };
      const device = await this.deviceService.findById(parseInt(id));

      if (!device) {
        return reply.status(404).send(
          formatResponse(false, 'Device not found')
        );
      }

      return reply.status(200).send(
        formatResponse(true, 'Device retrieved successfully', device)
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取设备详情通过设备ID
  getDeviceByDeviceId = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.params as { deviceId: string };
      const device = await this.deviceService.findByDeviceId(deviceId);

      if (!device) {
        return reply.status(404).send(
          formatResponse(false, 'Device not found')
        );
      }

      return reply.status(200).send(
        formatResponse(true, 'Device retrieved successfully', device)
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 更新设备
  updateDevice = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = request.params as { id: string };
      const deviceData = request.body as UpdateDeviceInput;
      
      const device = await this.deviceService.update(parseInt(id), deviceData);

      return reply.status(200).send(
        formatResponse(true, 'Device updated successfully', device)
      );
    } catch (_error) {
      if (_error instanceof Error) {
        return reply.status(400).send(
          formatResponse(false, _error.message)
        );
      }
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 更新设备通过设备ID
  updateDeviceByDeviceId = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.params as { deviceId: string };
      const deviceData = request.body as UpdateDeviceInput;
      
      const device = await this.deviceService.updateByDeviceId(deviceId, deviceData);

      return reply.status(200).send(
        formatResponse(true, 'Device updated successfully', device)
      );
    } catch (_error) {
      if (_error instanceof Error) {
        return reply.status(400).send(
          formatResponse(false, _error.message)
        );
      }
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 更新设备状态
  updateDeviceStatus = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.params as { deviceId: string };
      const { status } = request.body as { status: 'online' | 'offline' };
      
      const device = await this.deviceService.updateStatus(deviceId, status);

      return reply.status(200).send(
        formatResponse(true, 'Device status updated successfully', device)
      );
    } catch (_error) {
      if (_error instanceof Error) {
        return reply.status(400).send(
          formatResponse(false, _error.message)
        );
      }
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 更新系统信息
  updateSystemInfo = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.params as { deviceId: string };
      const systemInfo = request.body as any;
      
      const device = await this.deviceService.updateSystemInfo(deviceId, systemInfo);

      return reply.status(200).send(
        formatResponse(true, 'System info updated successfully', device)
      );
    } catch (_error) {
      if (_error instanceof Error) {
        return reply.status(400).send(
          formatResponse(false, _error.message)
        );
      }
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 删除设备
  deleteDevice = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = request.params as { id: string };
      
      await this.deviceService.delete(parseInt(id));

      return reply.status(200).send(
        formatResponse(true, 'Device deleted successfully')
      );
    } catch (_error) {
      if (_error instanceof Error) {
        return reply.status(400).send(
          formatResponse(false, _error.message)
        );
      }
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 删除设备通过设备ID
  deleteDeviceByDeviceId = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.params as { deviceId: string };
      
      await this.deviceService.deleteByDeviceId(deviceId);

      return reply.status(200).send(
        formatResponse(true, 'Device deleted successfully')
      );
    } catch (_error) {
      if (_error instanceof Error) {
        return reply.status(400).send(
          formatResponse(false, _error.message)
        );
      }
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取在线设备
  getOnlineDevices = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const devices = await this.deviceService.getOnlineDevices();

      return reply.status(200).send(
        formatResponse(true, 'Online devices retrieved successfully', devices)
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取离线设备
  getOfflineDevices = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const devices = await this.deviceService.getOfflineDevices();

      return reply.status(200).send(
        formatResponse(true, 'Offline devices retrieved successfully', devices)
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取设备统计信息
  getDeviceStatistics = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const statistics = await this.deviceService.getDeviceStatistics();

      return reply.status(200).send(
        formatResponse(true, 'Device statistics retrieved successfully', statistics)
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 批量更新设备状态
  batchUpdateDeviceStatus = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceIds, status } = request.body as {
        deviceIds: string[];
        status: 'online' | 'offline';
      };

      const results = await Promise.allSettled(
        deviceIds.map(deviceId => this.deviceService.updateStatus(deviceId, status))
      );

      const successCount = results.filter(result => result.status === 'fulfilled').length;
      const failureCount = results.filter(result => result.status === 'rejected').length;

      return reply.status(200).send(
        formatResponse(true, 'Batch update completed', {
          total: deviceIds.length,
          success: successCount,
          failure: failureCount,
        })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };
}
import { prisma } from '../config/database';
import { Device, CreateDeviceInput, UpdateDeviceInput, DeviceQuery } from '../types';

export class DeviceService {
  async create(deviceData: CreateDeviceInput): Promise<Device> {
    const { deviceId, deviceName, systemInfo } = deviceData;

    // 检查设备ID是否已存在
    const existingDevice = await prisma.device.findUnique({
      where: { deviceId },
    });

    if (existingDevice) {
      throw new Error('Device ID already exists');
    }

    return await prisma.device.create({
      data: {
        deviceId,
        deviceName,
        systemInfo: systemInfo || {},
      },
    });
  }

  async findById(id: number): Promise<Device | null> {
    return await prisma.device.findUnique({
      where: { id },
    });
  }

  async findByDeviceId(deviceId: string): Promise<Device | null> {
    return await prisma.device.findUnique({
      where: { deviceId },
    });
  }

  async findAll(query: DeviceQuery): Promise<{ devices: Device[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      status,
      deviceId,
    } = query;
    
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { deviceName: { contains: search, mode: 'insensitive' as const } },
        { deviceId: { contains: search, mode: 'insensitive' as const } },
      ];
    }

    if (status) {
      where.status = status.toUpperCase() as 'ONLINE' | 'OFFLINE';
    }

    if (deviceId) {
      where.deviceId = { contains: deviceId, mode: 'insensitive' as const };
    }

    const [devices, total] = await Promise.all([
      prisma.device.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.device.count({ where }),
    ]);

    return { devices, total };
  }

  async update(id: number, deviceData: any): Promise<Device> {
    const device = await prisma.device.findUnique({
      where: { id },
    });

    if (!device) {
      throw new Error('Device not found');
    }

    // 构建更新数据，只包含数据库中存在的字段
    const updateData: any = {};
    
    if (deviceData.deviceName !== undefined) {
      updateData.deviceName = deviceData.deviceName;
    }
    
    if (deviceData.status !== undefined) {
      updateData.status = deviceData.status;
    }
    
    if (deviceData.systemInfo !== undefined) {
      updateData.systemInfo = deviceData.systemInfo;
    }
    
    // 将 created_at 映射到 createdAt (如果提供)
    if (deviceData.created_at !== undefined) {
      updateData.createdAt = new Date(deviceData.created_at);
    }
    
    // 将 remarks 和 order_number 存储到 systemInfo 中
    if (deviceData.remarks !== undefined || deviceData.order_number !== undefined) {
      const currentSystemInfo = typeof device.systemInfo === 'object' ? device.systemInfo : {};
      updateData.systemInfo = {
        ...currentSystemInfo,
        ...(deviceData.remarks !== undefined && { description: deviceData.remarks }),
        ...(deviceData.order_number !== undefined && { orderNumber: deviceData.order_number }),
      };
    }

    return await prisma.device.update({
      where: { id },
      data: updateData,
    });
  }

  async updateByDeviceId(deviceId: string, deviceData: UpdateDeviceInput): Promise<Device> {
    const device = await prisma.device.findUnique({
      where: { deviceId },
    });

    if (!device) {
      throw new Error('Device not found');
    }

    return await prisma.device.update({
      where: { deviceId },
      data: deviceData,
    });
  }

  async updateStatus(deviceId: string, status: 'online' | 'offline'): Promise<Device> {
    const device = await prisma.device.findUnique({
      where: { deviceId },
    });

    if (!device) {
      throw new Error('Device not found');
    }

    return await prisma.device.update({
      where: { deviceId },
      data: {
        status: status.toUpperCase() as 'ONLINE' | 'OFFLINE',
        systemInfo: {
          ...device.systemInfo,
          lastSeen: new Date(),
        },
      },
    });
  }

  async updateSystemInfo(deviceId: string, systemInfo: any): Promise<Device> {
    const device = await prisma.device.findUnique({
      where: { deviceId },
    });

    if (!device) {
      throw new Error('Device not found');
    }

    return await prisma.device.update({
      where: { deviceId },
      data: {
        systemInfo: {
          ...device.systemInfo,
          ...systemInfo,
          lastSeen: new Date(),
        },
      },
    });
  }

  async delete(id: number): Promise<void> {
    const device = await prisma.device.findUnique({
      where: { id },
    });

    if (!device) {
      throw new Error('Device not found');
    }

    await prisma.device.delete({
      where: { id },
    });
  }

  async deleteByDeviceId(deviceId: string): Promise<void> {
    const device = await prisma.device.findUnique({
      where: { deviceId },
    });

    if (!device) {
      throw new Error('Device not found');
    }

    await prisma.device.delete({
      where: { deviceId },
    });
  }

  async getOnlineDevices(): Promise<Device[]> {
    return await prisma.device.findMany({
      where: { status: 'ONLINE' },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getOfflineDevices(): Promise<Device[]> {
    return await prisma.device.findMany({
      where: { status: 'OFFLINE' },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getDeviceStatistics(): Promise<{
    total: number;
    online: number;
    offline: number;
    onlineRate: number;
  }> {
    const [total, online] = await Promise.all([
      prisma.device.count(),
      prisma.device.count({ where: { status: 'ONLINE' } }),
    ]);

    const offline = total - online;
    const onlineRate = total > 0 ? Math.round((online / total) * 100) : 0;

    return {
      total,
      online,
      offline,
      onlineRate,
    };
  }
}
import { prisma } from '../config/database';
import { DeviceLog, CreateLogInput, LogQuery } from '../types';

export class DeviceLogService {
  async create(logData: CreateLogInput): Promise<DeviceLog> {
    const { deviceId, level = 'INFO', message, data } = logData;

    // 检查设备是否存在
    const device = await prisma.device.findUnique({
      where: { deviceId },
    });

    if (!device) {
      throw new Error('Device not found');
    }

    return await prisma.deviceLog.create({
      data: {
        deviceId,
        level,
        message,
        data,
      },
    });
  }

  async findById(id: number): Promise<DeviceLog | null> {
    return await prisma.deviceLog.findUnique({
      where: { id },
    });
  }

  async findAll(query: LogQuery): Promise<{ logs: DeviceLog[]; total: number }> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      deviceId,
      level,
      startDate,
      endDate,
    } = query;
    
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.message = { contains: search, mode: 'insensitive' as const };
    }

    if (deviceId) {
      where.deviceId = deviceId;
    }

    if (level) {
      where.level = level;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = startDate;
      }
      if (endDate) {
        where.createdAt.lte = endDate;
      }
    }

    const [logs, total] = await Promise.all([
      prisma.deviceLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          device: {
            select: {
              deviceId: true,
              deviceName: true,
            },
          },
        },
      }),
      prisma.deviceLog.count({ where }),
    ]);

    return { logs, total };
  }

  async findByDeviceId(
    deviceId: string,
    params: {
      page?: number;
      limit?: number;
      level?: string;
    } = {}
  ): Promise<{ logs: DeviceLog[]; total: number }> {
    const { page = 1, limit = 50, level } = params;
    const skip = (page - 1) * limit;

    const where: any = { deviceId };

    if (level) {
      where.level = level;
    }

    const [logs, total] = await Promise.all([
      prisma.deviceLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.deviceLog.count({ where }),
    ]);

    return { logs, total };
  }

  async delete(id: number): Promise<void> {
    const log = await prisma.deviceLog.findUnique({
      where: { id },
    });

    if (!log) {
      throw new Error('Log not found');
    }

    await prisma.deviceLog.delete({
      where: { id },
    });
  }

  async deleteByDeviceId(deviceId: string): Promise<void> {
    await prisma.deviceLog.deleteMany({
      where: { deviceId },
    });
  }

  async clearOldLogs(days: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const result = await prisma.deviceLog.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    return result.count;
  }

  async getLogStatistics(deviceId?: string): Promise<{
    total: number;
    info: number;
    warn: number;
    error: number;
    debug: number;
  }> {
    const where = deviceId ? { deviceId } : {};

    const [total, info, warn, error, debug] = await Promise.all([
      prisma.deviceLog.count({ where }),
      prisma.deviceLog.count({ where: { ...where, level: 'INFO' } }),
      prisma.deviceLog.count({ where: { ...where, level: 'WARN' } }),
      prisma.deviceLog.count({ where: { ...where, level: 'ERROR' } }),
      prisma.deviceLog.count({ where: { ...where, level: 'DEBUG' } }),
    ]);

    return {
      total,
      info,
      warn,
      error,
      debug,
    };
  }

  async getRecentErrors(deviceId?: string, limit: number = 10): Promise<DeviceLog[]> {
    const where = {
      level: 'ERROR',
      ...(deviceId && { deviceId }),
    };

    return await prisma.deviceLog.findMany({
      where,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        device: {
          select: {
            deviceId: true,
            deviceName: true,
          },
        },
      },
    });
  }
}
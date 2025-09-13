import { FastifyRequest, FastifyReply } from 'fastify';
import { DeviceLogService } from '../services/deviceLogService';
import { formatResponse, generatePagination } from '../utils';
import { CreateLogInput, LogQuery } from '../types';

export class SystemMonitorController {
  private logService: DeviceLogService;

  constructor() {
    this.logService = new DeviceLogService();
  }

  // 创建系统日志
  createLog = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const logData = request.body as CreateLogInput;
      const log = await this.logService.create(logData);

      return reply.status(201).send(
        formatResponse(true, 'Log created successfully', log)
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

  // 获取日志列表
  getLogs = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const query = request.query as LogQuery;
      const { logs, total } = await this.logService.findAll(query);
      
      const pagination = generatePagination(
        query.page || 1,
        query.limit || 20,
        total
      );

      return reply.status(200).send(
        formatResponse(true, 'Logs retrieved successfully', {
          logs,
          pagination,
        })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取设备日志
  getDeviceLogs = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.params as { deviceId: string };
      const query = request.query as {
        page?: number;
        limit?: number;
        level?: string;
      };

      const { logs, total } = await this.logService.findByDeviceId(deviceId, query);
      
      const pagination = generatePagination(
        query.page || 1,
        query.limit || 50,
        total
      );

      return reply.status(200).send(
        formatResponse(true, 'Device logs retrieved successfully', {
          logs,
          pagination,
        })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取日志统计信息
  getLogStatistics = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.query as { deviceId?: string };
      const statistics = await this.logService.getLogStatistics(deviceId);

      return reply.status(200).send(
        formatResponse(true, 'Log statistics retrieved successfully', statistics)
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取最近的错误日志
  getRecentErrors = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId, limit = 10 } = request.query as {
        deviceId?: string;
        limit?: number;
      };

      const errors = await this.logService.getRecentErrors(deviceId, limit);

      return reply.status(200).send(
        formatResponse(true, 'Recent errors retrieved successfully', errors)
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 清理旧日志
  clearOldLogs = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { days = 30 } = request.body as { days?: number };
      
      const deletedCount = await this.logService.clearOldLogs(days);

      return reply.status(200).send(
        formatResponse(true, 'Old logs cleared successfully', {
          deletedCount,
          days,
        })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 删除日志
  deleteLog = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { id } = request.params as { id: string };
      
      await this.logService.delete(parseInt(id));

      return reply.status(200).send(
        formatResponse(true, 'Log deleted successfully')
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

  // 删除设备日志
  deleteDeviceLogs = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.params as { deviceId: string };
      
      await this.logService.deleteByDeviceId(deviceId);

      return reply.status(200).send(
        formatResponse(true, 'Device logs deleted successfully')
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取系统健康状态
  getSystemHealth = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.query as { deviceId?: string };
      
      // 获取最近的错误统计
      const errorStats = await this.logService.getLogStatistics(deviceId);
      
      // 计算健康分数
      const totalLogs = errorStats.total;
      const errorCount = errorStats.error;
      const warnCount = errorStats.warn;
      
      const healthScore = totalLogs > 0 
        ? Math.max(0, 100 - ((errorCount * 10 + warnCount * 3) / totalLogs * 100))
        : 100;

      const healthStatus = healthScore >= 90 ? 'healthy' : 
                          healthScore >= 70 ? 'warning' : 'critical';

      return reply.status(200).send(
        formatResponse(true, 'System health retrieved successfully', {
          healthScore: Math.round(healthScore),
          healthStatus,
          statistics: errorStats,
          lastChecked: new Date(),
        })
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  // 获取实时监控数据
  getRealtimeMetrics = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { deviceId } = request.params as { deviceId: string };
      
      // 获取最近的日志
      const { logs } = await this.logService.findByDeviceId(deviceId, {
        page: 1,
        limit: 100,
      });

      // 分析最近的日志以提取指标
      const recentLogs = logs.filter(log => {
        const logTime = new Date(log.createdAt).getTime();
        const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
        return logTime > fiveMinutesAgo;
      });

      const metrics = {
        recentLogs: recentLogs.length,
        errorRate: recentLogs.filter(log => log.level === 'error').length,
        warningRate: recentLogs.filter(log => log.level === 'warn').length,
        lastActivity: recentLogs.length > 0 ? recentLogs[0].createdAt : null,
        activityTrend: this.calculateActivityTrend(recentLogs),
      };

      return reply.status(200).send(
        formatResponse(true, 'Realtime metrics retrieved successfully', metrics)
      );
    } catch (_error) {
      return reply.status(500).send(
        formatResponse(false, 'Internal server error')
      );
    }
  };

  private calculateActivityTrend(logs: any[]): 'increasing' | 'decreasing' | 'stable' {
    if (logs.length < 2) return 'stable';

    const recentHalf = logs.slice(0, Math.floor(logs.length / 2));
    const olderHalf = logs.slice(Math.floor(logs.length / 2));

    if (recentHalf.length > olderHalf.length * 1.5) return 'increasing';
    if (recentHalf.length < olderHalf.length * 0.5) return 'decreasing';
    return 'stable';
  }
}
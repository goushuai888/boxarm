import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 在测试前清理数据库
beforeAll(async () => {
  // 清理所有表
  await prisma.alert.deleteMany();
  await prisma.deviceLog.deleteMany();
  await prisma.device.deleteMany();
  await prisma.user.deleteMany();
});

// 测试后关闭连接
afterAll(async () => {
  await prisma.$disconnect();
});

// 全局测试工具
global.testUtils = {
  // 创建测试用户
  async createTestUser(userData = {}) {
    return await prisma.user.create({
      data: {
        username: 'testuser',
        email: 'test@example.com',
        password: 'hashedpassword',
        role: 'USER',
        ...userData,
      },
    });
  },

  // 创建测试设备
  async createTestDevice(deviceData = {}) {
    return await prisma.device.create({
      data: {
        deviceId: 'test-device-001',
        deviceName: 'Test Device',
        status: 'online',
        systemInfo: {
          cpu: { usage: 50, cores: 4 },
          memory: { usage: 60, total: 8192, available: 3276 },
          disk: { usage: 70, total: 256000, available: 76800 },
        },
        ...deviceData,
      },
    });
  },

  // 创建测试日志
  async createTestLog(logData = {}) {
    return await prisma.deviceLog.create({
      data: {
        deviceId: 'test-device-001',
        level: 'INFO',
        message: 'Test log message',
        ...logData,
      },
    });
  },

  // 清理表
  async cleanup() {
    await prisma.alert.deleteMany();
    await prisma.deviceLog.deleteMany();
    await prisma.device.deleteMany();
    await prisma.user.deleteMany();
  },
};
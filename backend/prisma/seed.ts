import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🌱 Starting database seed...');

    // 创建管理员用户
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
      where: { username: 'admin' },
      update: {},
      create: {
        username: 'admin',
        email: 'admin@boxarm.com',
        password: adminPassword,
        role: 'ADMIN',
      },
    });

    // 创建测试用户
    const userPassword = await bcrypt.hash('user123', 10);
    const user = await prisma.user.upsert({
      where: { username: 'user' },
      update: {},
      create: {
        username: 'user',
        email: 'user@boxarm.com',
        password: userPassword,
        role: 'USER',
      },
    });

    // 创建测试设备
    const device1 = await prisma.device.upsert({
      where: { deviceId: 'device-001' },
      update: {},
      create: {
        deviceId: 'device-001',
        deviceName: 'Test Device 1',
        status: 'ONLINE',
        systemInfo: {
          cpu: { usage: 45.2, cores: 8, model: 'Intel Core i7-9700K' },
          memory: { usage: 62.1, total: 16384, available: 6200 },
          disk: { usage: 78.5, total: 512000, available: 110000 },
          temperature: 42.5,
          network: { upload: 1.2, download: 5.8 },
          uptime: 86400,
          lastSeen: new Date(),
        },
      },
    });

    const device2 = await prisma.device.upsert({
      where: { deviceId: 'device-002' },
      update: {},
      create: {
        deviceId: 'device-002',
        deviceName: 'Test Device 2',
        status: 'OFFLINE',
        systemInfo: {
          cpu: { usage: 12.8, cores: 4, model: 'Intel Core i5-8400' },
          memory: { usage: 34.2, total: 8192, available: 5388 },
          disk: { usage: 45.7, total: 256000, available: 139000 },
          temperature: 38.2,
          network: { upload: 0.5, download: 2.1 },
          uptime: 43200,
          lastSeen: new Date(Date.now() - 3600000), // 1小时前
        },
      },
    });

    // 创建测试日志
    await prisma.deviceLog.createMany({
      data: [
        {
          deviceId: 'device-001',
          level: 'INFO',
          message: 'Device started successfully',
          data: { action: 'startup' },
        },
        {
          deviceId: 'device-001',
          level: 'WARN',
          message: 'High CPU usage detected',
          data: { cpu: 85.2, threshold: 80 },
        },
        {
          deviceId: 'device-002',
          level: 'ERROR',
          message: 'Connection timeout',
          data: { timeout: 30000 },
        },
        {
          deviceId: 'device-002',
          level: 'INFO',
          message: 'System check completed',
          data: { status: 'healthy' },
        },
      ],
    });

    console.log('✅ Database seed completed successfully!');
    console.log('👤 Admin user: admin / admin123');
    console.log('👤 Test user: user / user123');
    console.log('📱 Test devices: device-001, device-002');
    console.log('📝 Sample logs created');

  } catch (error) {
    console.error('❌ Database seed failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
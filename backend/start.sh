#!/bin/bash

echo "🚀 Starting BoxArm Backend Development Environment"

# 检查 Node.js 版本
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18.0 or higher."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'.' -f1 | cut -d'v' -f2)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18.0 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Installing pnpm..."
    npm install -g pnpm
fi

echo "✅ pnpm $(pnpm -v) detected"

# 安装依赖
echo "📦 Installing dependencies..."
pnpm install

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. You'll need to manually setup MySQL database."
else
    echo "✅ Docker detected"
    
    # 启动数据库服务
    echo "🗄️  Starting database service..."
    docker run -d --name boxarm-mysql -p 3306:3306 \
        -e MYSQL_ROOT_PASSWORD=root123 \
        -e MYSQL_DATABASE=boxarm \
        -e MYSQL_CHARACTER_SET_SERVER=utf8mb4 \
        -e MYSQL_COLLATION_SERVER=utf8mb4_unicode_ci \
        mysql:8.0 --default-authentication-plugin=mysql_native_password || echo "MySQL container already exists"
    
    echo "⏳ Waiting for database to start..."
    sleep 10
fi

# 生成 Prisma 客户端
echo "🔧 Generating Prisma client..."
npx prisma generate

# 推送数据库模式
echo "📊 Pushing database schema..."
npx prisma db push

# 填充测试数据
echo "🌱 Seeding database with test data..."
pnpm seed

echo ""
echo "🎉 Backend setup complete!"
echo ""
echo "📍 Server will start at: http://localhost:3000"
echo "📚 API Documentation:"
echo "   - Health Check: GET /health"
echo "   - Auth Routes: /api/auth/*"
echo "   - Device Routes: /api/devices/*"
echo "   - System Routes: /api/system/*"
echo ""
echo "🗄️  Database: MySQL (Docker)"
echo "🚀 No Redis required - using pure MySQL architecture"
echo ""
echo "👤 Default Accounts:"
echo "   - Admin: admin / admin123"
echo "   - User: user / user123"
echo ""
echo "🚀 Starting development server..."
pnpm dev
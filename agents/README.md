# BoxArm 客户端脚本

这是为 Armbian Debian 系统设计的 BoxArm 客户端脚本，用于设备注册、认证和系统监控。

## 文件说明

- `boxarm-client.sh` - 主客户端脚本，提供完整的设备管理功能
- `install.sh` - 安装脚本，简化部署过程
- `README.md` - 本文档

## 功能特性

### 主要功能
- **设备注册**: 自动向服务器注册设备信息
- **用户认证**: JWT Token 认证机制
- **系统监控**: 实时收集和上报系统指标
- **服务管理**: Systemd 服务支持
- **日志记录**: 本地和远程日志管理

### 监控指标
- CPU 使用率和核心数
- 内存使用情况
- 磁盘空间使用
- 网络信息
- 系统温度 (如果可用)
- 运行时间
- 系统版本信息

## 系统要求

- **操作系统**: Armbian Debian (推荐)
- **权限**: Root 权限
- **依赖包**: curl, jq, bc
- **网络**: 能够访问 BoxArm 服务器

## 快速安装

### 1. 完整安装 (推荐)

```bash
# 下载脚本
wget https://your-server.com/agents/install.sh
chmod +x install.sh

# 完整安装
sudo ./install.sh install
```

安装过程中会提示输入:
- 服务器地址 (默认: http://localhost:3000)
- 用户名 (默认: admin)
- 密码

### 2. 手动安装

```bash
# 1. 安装依赖
sudo apt update
sudo apt install -y curl jq bc

# 2. 下载客户端脚本
wget https://your-server.com/agents/boxarm-client.sh
chmod +x boxarm-client.sh
sudo cp boxarm-client.sh /usr/local/bin/boxarm-client

# 3. 配置客户端
sudo boxarm-client setup --server-url http://your-server:3000 --username admin

# 4. 安装系统服务
sudo boxarm-client install-service

# 5. 启动服务
sudo systemctl start boxarm-client
sudo systemctl enable boxarm-client
```

## 使用说明

### 客户端命令

```bash
# 显示帮助
sudo boxarm-client help

# 初始化配置
sudo boxarm-client setup --server-url http://server:3000 --username admin

# 用户认证
sudo boxarm-client auth

# 设备注册
sudo boxarm-client register

# 开始监控 (前台运行)
sudo boxarm-client monitor

# 查看状态
sudo boxarm-client status

# 查看配置
sudo boxarm-client config

# 测试连接
sudo boxarm-client test

# 查看日志
sudo boxarm-client logs
```

### 服务管理

```bash
# 安装服务
sudo boxarm-client install-service

# 启动服务
sudo systemctl start boxarm-client

# 停止服务
sudo systemctl stop boxarm-client

# 重启服务
sudo systemctl restart boxarm-client

# 查看服务状态
sudo systemctl status boxarm-client

# 查看服务日志
sudo journalctl -u boxarm-client -f

# 设置开机自启
sudo systemctl enable boxarm-client

# 取消开机自启
sudo systemctl disable boxarm-client

# 卸载服务
sudo boxarm-client uninstall-service
```

### 安装脚本命令

```bash
# 完整安装
sudo ./install.sh install

# 仅安装依赖
sudo ./install.sh deps

# 仅安装客户端
sudo ./install.sh client

# 仅配置
sudo ./install.sh setup

# 仅安装服务
sudo ./install.sh service

# 启动服务
sudo ./install.sh start

# 查看状态
sudo ./install.sh status

# 卸载
sudo ./install.sh uninstall
```

## 配置文件

### 主配置文件: `/etc/boxarm/client.conf`
```bash
# BoxArm Client Configuration
SERVER_URL="http://your-server:3000"
DEVICE_ID="hostname-timestamp"
USERNAME="admin"
MONITOR_INTERVAL=60
```

### Token 文件: `/etc/boxarm/token`
存储 JWT 认证令牌 (自动生成)

### 日志文件: `/var/log/boxarm-client.log`
客户端运行日志

## 故障排除

### 常见问题

1. **依赖包缺失**
```bash
sudo apt update
sudo apt install -y curl jq bc
```

2. **无法连接服务器**
```bash
# 测试网络连接
curl -I http://your-server:3000/health

# 检查防火墙设置
sudo ufw status
```

3. **认证失败**
```bash
# 重新认证
sudo boxarm-client auth

# 检查用户凭据
sudo boxarm-client config
```

4. **服务启动失败**
```bash
# 查看服务日志
sudo journalctl -u boxarm-client -n 50

# 检查配置
sudo boxarm-client config

# 重新安装服务
sudo boxarm-client uninstall-service
sudo boxarm-client install-service
```

5. **系统信息获取失败**
```bash
# 检查权限
sudo boxarm-client test

# 手动运行监控
sudo boxarm-client monitor
```

### 日志分析

```bash
# 查看实时日志
sudo tail -f /var/log/boxarm-client.log

# 查看服务日志
sudo journalctl -u boxarm-client -f

# 查看系统日志中的错误
sudo dmesg | grep -i error

# 查看网络连接
sudo netstat -tuln | grep 3000
```

### 调试模式

```bash
# 启用详细日志 (修改配置文件)
echo 'DEBUG=1' | sudo tee -a /etc/boxarm/client.conf

# 重启服务
sudo systemctl restart boxarm-client

# 查看详细日志
sudo journalctl -u boxarm-client -f
```

## 安全注意事项

1. **权限管理**: 脚本需要 root 权限来收集系统信息
2. **网络安全**: 确保服务器通信使用 HTTPS (生产环境)
3. **Token 保护**: Token 文件权限设置为 600 (仅 root 可读写)
4. **配置安全**: 配置文件不应包含明文密码
5. **防火墙**: 确保必要端口的防火墙规则

## API 集成

客户端使用以下 API 端点:

- `POST /api/auth/login` - 用户登录
- `POST /api/devices` - 注册设备
- `GET /api/devices/device/{deviceId}` - 获取设备信息
- `PATCH /api/devices/device/{deviceId}/status` - 更新设备状态
- `PATCH /api/devices/device/{deviceId}/system-info` - 更新系统信息
- `POST /api/system/logs` - 发送日志
- `GET /health` - 健康检查

## 开发和自定义

### 修改监控间隔

```bash
# 编辑配置文件
sudo nano /etc/boxarm/client.conf

# 修改 MONITOR_INTERVAL 值 (秒)
MONITOR_INTERVAL=30

# 重启服务
sudo systemctl restart boxarm-client
```

### 添加自定义指标

编辑 `boxarm-client.sh` 中的 `get_system_info()` 函数来添加更多系统指标。

### 修改日志级别

在配置文件中添加:
```bash
LOG_LEVEL=DEBUG  # DEBUG, INFO, WARNING, ERROR
```

## 支持和反馈

如有问题或建议，请:

1. 检查日志文件: `/var/log/boxarm-client.log`
2. 查看系统服务状态: `sudo systemctl status boxarm-client`
3. 测试服务器连接: `sudo boxarm-client test`
4. 联系系统管理员

## 更新说明

### 版本 1.0.0
- 初始版本
- 基础设备注册和监控功能
- Systemd 服务支持
- 完整的安装脚本
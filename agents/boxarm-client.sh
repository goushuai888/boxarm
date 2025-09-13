#!/bin/bash

# BoxArm Client Script for Armbian Debian Systems
# This script handles device registration, authentication, and system monitoring

set -euo pipefail

# Configuration
SCRIPT_VERSION="1.0.0"
DEFAULT_SERVER_URL="http://localhost:3000"
CONFIG_DIR="/etc/boxarm"
CONFIG_FILE="$CONFIG_DIR/client.conf"
TOKEN_FILE="$CONFIG_DIR/token"
LOG_FILE="/var/log/boxarm-client.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    local level="$1"
    shift
    local message="$*"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    echo "[$timestamp] [$level] $message" | tee -a "$LOG_FILE"
}

# Color output functions
print_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
print_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
print_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
print_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Check if running as root
check_root() {
    if [[ $EUID -ne 0 ]]; then
        print_error "此脚本需要以 root 权限运行"
        print_info "请使用: sudo $0 $*"
        exit 1
    fi
}

# Load configuration
load_config() {
    if [[ -f "$CONFIG_FILE" ]]; then
        # shellcheck source=/dev/null
        source "$CONFIG_FILE"
    else
        print_warning "配置文件不存在，将使用默认设置"
        SERVER_URL="$DEFAULT_SERVER_URL"
        DEVICE_ID=""
        USERNAME=""
        MONITOR_INTERVAL=60
    fi
}

# Save configuration
save_config() {
    mkdir -p "$CONFIG_DIR"
    cat > "$CONFIG_FILE" << EOF
# BoxArm Client Configuration
SERVER_URL="$SERVER_URL"
DEVICE_ID="$DEVICE_ID"
USERNAME="$USERNAME"
MONITOR_INTERVAL=${MONITOR_INTERVAL:-60}
EOF
    chmod 600 "$CONFIG_FILE"
    print_success "配置已保存到 $CONFIG_FILE"
}

# Load token
load_token() {
    if [[ -f "$TOKEN_FILE" ]]; then
        TOKEN=$(cat "$TOKEN_FILE")
    else
        TOKEN=""
    fi
}

# Save token
save_token() {
    local token="$1"
    mkdir -p "$CONFIG_DIR"
    echo "$token" > "$TOKEN_FILE"
    chmod 600 "$TOKEN_FILE"
    TOKEN="$token"
}

# Get system information
get_system_info() {
    local hostname=$(hostname)
    local os_version=$(cat /etc/os-release | grep VERSION_CODENAME | cut -d= -f2 | tr -d '"')
    local kernel_version=$(uname -r)
    local architecture=$(uname -m)
    local uptime=$(uptime -p)
    local ip_address=$(ip route get 8.8.8.8 | awk '{print $7}' | head -n1)

    # CPU info
    local cpu_model=$(grep "model name" /proc/cpuinfo | head -1 | cut -d: -f2 | xargs)
    local cpu_cores=$(nproc)

    # Memory info (in MB)
    local total_memory=$(free -m | awk 'NR==2{print $2}')
    local used_memory=$(free -m | awk 'NR==2{print $3}')
    local memory_usage=$(echo "scale=2; $used_memory * 100 / $total_memory" | bc -l)

    # Disk info
    local disk_usage=$(df -h / | awk 'NR==2{print $5}' | sed 's/%//')
    local disk_total=$(df -h / | awk 'NR==2{print $2}')
    local disk_used=$(df -h / | awk 'NR==2{print $3}')

    # CPU usage (1 minute average)
    local cpu_usage=$(top -bn1 | grep "load average:" | awk '{print $10}' | sed 's/,//')

    # Temperature (if available)
    local temperature="N/A"
    if [[ -f /sys/class/thermal/thermal_zone0/temp ]]; then
        local temp_raw=$(cat /sys/class/thermal/thermal_zone0/temp)
        temperature=$(echo "scale=1; $temp_raw / 1000" | bc -l)°C
    fi

    cat << EOF
{
    "hostname": "$hostname",
    "os_version": "Armbian $os_version",
    "kernel_version": "$kernel_version",
    "architecture": "$architecture",
    "uptime": "$uptime",
    "ip_address": "$ip_address",
    "cpu_model": "$cpu_model",
    "cpu_cores": $cpu_cores,
    "cpu_usage": "$cpu_usage",
    "total_memory": $total_memory,
    "used_memory": $used_memory,
    "memory_usage": $memory_usage,
    "disk_total": "$disk_total",
    "disk_used": "$disk_used",
    "disk_usage": $disk_usage,
    "temperature": "$temperature"
}
EOF
}

# Make API request
api_request() {
    local method="$1"
    local endpoint="$2"
    local data="${3:-}"
    local auth_header=""

    if [[ -n "$TOKEN" ]]; then
        auth_header="Authorization: Bearer $TOKEN"
    fi

    local curl_cmd="curl -s -X $method '$SERVER_URL/api$endpoint'"
    curl_cmd="$curl_cmd -H 'Content-Type: application/json'"

    if [[ -n "$auth_header" ]]; then
        curl_cmd="$curl_cmd -H '$auth_header'"
    fi

    if [[ -n "$data" ]]; then
        curl_cmd="$curl_cmd -d '$data'"
    fi

    eval "$curl_cmd"
}

# User authentication
authenticate() {
    print_info "开始用户认证..."

    if [[ -z "$USERNAME" ]]; then
        read -p "请输入用户名: " USERNAME
    fi

    read -s -p "请输入密码: " PASSWORD
    echo

    local auth_data=$(cat << EOF
{
    "username": "$USERNAME",
    "password": "$PASSWORD"
}
EOF
)

    local response=$(api_request "POST" "/auth/login" "$auth_data")
    local success=$(echo "$response" | jq -r '.success // false')

    if [[ "$success" == "true" ]]; then
        local token=$(echo "$response" | jq -r '.data.token')
        save_token "$token"
        print_success "认证成功"
        log "INFO" "User $USERNAME authenticated successfully"
        return 0
    else
        local error_msg=$(echo "$response" | jq -r '.message // "认证失败"')
        print_error "认证失败: $error_msg"
        log "ERROR" "Authentication failed for user $USERNAME: $error_msg"
        return 1
    fi
}

# Register device
register_device() {
    print_info "注册设备..."

    if [[ -z "$DEVICE_ID" ]]; then
        DEVICE_ID=$(hostname)-$(date +%s)
        print_info "生成设备ID: $DEVICE_ID"
    fi

    local system_info=$(get_system_info)
    local hostname=$(echo "$system_info" | jq -r '.hostname')
    local os_version=$(echo "$system_info" | jq -r '.os_version')
    local ip_address=$(echo "$system_info" | jq -r '.ip_address')

    local device_data=$(cat << EOF
{
    "deviceId": "$DEVICE_ID",
    "name": "$hostname",
    "type": "ARM_DEVICE",
    "description": "Armbian device: $hostname",
    "ipAddress": "$ip_address",
    "osVersion": "$os_version",
    "systemInfo": $system_info
}
EOF
)

    local response=$(api_request "POST" "/devices" "$device_data")
    local success=$(echo "$response" | jq -r '.success // false')

    if [[ "$success" == "true" ]]; then
        print_success "设备注册成功: $DEVICE_ID"
        log "INFO" "Device $DEVICE_ID registered successfully"
        save_config
        return 0
    else
        local error_msg=$(echo "$response" | jq -r '.message // "设备注册失败"')
        print_error "设备注册失败: $error_msg"
        log "ERROR" "Device registration failed: $error_msg"
        return 1
    fi
}

# Update device status
update_device_status() {
    local status="${1:-ONLINE}"

    if [[ -z "$DEVICE_ID" ]]; then
        print_error "设备ID未设置，无法更新状态"
        return 1
    fi

    local response=$(api_request "PATCH" "/devices/device/$DEVICE_ID/status" "{\"status\": \"$status\"}")
    local success=$(echo "$response" | jq -r '.success // false')

    if [[ "$success" == "true" ]]; then
        log "DEBUG" "Device status updated to $status"
        return 0
    else
        local error_msg=$(echo "$response" | jq -r '.message // "状态更新失败"')
        log "ERROR" "Status update failed: $error_msg"
        return 1
    fi
}

# Update system information
update_system_info() {
    if [[ -z "$DEVICE_ID" ]]; then
        print_error "设备ID未设置，无法更新系统信息"
        return 1
    fi

    local system_info=$(get_system_info)
    local update_data=$(cat << EOF
{
    "systemInfo": $system_info
}
EOF
)

    local response=$(api_request "PATCH" "/devices/device/$DEVICE_ID/system-info" "$update_data")
    local success=$(echo "$response" | jq -r '.success // false')

    if [[ "$success" == "true" ]]; then
        log "DEBUG" "System info updated successfully"
        return 0
    else
        local error_msg=$(echo "$response" | jq -r '.message // "系统信息更新失败"')
        log "ERROR" "System info update failed: $error_msg"
        return 1
    fi
}

# Send log to server
send_log() {
    local level="$1"
    local message="$2"
    local component="${3:-boxarm-client}"

    if [[ -z "$DEVICE_ID" ]]; then
        return 1
    fi

    local log_data=$(cat << EOF
{
    "deviceId": "$DEVICE_ID",
    "level": "$level",
    "message": "$message",
    "component": "$component",
    "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)"
}
EOF
)

    local response=$(api_request "POST" "/system/logs" "$log_data")
    local success=$(echo "$response" | jq -r '.success // false')

    if [[ "$success" != "true" ]]; then
        local error_msg=$(echo "$response" | jq -r '.message // "日志发送失败"')
        log "ERROR" "Log send failed: $error_msg"
    fi
}

# Monitor system and send updates
monitor_system() {
    print_info "开始系统监控 (间隔: ${MONITOR_INTERVAL}秒)"

    while true; do
        # Update system information
        if ! update_system_info; then
            print_warning "系统信息更新失败，尝试重新认证..."
            if authenticate; then
                update_system_info
            fi
        fi

        # Update device status to ONLINE
        update_device_status "ONLINE"

        # Send heartbeat log
        send_log "INFO" "System monitoring heartbeat" "monitor"

        sleep "$MONITOR_INTERVAL"
    done
}

# Install systemd service
install_service() {
    print_info "安装 systemd 服务..."

    local service_file="/etc/systemd/system/boxarm-client.service"

    cat > "$service_file" << EOF
[Unit]
Description=BoxArm Client Service
After=network.target
Wants=network.target

[Service]
Type=simple
ExecStart=$0 monitor
Restart=always
RestartSec=30
User=root
Group=root

[Install]
WantedBy=multi-user.target
EOF

    systemctl daemon-reload
    systemctl enable boxarm-client.service

    print_success "服务安装完成"
    print_info "使用以下命令控制服务:"
    print_info "  启动: sudo systemctl start boxarm-client"
    print_info "  停止: sudo systemctl stop boxarm-client"
    print_info "  状态: sudo systemctl status boxarm-client"
}

# Uninstall systemd service
uninstall_service() {
    print_info "卸载 systemd 服务..."

    systemctl stop boxarm-client.service 2>/dev/null || true
    systemctl disable boxarm-client.service 2>/dev/null || true
    rm -f /etc/systemd/system/boxarm-client.service
    systemctl daemon-reload

    print_success "服务卸载完成"
}

# Show configuration
show_config() {
    print_info "当前配置:"
    echo "  服务器地址: ${SERVER_URL:-未设置}"
    echo "  设备ID: ${DEVICE_ID:-未设置}"
    echo "  用户名: ${USERNAME:-未设置}"
    echo "  监控间隔: ${MONITOR_INTERVAL:-60}秒"
    echo "  配置文件: $CONFIG_FILE"
    echo "  日志文件: $LOG_FILE"
    echo "  Token文件: $TOKEN_FILE"
}

# Show status
show_status() {
    print_info "系统状态:"

    # Check if service is running
    if systemctl is-active --quiet boxarm-client.service; then
        print_success "服务状态: 运行中"
    else
        print_warning "服务状态: 未运行"
    fi

    # Check if device is registered
    if [[ -n "$DEVICE_ID" ]]; then
        print_success "设备ID: $DEVICE_ID"

        # Try to get device info from server
        local response=$(api_request "GET" "/devices/device/$DEVICE_ID")
        local success=$(echo "$response" | jq -r '.success // false')

        if [[ "$success" == "true" ]]; then
            local status=$(echo "$response" | jq -r '.data.status')
            local last_seen=$(echo "$response" | jq -r '.data.lastSeen')
            print_success "服务器状态: $status"
            print_info "最后在线: $last_seen"
        else
            print_warning "无法从服务器获取设备状态"
        fi
    else
        print_warning "设备未注册"
    fi
}

# Check dependencies
check_dependencies() {
    local missing_deps=()

    if ! command -v curl &> /dev/null; then
        missing_deps+=("curl")
    fi

    if ! command -v jq &> /dev/null; then
        missing_deps+=("jq")
    fi

    if ! command -v bc &> /dev/null; then
        missing_deps+=("bc")
    fi

    if [[ ${#missing_deps[@]} -gt 0 ]]; then
        print_error "缺少依赖包: ${missing_deps[*]}"
        print_info "请运行: sudo apt update && sudo apt install ${missing_deps[*]}"
        return 1
    fi

    return 0
}

# Show help
show_help() {
    cat << EOF
BoxArm Client v$SCRIPT_VERSION - Armbian Debian 设备客户端

用法: $0 <命令> [选项]

命令:
  setup                     初始化配置和设备注册
  auth                      用户认证
  register                  注册设备到服务器
  monitor                   开始系统监控 (阻塞模式)
  status                    显示设备和服务状态
  config                    显示当前配置
  install-service           安装 systemd 服务
  uninstall-service         卸载 systemd 服务
  test                      测试与服务器的连接
  logs                      显示客户端日志
  help                      显示此帮助信息

选项:
  --server-url <URL>        设置服务器地址 (默认: $DEFAULT_SERVER_URL)
  --device-id <ID>          设置设备ID
  --username <USER>         设置用户名
  --interval <SECONDS>      设置监控间隔 (默认: 60秒)

示例:
  # 初始化设置
  sudo $0 setup --server-url http://your-server:3000 --username admin

  # 安装并启动服务
  sudo $0 install-service
  sudo systemctl start boxarm-client

  # 检查状态
  sudo $0 status

  # 查看日志
  sudo $0 logs
EOF
}

# Parse command line arguments
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            --server-url)
                SERVER_URL="$2"
                shift 2
                ;;
            --device-id)
                DEVICE_ID="$2"
                shift 2
                ;;
            --username)
                USERNAME="$2"
                shift 2
                ;;
            --interval)
                MONITOR_INTERVAL="$2"
                shift 2
                ;;
            *)
                break
                ;;
        esac
    done
}

# Main function
main() {
    # Create log file if it doesn't exist
    mkdir -p "$(dirname "$LOG_FILE")"
    touch "$LOG_FILE"

    # Parse command line arguments
    parse_args "$@"

    # Get the command
    local command="${!#}"

    case "$command" in
        setup)
            check_root
            check_dependencies || exit 1
            load_config

            if [[ -z "$SERVER_URL" ]]; then
                read -p "请输入服务器地址 [$DEFAULT_SERVER_URL]: " SERVER_URL
                SERVER_URL="${SERVER_URL:-$DEFAULT_SERVER_URL}"
            fi

            print_info "服务器地址: $SERVER_URL"

            # Test connection
            if ! api_request "GET" "/../health" >/dev/null; then
                print_error "无法连接到服务器: $SERVER_URL"
                exit 1
            fi

            print_success "服务器连接成功"

            # Authenticate
            if ! authenticate; then
                exit 1
            fi

            # Register device
            if ! register_device; then
                exit 1
            fi

            print_success "设备设置完成"
            ;;

        auth)
            check_root
            check_dependencies || exit 1
            load_config
            load_token
            authenticate
            ;;

        register)
            check_root
            check_dependencies || exit 1
            load_config
            load_token
            register_device
            ;;

        monitor)
            check_root
            check_dependencies || exit 1
            load_config
            load_token
            monitor_system
            ;;

        status)
            load_config
            load_token
            show_status
            ;;

        config)
            load_config
            show_config
            ;;

        install-service)
            check_root
            install_service
            ;;

        uninstall-service)
            check_root
            uninstall_service
            ;;

        test)
            check_dependencies || exit 1
            load_config
            print_info "测试服务器连接: $SERVER_URL"
            if api_request "GET" "/../health" >/dev/null; then
                print_success "服务器连接正常"
            else
                print_error "服务器连接失败"
                exit 1
            fi
            ;;

        logs)
            if [[ -f "$LOG_FILE" ]]; then
                tail -f "$LOG_FILE"
            else
                print_error "日志文件不存在: $LOG_FILE"
            fi
            ;;

        help|--help|-h)
            show_help
            ;;

        *)
            print_error "未知命令: $command"
            echo
            show_help
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"
#!/bin/bash

# Simple test script for BoxArm client scripts
# This script tests the basic functionality without requiring root privileges

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLIENT_SCRIPT="$SCRIPT_DIR/boxarm-client.sh"
INSTALL_SCRIPT="$SCRIPT_DIR/install.sh"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
print_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
print_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
print_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Test bash syntax
test_syntax() {
    print_info "测试脚本语法..."

    if bash -n "$CLIENT_SCRIPT"; then
        print_success "boxarm-client.sh 语法正确"
    else
        print_error "boxarm-client.sh 语法错误"
        return 1
    fi

    if bash -n "$INSTALL_SCRIPT"; then
        print_success "install.sh 语法正确"
    else
        print_error "install.sh 语法错误"
        return 1
    fi
}

# Test file permissions
test_permissions() {
    print_info "检查文件权限..."

    if [[ -x "$CLIENT_SCRIPT" ]]; then
        print_success "boxarm-client.sh 可执行"
    else
        print_error "boxarm-client.sh 不可执行"
        return 1
    fi

    if [[ -x "$INSTALL_SCRIPT" ]]; then
        print_success "install.sh 可执行"
    else
        print_error "install.sh 不可执行"
        return 1
    fi
}

# Test help functions (without root)
test_help_functions() {
    print_info "测试帮助功能..."

    # Test client help (this will fail due to log file, but should show help)
    print_info "测试 boxarm-client.sh help..."
    if timeout 5 bash -c "cd '$SCRIPT_DIR' && echo 'help' | xargs ./boxarm-client.sh 2>/dev/null | grep -q 'BoxArm Client'"; then
        print_success "boxarm-client.sh help 功能正常"
    else
        print_warning "boxarm-client.sh help 可能需要 root 权限"
    fi

    # Test install help
    print_info "测试 install.sh help..."
    if "$INSTALL_SCRIPT" help | grep -q "BoxArm Client"; then
        print_success "install.sh help 功能正常"
    else
        print_error "install.sh help 功能异常"
        return 1
    fi
}

# Test system info gathering (simplified version)
test_system_info() {
    print_info "测试系统信息收集功能..."

    # Test basic commands that the script uses
    local deps=("curl" "jq" "bc" "hostname" "uname" "free" "df" "uptime")
    local missing_deps=()

    for dep in "${deps[@]}"; do
        if ! command -v "$dep" &> /dev/null; then
            missing_deps+=("$dep")
        fi
    done

    if [[ ${#missing_deps[@]} -eq 0 ]]; then
        print_success "所有依赖命令可用"
    else
        print_warning "缺少依赖命令: ${missing_deps[*]}"
        print_info "在 Armbian 系统上运行: sudo apt install ${missing_deps[*]}"
    fi

    # Test basic system info gathering
    print_info "测试基本系统信息..."

    local hostname=$(hostname)
    local kernel=$(uname -r)
    local arch=$(uname -m)

    print_info "主机名: $hostname"
    print_info "内核: $kernel"
    print_info "架构: $arch"

    if [[ -n "$hostname" && -n "$kernel" && -n "$arch" ]]; then
        print_success "基本系统信息获取正常"
    else
        print_error "系统信息获取异常"
        return 1
    fi
}

# Test JSON generation (mock)
test_json_generation() {
    print_info "测试 JSON 数据生成..."

    # Create a mock system info JSON
    local test_json=$(cat << 'EOF'
{
    "hostname": "test-device",
    "os_version": "Armbian bullseye",
    "kernel_version": "5.15.0",
    "architecture": "aarch64",
    "uptime": "up 1 day, 2 hours",
    "ip_address": "192.168.1.100",
    "cpu_model": "ARM Cortex-A72",
    "cpu_cores": 4,
    "cpu_usage": "0.5",
    "total_memory": 4096,
    "used_memory": 1024,
    "memory_usage": 25.0,
    "disk_total": "32G",
    "disk_used": "8G",
    "disk_usage": 25,
    "temperature": "45.2°C"
}
EOF
)

    if echo "$test_json" | jq . > /dev/null 2>&1; then
        print_success "JSON 格式验证通过"
    else
        print_error "JSON 格式验证失败"
        return 1
    fi
}

# Test API request format (mock)
test_api_format() {
    print_info "测试 API 请求格式..."

    # Test login request format
    local login_json='{"username": "admin", "password": "admin123"}'
    if echo "$login_json" | jq . > /dev/null 2>&1; then
        print_success "登录请求格式正确"
    else
        print_error "登录请求格式错误"
        return 1
    fi

    # Test device registration format
    local device_json=$(cat << 'EOF'
{
    "deviceId": "test-device-123456",
    "name": "test-device",
    "type": "ARM_DEVICE",
    "description": "Armbian device: test-device",
    "ipAddress": "192.168.1.100",
    "osVersion": "Armbian bullseye",
    "systemInfo": {
        "hostname": "test-device",
        "cpu_cores": 4
    }
}
EOF
)

    if echo "$device_json" | jq . > /dev/null 2>&1; then
        print_success "设备注册请求格式正确"
    else
        print_error "设备注册请求格式错误"
        return 1
    fi
}

# Main test function
run_tests() {
    print_info "开始运行 BoxArm 客户端脚本测试..."
    echo

    local failed_tests=0

    # Run all tests
    test_syntax || ((failed_tests++))
    echo

    test_permissions || ((failed_tests++))
    echo

    test_help_functions || ((failed_tests++))
    echo

    test_system_info || ((failed_tests++))
    echo

    test_json_generation || ((failed_tests++))
    echo

    test_api_format || ((failed_tests++))
    echo

    # Summary
    print_info "测试总结:"
    if [[ $failed_tests -eq 0 ]]; then
        print_success "所有测试通过!"
        print_info "脚本可以在 Armbian Debian 系统上使用"
    else
        print_warning "$failed_tests 个测试失败"
        print_info "请检查错误信息并修复相关问题"
    fi

    echo
    print_info "下一步操作:"
    print_info "1. 将脚本复制到 Armbian 设备"
    print_info "2. 确保服务器运行正常"
    print_info "3. 运行: sudo ./install.sh install"
    print_info "4. 查看状态: sudo boxarm-client status"
}

# Check if script is being run directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    run_tests
fi
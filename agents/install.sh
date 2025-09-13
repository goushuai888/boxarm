#!/bin/bash

# BoxArm Client Installation Script for Armbian Debian
# Quick installation and setup script

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLIENT_SCRIPT="$SCRIPT_DIR/boxarm-client.sh"
INSTALL_DIR="/usr/local/bin"
INSTALLED_CLIENT="$INSTALL_DIR/boxarm-client"

print_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
print_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
print_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
print_error() { echo -e "${RED}[ERROR]${NC} $1"; }

check_root() {
    if [[ $EUID -ne 0 ]]; then
        print_error "此脚本需要以 root 权限运行"
        print_info "请使用: sudo $0 $*"
        exit 1
    fi
}

install_dependencies() {
    print_info "安装依赖包..."

    # Update package list
    apt update || {
        print_error "无法更新软件包列表"
        exit 1
    }

    # Install required packages
    apt install -y curl jq bc || {
        print_error "无法安装依赖包"
        exit 1
    }

    print_success "依赖包安装完成"
}

install_client() {
    print_info "安装 BoxArm 客户端..."

    if [[ ! -f "$CLIENT_SCRIPT" ]]; then
        print_error "客户端脚本不存在: $CLIENT_SCRIPT"
        exit 1
    fi

    # Copy client script to system directory
    cp "$CLIENT_SCRIPT" "$INSTALLED_CLIENT"
    chmod +x "$INSTALLED_CLIENT"

    print_success "客户端安装到: $INSTALLED_CLIENT"
}

setup_client() {
    print_info "配置 BoxArm 客户端..."

    # Get server URL from user
    local server_url
    read -p "请输入服务器地址 [http://localhost:3000]: " server_url
    server_url="${server_url:-http://localhost:3000}"

    # Get username
    local username
    read -p "请输入用户名 [admin]: " username
    username="${username:-admin}"

    # Setup the client
    "$INSTALLED_CLIENT" setup --server-url "$server_url" --username "$username" || {
        print_error "客户端设置失败"
        return 1
    }

    print_success "客户端配置完成"
}

install_service() {
    print_info "安装系统服务..."

    "$INSTALLED_CLIENT" install-service || {
        print_error "服务安装失败"
        return 1
    }

    print_success "系统服务安装完成"
}

start_service() {
    print_info "启动 BoxArm 客户端服务..."

    systemctl start boxarm-client.service || {
        print_error "服务启动失败"
        return 1
    }

    systemctl enable boxarm-client.service || {
        print_warning "无法设置服务自启动"
    }

    print_success "服务启动成功"
}

show_status() {
    print_info "检查服务状态..."

    echo
    echo "=== 服务状态 ==="
    systemctl status boxarm-client.service --no-pager || true

    echo
    echo "=== 客户端状态 ==="
    "$INSTALLED_CLIENT" status || true

    echo
    echo "=== 实用命令 ==="
    echo "  查看状态: sudo boxarm-client status"
    echo "  查看日志: sudo boxarm-client logs"
    echo "  停止服务: sudo systemctl stop boxarm-client"
    echo "  启动服务: sudo systemctl start boxarm-client"
    echo "  重启服务: sudo systemctl restart boxarm-client"
    echo "  查看服务状态: sudo systemctl status boxarm-client"
    echo "  卸载服务: sudo boxarm-client uninstall-service"
}

uninstall() {
    print_info "卸载 BoxArm 客户端..."

    # Stop and remove service
    if [[ -f "$INSTALLED_CLIENT" ]]; then
        "$INSTALLED_CLIENT" uninstall-service 2>/dev/null || true
    fi

    # Remove client script
    rm -f "$INSTALLED_CLIENT"

    # Remove configuration files
    read -p "是否删除配置文件? [y/N]: " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        rm -rf /etc/boxarm
        print_info "配置文件已删除"
    fi

    print_success "BoxArm 客户端已卸载"
}

show_help() {
    cat << EOF
BoxArm Client 安装脚本 - Armbian Debian 系统

用法: $0 <命令>

命令:
  install     完整安装 (依赖 + 客户端 + 配置 + 服务)
  deps        仅安装依赖包
  client      仅安装客户端脚本
  setup       仅配置客户端
  service     仅安装系统服务
  start       启动服务
  status      显示状态信息
  uninstall   卸载客户端
  help        显示此帮助信息

示例:
  # 完整安装
  sudo $0 install

  # 仅安装依赖
  sudo $0 deps

  # 查看状态
  sudo $0 status

  # 卸载
  sudo $0 uninstall
EOF
}

main() {
    local command="${1:-help}"

    case "$command" in
        install)
            check_root
            print_info "开始完整安装 BoxArm 客户端..."
            install_dependencies
            install_client
            setup_client
            install_service
            start_service
            show_status
            print_success "BoxArm 客户端安装完成!"
            ;;

        deps)
            check_root
            install_dependencies
            ;;

        client)
            check_root
            install_client
            ;;

        setup)
            check_root
            setup_client
            ;;

        service)
            check_root
            install_service
            ;;

        start)
            check_root
            start_service
            ;;

        status)
            show_status
            ;;

        uninstall)
            check_root
            uninstall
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

main "$@"
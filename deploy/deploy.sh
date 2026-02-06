#!/usr/bin/env bash
# ============================================================================
# AI Town 服务器部署脚本
# AI Town Server Deployment Script
#
# 目标服务器: 8.219.100.167
# 部署方式: Docker Compose
#
# 使用方法 / Usage:
#   # 1. 确保你有服务器的 SSH 访问权限
#   # 2. 在本地项目根目录运行:
#   chmod +x deploy/deploy.sh
#   ./deploy/deploy.sh
#
# 前提条件 / Prerequisites:
#   - SSH 访问 root@8.219.100.167
#   - 服务器已安装 Docker 和 Docker Compose
#   - 服务器已安装 Nginx
# ============================================================================

set -e

# ---- 配置 / Configuration ----
SERVER_IP="8.219.100.167"
SERVER_USER="root"
SSH_PORT=2222
REMOTE_DIR="/opt/ai-town"
WEB_ROOT="/var/www/html"
PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "========================================"
echo " AI Town 部署到 $SERVER_IP"
echo "========================================"
echo ""

# ---- 函数定义 ----
ssh_cmd() {
  ssh -o StrictHostKeyChecking=no -p $SSH_PORT "$SERVER_USER@$SERVER_IP" "$@"
}

scp_cmd() {
  scp -o StrictHostKeyChecking=no -P $SSH_PORT "$@"
}

# ---- Step 1: 检查 SSH 连接 ----
echo "Step 1: 检查 SSH 连接..."
if ssh_cmd "echo 'SSH OK'" 2>/dev/null; then
  echo -e "${GREEN}[OK]${NC} SSH 连接成功"
else
  echo -e "${RED}[FAIL]${NC} 无法 SSH 连接到 $SERVER_IP"
  echo "请确认:"
  echo "  1. SSH 密钥已配置 (ssh-copy-id $SERVER_USER@$SERVER_IP)"
  echo "  2. 服务器 SSH 端口 ($SSH_PORT) 已开放"
  echo "  3. 安全组规则允许你的 IP 访问"
  echo ""
  echo "可以修改此脚本顶部的 SSH_PORT 和 SERVER_USER 变量"
  exit 1
fi
echo ""

# ---- Step 2: 检查服务器环境 ----
echo "Step 2: 检查服务器环境..."
ssh_cmd "docker --version" 2>/dev/null || {
  echo -e "${YELLOW}[WARN]${NC} Docker 未安装，正在安装..."
  ssh_cmd "curl -fsSL https://get.docker.com | sh"
}
echo -e "${GREEN}[OK]${NC} Docker 已就绪"

ssh_cmd "docker compose version" 2>/dev/null || ssh_cmd "docker-compose --version" 2>/dev/null || {
  echo -e "${YELLOW}[WARN]${NC} Docker Compose 未安装，正在安装..."
  ssh_cmd "apt-get update && apt-get install -y docker-compose-plugin"
}
echo -e "${GREEN}[OK]${NC} Docker Compose 已就绪"

ssh_cmd "nginx -v" 2>/dev/null || {
  echo -e "${YELLOW}[WARN]${NC} Nginx 未安装，正在安装..."
  ssh_cmd "apt-get update && apt-get install -y nginx"
}
echo -e "${GREEN}[OK]${NC} Nginx 已就绪"
echo ""

# ---- Step 3: 上传项目文件 ----
echo "Step 3: 上传 AI Town 项目文件..."
ssh_cmd "mkdir -p $REMOTE_DIR"

# 使用 rsync 如果可用，否则用 scp
if command -v rsync &> /dev/null; then
  rsync -avz --exclude 'node_modules' --exclude '.git' --exclude 'dist' \
    -e "ssh -o StrictHostKeyChecking=no -p $SSH_PORT" \
    "$PROJECT_DIR/" "$SERVER_USER@$SERVER_IP:$REMOTE_DIR/"
else
  echo "  使用 tar + scp 传输（无 rsync）..."
  cd "$PROJECT_DIR"
  tar czf /tmp/ai-town-deploy.tar.gz \
    --exclude='node_modules' --exclude='.git' --exclude='dist' .
  scp_cmd /tmp/ai-town-deploy.tar.gz "$SERVER_USER@$SERVER_IP:/tmp/"
  ssh_cmd "cd $REMOTE_DIR && tar xzf /tmp/ai-town-deploy.tar.gz && rm /tmp/ai-town-deploy.tar.gz"
  rm -f /tmp/ai-town-deploy.tar.gz
fi
echo -e "${GREEN}[OK]${NC} 项目文件已上传"
echo ""

# ---- Step 4: 更新服务器首页 ----
echo "Step 4: 更新服务器首页（增加 AI Town 入口）..."
# 备份原始首页
ssh_cmd "cp $WEB_ROOT/index.html $WEB_ROOT/index.html.bak.$(date +%Y%m%d%H%M%S) 2>/dev/null || true"
scp_cmd "$PROJECT_DIR/deploy/server-homepage/index.html" "$SERVER_USER@$SERVER_IP:$WEB_ROOT/index.html"
scp_cmd "$PROJECT_DIR/deploy/server-homepage/css/style.css" "$SERVER_USER@$SERVER_IP:$WEB_ROOT/css/style.css"
echo -e "${GREEN}[OK]${NC} 首页已更新"
echo ""

# ---- Step 5: 配置 Nginx ----
echo "Step 5: 配置 Nginx 反向代理..."
scp_cmd "$PROJECT_DIR/deploy/nginx-aitown.conf" "$SERVER_USER@$SERVER_IP:/tmp/nginx-aitown.conf"

# 检查是否已有 AI Town 的 Nginx 配置
ssh_cmd "
  NGINX_CONF=\$(nginx -t 2>&1 | grep -oP '/etc/nginx/[^ ]+' | head -1 || echo '/etc/nginx/nginx.conf')
  SITES_DIR='/etc/nginx/sites-available'
  DEFAULT_CONF='\$SITES_DIR/default'

  # 尝试将配置加入到 default site 或 conf.d
  if [ -f \"\$DEFAULT_CONF\" ]; then
    if ! grep -q 'ai-town' \"\$DEFAULT_CONF\" 2>/dev/null; then
      # 在 server block 的最后一个 } 之前插入 AI Town 配置
      cp \"\$DEFAULT_CONF\" \"\$DEFAULT_CONF.bak\"
      # 将 ai-town location block 添加到 conf.d
      cp /tmp/nginx-aitown.conf /etc/nginx/conf.d/aitown.conf
      echo 'Added AI Town config to conf.d'
    else
      echo 'AI Town config already exists'
    fi
  else
    cp /tmp/nginx-aitown.conf /etc/nginx/conf.d/aitown.conf
    echo 'Added AI Town config to conf.d'
  fi

  nginx -t && systemctl reload nginx
"
echo -e "${GREEN}[OK]${NC} Nginx 已配置并重载"
echo ""

# ---- Step 6: 启动 Docker 容器 ----
echo "Step 6: 启动 AI Town Docker 容器..."
ssh_cmd "
  cd $REMOTE_DIR
  docker compose down 2>/dev/null || true
  docker compose up -d --build
"
echo -e "${GREEN}[OK]${NC} Docker 容器已启动"
echo ""

# ---- Step 7: 等待并验证 ----
echo "Step 7: 等待服务启动..."
sleep 10
ssh_cmd "docker compose -f $REMOTE_DIR/docker-compose.yml ps"
echo ""

# 验证
echo "验证部署..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 10 "http://$SERVER_IP/" 2>/dev/null || echo "000")
if [ "$HTTP_CODE" = "200" ]; then
  echo -e "${GREEN}[OK]${NC} 首页可访问 (HTTP $HTTP_CODE)"
else
  echo -e "${YELLOW}[WARN]${NC} 首页返回 HTTP $HTTP_CODE"
fi

echo ""
echo "========================================"
echo -e "${GREEN} 部署完成!${NC}"
echo "========================================"
echo ""
echo "访问地址:"
echo "  首页:     http://$SERVER_IP/"
echo "  AI Town:  http://$SERVER_IP/ai-town/"
echo "  Dashboard: http://$SERVER_IP:6791/ (如开放端口)"
echo ""
echo "管理命令 (在服务器上运行):"
echo "  查看状态:  cd $REMOTE_DIR && docker compose ps"
echo "  查看日志:  cd $REMOTE_DIR && docker compose logs -f"
echo "  重启服务:  cd $REMOTE_DIR && docker compose restart"
echo "  停止服务:  cd $REMOTE_DIR && docker compose down"
echo ""

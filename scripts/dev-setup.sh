#!/usr/bin/env bash
# ============================================================================
# AI Town 二次开发环境设置脚本
# AI Town Secondary Development Environment Setup Script
#
# 使用方法 / Usage:
#   chmod +x scripts/dev-setup.sh
#   ./scripts/dev-setup.sh
# ============================================================================

set -e

echo "========================================"
echo " AI Town 二次开发环境设置"
echo " AI Town Dev Environment Setup"
echo "========================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查 Node.js
check_node() {
  if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}[OK]${NC} Node.js: $NODE_VERSION"
  else
    echo -e "${RED}[MISSING]${NC} Node.js is not installed"
    echo "  Install from: https://nodejs.org/"
    exit 1
  fi
}

# 检查 npm
check_npm() {
  if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}[OK]${NC} npm: $NPM_VERSION"
  else
    echo -e "${RED}[MISSING]${NC} npm is not installed"
    exit 1
  fi
}

# 检查 Ollama (可选)
check_ollama() {
  if command -v ollama &> /dev/null; then
    echo -e "${GREEN}[OK]${NC} Ollama: installed"
    # 检查模型
    if ollama list 2>/dev/null | grep -q "llama3"; then
      echo -e "${GREEN}[OK]${NC} Ollama model: llama3"
    else
      echo -e "${YELLOW}[WARN]${NC} Ollama model 'llama3' not found"
      echo "  Run: ollama pull llama3"
    fi
    if ollama list 2>/dev/null | grep -q "mxbai-embed-large"; then
      echo -e "${GREEN}[OK]${NC} Ollama model: mxbai-embed-large"
    else
      echo -e "${YELLOW}[WARN]${NC} Ollama model 'mxbai-embed-large' not found"
      echo "  Run: ollama pull mxbai-embed-large"
    fi
  else
    echo -e "${YELLOW}[WARN]${NC} Ollama not installed (needed for local LLM)"
    echo "  Install from: https://ollama.com/"
    echo "  Or use OpenAI/Together.ai instead"
  fi
}

# 主要设置流程
echo "1. 检查依赖 / Checking dependencies..."
echo "----------------------------------------"
check_node
check_npm
check_ollama
echo ""

echo "2. 安装项目依赖 / Installing project dependencies..."
echo "----------------------------------------"
npm install
echo ""

echo "3. 检查 TypeScript 编译 / Checking TypeScript compilation..."
echo "----------------------------------------"
npx tsc --noEmit 2>&1 || {
  echo -e "${YELLOW}[WARN]${NC} TypeScript has some type errors (this may be expected)"
}
echo ""

echo "4. 检查 ESLint / Running ESLint..."
echo "----------------------------------------"
npm run lint 2>&1 || {
  echo -e "${YELLOW}[WARN]${NC} ESLint found some issues"
}
echo ""

echo "========================================"
echo -e "${GREEN} 环境设置完成！/ Setup complete!${NC}"
echo "========================================"
echo ""
echo "后续步骤 / Next steps:"
echo "  1. 配置 LLM 提供者 (查看 dev.config.ts)"
echo "     Configure LLM provider (see dev.config.ts)"
echo ""
echo "  2. 启动开发服务器:"
echo "     Start dev server: npm run dev"
echo ""
echo "  3. 自定义角色 (查看 dev.config.ts 和 data/characterFactory.ts):"
echo "     Customize characters (see dev.config.ts and data/characterFactory.ts)"
echo ""
echo "  4. 扩展 Agent 行为 (查看 convex/agent/agentBehavior.ts):"
echo "     Extend agent behavior (see convex/agent/agentBehavior.ts)"
echo ""
echo "关键文件 / Key files for secondary development:"
echo "  - dev.config.ts              -- 集中配置 / Central config"
echo "  - data/characterFactory.ts   -- 角色工厂 / Character factory"
echo "  - convex/agent/agentBehavior.ts -- 行为扩展 / Behavior extensions"
echo "  - convex/util/llmProvider.ts -- LLM 切换 / LLM switching"
echo "  - data/characters.ts         -- 角色定义 / Character definitions"
echo "  - convex/constants.ts        -- 游戏常量 / Game constants"
echo "  - convex/agent/conversation.ts -- 对话生成 / Conversation generation"
echo ""

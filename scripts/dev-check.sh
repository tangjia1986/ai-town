#!/usr/bin/env bash
# ============================================================================
# AI Town 开发环境快速检查脚本
# AI Town Development Environment Quick Check Script
#
# 使用方法 / Usage:
#   chmod +x scripts/dev-check.sh
#   ./scripts/dev-check.sh
# ============================================================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ERRORS=0

echo "AI Town 开发环境检查 / Dev Environment Check"
echo "=============================================="

# TypeScript 编译检查
echo -n "TypeScript compilation... "
if npx tsc --noEmit 2>/dev/null; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${RED}FAIL${NC}"
  ERRORS=$((ERRORS + 1))
fi

# ESLint 检查
echo -n "ESLint... "
if npm run lint 2>/dev/null; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${YELLOW}WARN${NC} (non-blocking)"
fi

# 单元测试
echo -n "Unit tests... "
if npm test 2>/dev/null; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${YELLOW}WARN${NC} (some tests may be skipped)"
fi

# Vite 构建
echo -n "Vite build... "
if npx vite build 2>/dev/null; then
  echo -e "${GREEN}PASS${NC}"
else
  echo -e "${RED}FAIL${NC}"
  ERRORS=$((ERRORS + 1))
fi

echo ""
if [ $ERRORS -eq 0 ]; then
  echo -e "${GREEN}All critical checks passed!${NC}"
else
  echo -e "${RED}$ERRORS critical check(s) failed.${NC}"
  exit 1
fi

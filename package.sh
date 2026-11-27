#!/usr/bin/env bash
# Build and verify the Mind+ V2 developer package. Requires Node.js/npm and Python 3.
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
    printf '用法：bash package.sh [输出目录]\n默认输出到项目的 artifacts/。需要 Node.js/npm 和 Python 3。\n'
    exit 0
fi
if [[ $# -gt 1 ]]; then printf '错误：最多接受一个输出目录。\n' >&2; exit 2; fi
PROJECT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
OUTPUT_DIR="${1:-$PROJECT_DIR/artifacts}"
# Resolve custom paths before changing the working directory.
for command in node npm python3; do
    if ! command -v "$command" >/dev/null 2>&1; then
        printf '错误：找不到 %s，请先安装 Node.js（含 npm）和 Python 3。\n' "$command" >&2
        exit 1
    fi
done
OUTPUT_DIR="$(python3 -c 'import os,sys; print(os.path.abspath(sys.argv[1]))' "$OUTPUT_DIR")"
cd "$PROJECT_DIR"
export npm_config_cache="$PROJECT_DIR/.npm-cache"
if [[ ! -f node_modules/webpack/bin/webpack.js ]]; then
    printf '首次运行：根据锁文件安装官方模板所需的构建依赖…\n'
    npm ci --ignore-scripts --no-audit --no-fund
fi
printf '正在构建 Mind+ V2 扩展…\n'
npm run build
npm run test:extension
python3 scripts/package.py --output-dir "$OUTPUT_DIR"
printf '\n完成。解压 ZIP 后，在 Mind+ V2「加载测试扩展」中选择包内的 config.json。\n'

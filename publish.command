#!/bin/bash
# ============================================================
#  一键发布 · Attorney Huang Tao
#  双击本文件：先本地构建检查 → 再提交 → 推送到 GitHub → Vercel 自动更新
#  全过程不需要记任何 git 命令
# ============================================================

set -o pipefail
cd "$(dirname "$0")" || { echo "无法进入项目目录"; exit 1; }

REPO="https://github.com/leohwang406-svg/myweb.git"
BRANCH="main"
TOKEN_URL="https://github.com/settings/tokens/new?scopes=repo&description=myweb-publish"

BOLD='\033[1m'; RED='\033[31m'; GREEN='\033[32m'; YELLOW='\033[33m'; BLUE='\033[34m'; NC='\033[0m'
step() { printf "\n${BLUE}${BOLD}=== %s ===${NC}\n" "$1"; }
ok()   { printf "${GREEN}✓ %s${NC}\n" "$1"; }
warn() { printf "${YELLOW}! %s${NC}\n" "$1"; }
info() { printf "  %s\n" "$1"; }
die()  { printf "\n${RED}${BOLD}✗ %s${NC}\n" "$1"; printf "\n按回车键关闭窗口…"; read -r _; exit 1; }
# 这台机器经代理访问 GitHub 偶发 Empty reply / HTTP2 framing error；用 HTTP/1.1 并自动重试 3 次
git_retry() {
  local n=1
  while [ "$n" -le 3 ]; do
    git -c http.version=HTTP/1.1 "$@" && return 0
    n=$((n + 1))
    [ "$n" -le 3 ] && sleep 1
  done
  return 1
}

printf "${BOLD}Attorney Huang Tao · 一键发布${NC}\n"
printf "项目目录：%s\n" "$PWD"

# ------------------------------------------------------------
step "0/4 检查发布环境"
# ------------------------------------------------------------
for cmd in node npm git; do
  command -v "$cmd" >/dev/null 2>&1 || die "找不到 $cmd。请确认已安装 Node.js 和 Xcode 命令行工具。"
done
info "Node $(node --version)  /  npm $(npm --version)  /  git $(git --version | awk '{print $3}')"

if [ ! -d .git ]; then
  git init -q -b "$BRANCH"
  git remote add origin "$REPO"
  ok "已初始化 git 仓库"
fi
if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "$REPO"
fi

# 提交者身份（仅写入本仓库的 .git/config，不影响其他项目）
git config user.name  >/dev/null 2>&1 || git config user.name  "leohwang406-svg"
git config user.email >/dev/null 2>&1 || git config user.email "leohwang406-svg@users.noreply.github.com"

# 使用 macOS 钥匙串保存 GitHub 凭据，只需设置一次
if [ "$(git config --local --get credential.helper)" != "osxkeychain" ]; then
  git config --local credential.helper osxkeychain
fi

# ------------------------------------------------------------
# 首次运行：引导粘贴一次 GitHub Token，之后永久免输入
# ------------------------------------------------------------
CRED=$(printf "protocol=https\nhost=github.com\n\n" | GIT_TERMINAL_PROMPT=0 git credential fill 2>/dev/null)
if ! printf '%s' "$CRED" | grep -q '^password='; then
  step "首次设置 · 只需做一次，以后双击直接发布"
  info "GitHub 现在不允许用账号密码推送，需要一次性的访问令牌（Token）。"
  info "我帮你打开生成页面，按下面三步做："
  info "  1. 页面里 Description 填 myweb-publish，Expiration 选 No expiration"
  info "  2. 勾选最上面的 repo 权限，拉到底点 Generate token"
  info "  3. 复制生成的 ghp_ 开头那串字符，回到这个窗口粘贴"
  printf "\n"
  open "$TOKEN_URL" 2>/dev/null || info "（若浏览器没自动打开，请手动访问：$TOKEN_URL）"
  printf "${BOLD}请粘贴 Token（输入时不会显示），然后按回车：${NC}"
  read -r -s TOKEN
  printf "\n"
  [ -z "$TOKEN" ] && die "没有输入 Token。重新双击本文件即可再来一次。"

  CHECK=$(curl -sS -m 20 -H "Authorization: Bearer $TOKEN" https://api.github.com/user 2>/dev/null)
  CODE=$(curl -sS -m 20 -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $TOKEN" https://api.github.com/user 2>/dev/null)
  if [ "$CODE" != "200" ]; then
    die "Token 校验失败（HTTP $CODE）。请确认勾选了 repo 权限，且复制完整。"
  fi
  GHUSER=$(printf '%s' "$CHECK" | python3 -c "import sys,json; print(json.load(sys.stdin).get('login',''))" 2>/dev/null)
  [ -z "$GHUSER" ] && GHUSER="leohwang406-svg"

  printf "protocol=https\nhost=github.com\nusername=%s\npassword=%s\n\n" "$GHUSER" "$TOKEN" \
    | git -c credential.helper=osxkeychain credential approve
  ok "Token 已存入 macOS 钥匙串（账号 $GHUSER），以后不用再输入"
  unset TOKEN CHECK CODE
fi

# ------------------------------------------------------------
step "1/4 本地构建检查（构建失败绝不推送）"
# ------------------------------------------------------------
info "正在运行 npm run build …"
# Astro 把内容缓存放在 node_modules/.astro；清一次，避免删掉文章后本地仍生成旧路由
rm -f node_modules/.astro/data-store.json
# macOS 的 mktemp 只替换模板末尾的 XXXXXX；把后缀放前面，避免留下同名字面文件
BUILD_LOG=$(mktemp /tmp/myweb-build.log.XXXXXX)
if ! npm run build > "$BUILD_LOG" 2>&1; then
  printf "\n${RED}构建输出（最后 40 行）：${NC}\n"
  tail -40 "$BUILD_LOG"
  die "本地构建失败，已立刻停止，没有提交也没有推送。修好文章或代码后再双击本文件。"
fi
ok "构建通过：$(grep -oE '[0-9]+ page\(s\) built' "$BUILD_LOG" | tail -1)"
rm -f "$BUILD_LOG"

# ------------------------------------------------------------
step "2/4 保存本次改动"
# ------------------------------------------------------------
git add -A
if git diff --cached --quiet; then
  warn "没有检测到新的改动，直接进入推送检查"
else
  DEFAULT_MSG="Publish: $(date '+%Y-%m-%d %H:%M')"
  printf "给这次更新写一句话备注（直接回车用默认「%s」）：\n" "$DEFAULT_MSG"
  read -r CUSTOM_MSG
  MSG=${CUSTOM_MSG:-$DEFAULT_MSG}
  git commit -q -m "$MSG" || die "提交失败，已停止，没有推送。"
  ok "已提交：$MSG"
  info "本次提交概况：$(git show --stat --oneline HEAD | tail -1)"
fi

# ------------------------------------------------------------
step "3/4 与 GitHub 同步"
# ------------------------------------------------------------
if ! git_retry fetch -q origin "$BRANCH" 2>/tmp/myweb-fetch.err; then
  cat /tmp/myweb-fetch.err
  die "连不上 GitHub（网络或代理问题，已自动重试 3 次）。请稍后重新双击本文件。本地提交已保存，不会丢。"
fi
if ! git_retry pull --rebase -q origin "$BRANCH" 2>/tmp/myweb-pull.err; then
  cat /tmp/myweb-pull.err
  if [ -d .git/rebase-merge ] || [ -d .git/rebase-apply ]; then
    git rebase --abort 2>/dev/null
    die "远端内容与本地改动有冲突，已安全停止（本地改动都还在）。把这段提示发给我即可。"
  fi
  die "同步时出错，已安全停止（本地提交都还在）。网络恢复后重新双击本文件即可。"
fi
ok "已与远端同步"

# ------------------------------------------------------------
step "4/4 推送到 GitHub"
# ------------------------------------------------------------
if ! git_retry push origin "$BRANCH"; then
  die "推送失败（已自动重试 3 次）。本地提交已保存，网络恢复后重新双击本文件即可。"
fi
ok "推送完成"

printf "\n${GREEN}${BOLD}全部完成。${NC}\n"
info "GitHub 已收到更新，Vercel 会自动开始部署，通常 1–2 分钟后线上生效。"
info "仓库：https://github.com/leohwang406-svg/myweb"
printf "\n按回车键关闭窗口…"
read -r _ || true
exit 0

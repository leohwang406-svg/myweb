#!/bin/bash
# ============================================================
#  网站工作台 · Attorney Huang Tao
#  双击本文件，输入数字选一件事，其余全自动。
#  不用记 git 命令，也不用回到对话里让我操作。
# ============================================================

cd "$(dirname "$0")" || { echo "无法进入项目目录"; exit 1; }

BOLD='\033[1m'; BLUE='\033[34m'; GREEN='\033[32m'; YELLOW='\033[33m'; RED='\033[31m'; NC='\033[0m'
ok()   { printf "${GREEN}✓ %s${NC}\n" "$1"; }
info() { printf "  %s\n" "$1"; }

printf "\n${BOLD}Attorney Huang Tao · 网站工作台${NC}\n"
printf "项目目录：%s\n\n" "$PWD"
printf "${BLUE}想做什么？输入数字后按回车：${NC}\n"
printf "  ${BOLD}1${NC}  写一篇新文章（自动建好文件并打开，写完自动发布）\n"
printf "  ${BOLD}2${NC}  修改网站文字（首页介绍、About、联系方式、栏目说明…）\n"
printf "  ${BOLD}3${NC}  本地预览（只看效果，不发布）\n"
printf "  ${BOLD}4${NC}  立即发布（构建检查 → 提交 → 推送 → Vercel 自动上线）\n"
printf "  ${BOLD}q${NC}  退出\n\n"
printf "请选择 [1/2/3/4/q]："
read -r CHOICE
printf "\n"

case "$CHOICE" in
  # ----------------------------------------------------------
  1)
    printf "文章标题（建议英文，会用作网址）："
    read -r TITLE
    [ -z "$TITLE" ] && { printf "${RED}没有输入标题，已取消。${NC}\n"; exit 1; }

    printf "属于哪个栏目？ 1 Family & Inheritance  2 Dispute Resolution  3 Notes from Practice\n"
    printf "选择 [1/2/3，直接回车=1]："
    read -r CAT
    case "$CAT" in
      2) CATEGORY="Dispute Resolution" ;;
      3) CATEGORY="Notes from Practice" ;;
      *) CATEGORY="Family & Inheritance" ;;
    esac

    SLUG=$(printf '%s' "$TITLE" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g' | cut -c1-60)
    [ -z "$SLUG" ] && SLUG="new-note-$(date +%Y%m%d-%H%M)"
    FILE="src/data/post/${SLUG}.md"
    if [ -e "$FILE" ]; then
      FILE="src/data/post/${SLUG}-$(date +%H%M).md"
    fi

    TITLE_YAML=$(printf '%s' "$TITLE" | sed "s/'/''/g")
    DATE=$(date -u +%Y-%m-%dT%H:%M:%SZ)
    cat > "$FILE" <<EOF
---
publishDate: ${DATE}
title: '${TITLE_YAML}'
excerpt: 'One sentence summary — shown in the article list.'
category: ${CATEGORY}
tags: []
---

<!-- 从这里开始写正文（英文）。写完保存，回到这个窗口按回车，就会自动构建并发布。 -->
EOF
    ok "已创建草稿：$FILE"
    info "栏目：$CATEGORY · 网址：/articles/$(basename "$FILE" .md)"
    open -t "$FILE" 2>/dev/null || open "$FILE"
    info "已用文本编辑器打开；把 excerpt 和正文写好并保存。"
    printf "\n${BOLD}写完保存后，按回车开始构建并发布…${NC}"
    read -r _
    exec bash ./publish.command
    ;;

  # ----------------------------------------------------------
  2)
    COPY="src/data/site-copy.ts"
    ok "打开「网站文字」文件：$COPY"
    info "只改双引号里的英文，别动逗号、括号和 <a ...> 链接标签。"
    info "站名、副标语、页脚、邮箱电话、律所地址、首页/About/Contact 文案、三大栏目说明都在这里。"
    open -t "$COPY" 2>/dev/null || open "$COPY"
    printf "\n改完保存，再双击本工作台选 ${BOLD}4${NC} 发布即可。\n"
    ;;

  # ----------------------------------------------------------
  3)
    if curl -sS -m 2 -o /dev/null http://127.0.0.1:4321/ 2>/dev/null; then
      ok "本地预览服务已在运行"
      open "http://127.0.0.1:4321/"
    else
      ok "正在启动本地预览（这个窗口保持打开，关掉窗口即停止）"
      ( sleep 4; open "http://127.0.0.1:4321/" ) &
      npm run dev -- --host 127.0.0.1 --port 4321
    fi
    ;;

  # ----------------------------------------------------------
  4)
    exec bash ./publish.command
    ;;

  q|Q)
    printf "已退出。\n"
    ;;

  *)
    printf "${YELLOW}没有这个选项，重新双击本文件即可。${NC}\n"
    ;;
esac

printf "\n按回车键关闭窗口…"
read -r _

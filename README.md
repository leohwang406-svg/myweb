# Attorney Huang Tao — 个人网站

面向在中国有跨国家事、婚姻与继承事务需求的外国读者的英文网站。基于 Astro 构建，部署在 Vercel；推送到 `main` 分支即自动上线。

**线上地址：https://cn-attorney-leohwang.com/**

内容方向：跨国家事与婚姻、中国境内遗产继承与遗产规划、家族财富与信托、资产转移与资金汇出，以及在华合同、侵权、股权争议。文章分三个栏目：Family & Inheritance、Dispute Resolution、Notes from Practice。

## 最简单的方式：桌面上的「我的网站」图标

**双击桌面上的「我的网站」图标**（暖金色的 HT 印记），浏览器会自动打开一个中文页面，之后只要填一填、点一下按钮。不用终端、不用记命令、不用碰代码。

| 想做的事 | 在打开的那个页面里 |
| --- | --- |
| 发一篇新文章 | 选 **① 写新文章** → 填标题、栏目、正文 → 点「发布这篇文章」 |
| 改网站文字 / 标题 | 选 **② 改文字 / 标题** → 改对应英文框 → 点「保存并上线」 |
| 删掉一篇文章 | 选 **③ 删除文章** → 勾选 → 再确认一次 |
| 看效果 / 网络不稳时重试 | 选 **④ 看效果 / 帮忙** |

三个动作：**双击图标 → 填内容 → 点按钮**。看到绿色「✓ 已发布」就成功了，Vercel 通常 1–2 分钟后线上生效。页面顶部的小徽章显示是否与线上同步；红色提示说明本地内容还在、没有丢失，可以点「重新发布一次」或把提示截图发到对话里。

**还有更省事的**：不想自己填，就直接在这个对话里把文章内容发给我，或说一句「把首页标题改成…」，我改好、检查好并上线。

> 桌面图标由 `tools/make-desktop-app.sh` 生成（换电脑或重装后运行一次即可）。它启动的是 `tools/console.mjs` 这个只在本机运行的页面服务，默认地址 http://127.0.0.1:4322/ ，不收集任何内容。图标留在 Dock 里表示控制台在跑；关掉它服务就停，下次双击图标重新打开。

## 图形界面在背后做了什么

每一步都会先 `npm run build` 检查本地能否正常构建，**报错立即停止，绝不会把坏版本推上线**；通过后自动 `git add` / `commit` / `fetch` / `pull --rebase` / `push` 到 `main`，Vercel 检测到推送自动部署。代理偶发抖动时脚本用 HTTP/1.1 自动重试 3 次。

写文章时会自动生成正确格式：文件名即网址，`publishDate` 取当前时间，`category` 只能是三个栏目之一，正文原样保留。输入内容会暂存在浏览器里，误关页面也不会丢。

改文字时，表单只开放 `src/data/site-copy.ts` 里的**纯文字字段**（50 项，按 6 组折叠：站名与页面大标题、搜索结果标题、首页正文、关于我、联系与文章、页脚信息），含 HTML 链接的字段和栏目名称不开放，避免误删链接或让文章从栏目里消失。没改的框不动。删除文章会先移到 `_original-backup/removed-posts-…`，随时可恢复。

## 备用方式（命令行）

不熟悉图形界面时也可用原来的脚本，它们与控制台共用同一套发布逻辑：

| 文件 | 作用 |
| --- | --- |
| `Website.command` | 终端菜单工作台：1 写文章 / 2 改文字 / 3 本地预览 / 4 发布 |
| `publish.command` | 一键发布：构建检查 → 提交 → 推送 |

## 文章格式（图形界面自动生成，可跳过）

放到 `src/data/post/`，`.md` 结尾，文件名即网址，例如 `my-new-note.md` → `/articles/my-new-note`。

```yaml
---
publishDate: 2026-12-11T00:00:00Z
title: 'Your article title'
excerpt: '一句话摘要，会显示在文章列表和首页。'
category: Family & Inheritance
tags: []
---
```

`category` 必须是这三个之一（否则文章不出现在任何栏目下）：

| 栏目 | 内容 |
| --- | --- |
| `Family & Inheritance` | 跨国家事、婚姻、继承与遗产（主方向） |
| `Dispute Resolution` | 合同、侵权、股权等在中国的争议解决 |
| `Notes from Practice` | 执业随记、阅读与写作 |

栏目名和说明在 `src/data/site-copy.ts` 的 `columns` 里统一定义。文章页由 `src/pages/articles/[slug].astro` 自动生成，不需要手工建页面。目前 `src/data/post/` 为空，页面显示「第一篇正在写」的空状态。

排版很简单：**空一行**就是另起一段，行首写 `## ` 就是小标题。

## 目录说明

| 路径 | 作用 |
| --- | --- |
| `tools/` | **图形控制台**：`console.mjs` 服务、`console.html` 界面、`make-desktop-app.sh` 桌面图标生成脚本、`app-icon.svg` 图标源文件 |
| `Website.command` / `publish.command` | 备用命令行入口 |
| `src/data/site-copy.ts` | **全站常用文字**，图形界面的「改网站文字」就是改这里 |
| `src/data/post/` | 文章正文（Markdown） |
| `src/pages/` | 首页、Services、文章列表、文章页、About、Contact |
| `src/layouts/SiteLayout.astro` | 全站框架：导航、页脚、阅读工具条 |
| `src/assets/styles/site.css` | 全部视觉样式（纸质配色、深色模式、字号调节） |
| `src/config.yaml` | 站点名称、SEO 描述、域名等 |
| `public/` | `logo.svg`、`favicon.svg`、`portrait.jpg`、`guangzhou-skyline.jpg` 等静态资源 |
| `_original-backup/` | 历次改造前的备份，**不会上传**（已在 .gitignore 中） |

## 哪些事建议在对话里说

换照片、改配色、改布局、加导航栏目、加新页面这类代码层改动，说一句最省事，我改好并帮你发布。

## 上线前待办

- `src/config.yaml` 里的站点域名目前仍是占位 `https://example.com`，上线前换成真实域名。
- `src/data/post/` 目前为空，等待发布第一篇文章。
- 确认 Vercel 已关联 `leohwang406-svg/myweb` 仓库的 `main` 分支。

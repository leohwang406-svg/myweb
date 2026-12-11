# Attorney Huang Tao — 个人网站

面向在中国有跨国家事、婚姻与继承事务需求的外国读者的英文网站。基于 Astro 构建，部署在 Vercel；推送到 `main` 分支即自动上线。

## 一句话回答：以后还要回到对话里吗？

**绝大多数不用。** 日常只需要记住一个动作：**双击 `Website.command`**，输入数字选一件事。

| 想做的事 | 怎么做 | 要回到对话吗 |
| --- | --- | --- |
| 写一篇新文章并发布 | 双击 `Website.command` → 选 **1** | 不用 |
| 改网站上的文字（站名、副标题、自我介绍、页脚、邮箱电话、地址、栏目说明） | 双击 → 选 **2** 打开文字文件改，再双击 → 选 **4** | 不用 |
| 只想看看效果，不发布 | 双击 → 选 **3** | 不用 |
| 发布已改好的任何东西 | 双击 → 选 **4**（或双击 `publish.command`） | 不用 |
| 换布局、改配色、加页面、加导航栏目、换新照片 | 在对话里说一句，我改好并帮你发布 | **要** |

最后一类涉及代码和样式，交给我最省事；前四类你自己双击就能完成，不用记 git 命令，也不用等我。

## 工作台四个选项具体做什么

**1 · 写一篇新文章**
问你标题和栏目 → 自动在 `src/data/post/` 生成带正确格式的 `.md` 草稿并用文本编辑器打开 → 你写完保存、回到窗口按回车 → 自动构建、提交、推送、上线。文件名就是网址，栏目三选一，格式不会填错。

**2 · 修改网站文字**
打开 `src/data/site-copy.ts`。里面是**纯英文文案 + 中文注释**，全站共用信息（站名、副标语、页脚、邮箱、电话、律所、地址、首页介绍、About 自我介绍、联系方式、三大栏目说明）都集中在这一个文件。只改双引号里的英文，别动逗号、括号和 `<a ...>` 链接标签；改完保存，再选 4 发布。

**3 · 本地预览**
启动本地服务并打开浏览器（http://127.0.0.1:4321/），改文件会自动刷新，不推送、不改动 GitHub。终端窗口保持打开，关掉窗口服务就停。

**4 · 立即发布**
依次做：环境检查 → `npm run build`（**报错立即停止，绝不推送**）→ 提交（问一句备注，回车用默认时间戳）→ 与 GitHub 同步 → 推送到 `main` → Vercel 自动部署，约 1–2 分钟线上生效。`publish.command` 是同一套逻辑，单独双击它等价于选 4。

> 首次发布需要粘贴一次 GitHub Token（脚本自动打开生成页面，勾选 `repo`、有效期选 `No expiration`）。Token 存进 macOS 钥匙串，**以后每次双击都是纯自动的**，不写入项目任何文件。

## 新文章的格式（选 1 会自动生成，可跳过）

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

栏目名和说明在 `src/data/site-copy.ts` 的 `columns` 里统一定义，首页和文章页共用。文章页由 `src/pages/articles/[slug].astro` 自动生成，不需要手工建页面。目前 `src/data/post/` 为空，页面显示「第一篇正在写」的空状态；放入第一个 `.md` 后对应栏目自动出现文章。

## 目录说明

| 路径 | 作用 |
| --- | --- |
| `Website.command` | **日常入口**：双击后选 1/2/3/4 |
| `publish.command` | 一键发布（等价于工作台选 4） |
| `src/data/site-copy.ts` | **全站常用文字**，改文案只改这里 |
| `src/data/post/` | 文章正文（Markdown） |
| `src/pages/` | 首页、Services、文章列表、文章页、About、Contact |
| `src/layouts/SiteLayout.astro` | 全站框架：导航、页脚、阅读工具条 |
| `src/assets/styles/site.css` | 全部视觉样式（纸质配色、深色模式、字号调节） |
| `src/config.yaml` | 站点名称、SEO 描述、域名等 |
| `src/navigation.ts` | 导航与页脚文字（模板遗留，当前导航在 SiteLayout.astro） |
| `public/` | `logo.svg`、`favicon.svg`、`portrait.jpg`、`guangzhou-skyline.jpg` 等静态资源 |
| `_original-backup/` | 历次改造前的备份，**不会上传**（已在 .gitignore 中） |

## 上线前待办

- `src/config.yaml` 里的站点域名目前仍是占位 `https://example.com`，上线前换成真实域名。
- `src/data/post/` 目前为空，等待发布第一篇文章。
- 确认 Vercel 已关联 `leohwang406-svg/myweb` 仓库的 `main` 分支。

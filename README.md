# Attorney Huang Tao — 个人网站

面向在中国有跨国家事、婚姻与继承事务需求的外国读者的英文博客。基于 Astro 构建，部署在 Vercel；推送到 `main` 分支即自动上线。

## 日常：写完文章后怎么发布

**只需要一个动作：双击项目文件夹里的 `publish.command`。**

它会自动按顺序做完，不用记任何命令：

1. 检查 Node / npm / git 是否就绪；
2. 运行 `npm run build`，**只要构建报错就立刻停止**，绝不把坏版本推上线；
3. 把所有新文章和改动提交（会问一句备注，直接回车用默认时间戳）；
4. 先与 GitHub 同步，再推送到 `main`；
5. Vercel 检测到推送后自动部署，约 1–2 分钟线上生效。

窗口会一直显示每一步结果，最后按回车关闭；出错时会明确写清原因和下一步。

> 第一次双击时，会引导你粘贴一次 GitHub Token（脚本自动打开生成页面，勾选 `repo`、有效期选 `No expiration` 即可）。Token 存进 macOS 钥匙串，**以后每次双击都是纯自动的**。

## 新文章放哪里

放在 `src/data/post/`，用 `.md` 结尾，文件名就是网址，例如
`src/data/post/my-new-note.md` → `/articles/my-new-note`。

文件开头需要这几行：

```yaml
---
publishDate: 2026-12-11T00:00:00Z
title: 'Your article title'
excerpt: '一句话摘要，会显示在文章列表和首页。'
category: Family & Inheritance
tags: []
---
```

`category` 必须是这三个之一（否则文章不会出现在任何栏目下）：

| 栏目 | 内容 |
| --- | --- |
| `Family & Inheritance` | 跨国家事、婚姻、继承与遗产（主方向） |
| `Dispute Resolution` | 合同、侵权、股权等在中国的争议解决 |
| `Notes from Practice` | 执业随记、阅读与写作 |

改完文章直接双击 `publish.command` 即可。文章列表和首页都会自动按 `publishDate` 更新。文章页由 `src/pages/articles/[slug].astro` 自动生成，不需要手工建页面。

> 目前 `src/data/post/` 是空的：示例文章已全部移入 `_original-backup/removed-posts-v4/`，网站显示「第一篇正在写」的空状态。放入第一个 `.md` 后，对应栏目会自动出现文章。

## 本地预览

双击 `publish.command` 是「发布」；只是想看效果时，在终端里：

```bash
cd ~/Downloads/myweb-main
npm run dev
```

然后打开 http://localhost:4321/ 。终端保持打开，改文件会自动刷新，`Ctrl + C` 停止。

## 目录说明

| 路径 | 作用 |
| --- | --- |
| `src/data/post/` | 文章正文（Markdown） |
| `src/pages/` | 首页、Services、文章列表、文章页、About、Contact |
| `src/layouts/SiteLayout.astro` | 全站框架：导航、页脚、站名副标题、阅读工具条脚本 |
| `src/assets/styles/site.css` | 全部视觉样式（纸质配色、深色模式、字号调节） |
| `src/config.yaml` | 站点名称、SEO 描述、域名等 |
| `src/navigation.ts` | 导航与页脚文字 |
| `public/` | logo.svg、favicon.svg、portrait.jpg、ctf-finance-centre.jpg、robots.txt 等静态资源 |
| `public/ctf-finance-centre.jpg` | 广州周大福金融中心照片，作者 xiquinhosilva，CC BY 4.0，来自 Wikimedia Commons；页面图注已署名，调整过尺寸与色调 |
| `publish.command` | 一键发布脚本 |
| `_original-backup/` | 历次改造前的备份，**不会上传**（已在 .gitignore 中） |

## 上线前待办

- `src/config.yaml` 里的站点域名目前仍是占位 `https://example.com`，上线前换成真实域名。
- `src/data/post/` 目前为空，等待发布第一篇文章。
- 确认 Vercel 已关联 `leohwang406-svg/myweb` 仓库的 `main` 分支。

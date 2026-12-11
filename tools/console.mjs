/**
 * 本地图形控制台服务 · Attorney Huang Tao
 * 双击桌面「我的网站.app」后由启动脚本拉起；零新依赖，只用 Node 内置模块。
 *
 * 提供：中文图形界面、写文章、改全站文字、查看状态、一键发布。
 * 所有发布动作都复用 publish.command（构建检查 → 提交 → 推送 → Vercel）。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.MYWEB_CONSOLE_PORT || 4322);
const DRY = process.env.MYWEB_DRY_RUN === '1'; // 仅用于开发自测：跳过真实推送
const COPY_FILE = path.join(ROOT, 'src/data/site-copy.ts');
const POST_DIR = path.join(ROOT, 'src/data/post');
const NODE_DIR = path.dirname(process.execPath);
const HTML_FILE = path.join(ROOT, 'tools/console.html');

const CATEGORIES = ['Family & Inheritance', 'Dispute Resolution', 'Notes from Practice'];

/* 允许在表单里编辑的字段。按对象分段定位，避免同名 key（title/lede/body）串位。
   含 HTML 链接的字段一律不开放编辑，防止小白误删链接标签。 */
const FIELDS = [
  { group: '全站信息', section: 'site', key: 'name', label: '网站名称', hint: '显示在每一页的页眉', multiline: false },
  { group: '全站信息', section: 'site', key: 'tagline', label: '副标语', hint: '网站名称下面那行小字', multiline: false },
  { group: '全站信息', section: 'site', key: 'footerLine', label: '页脚版权行', hint: '页面最底部的一整行', multiline: false },
  { group: '全站信息', section: 'site', key: 'email', label: '联系邮箱', hint: '联系页与页脚使用', multiline: false },
  { group: '全站信息', section: 'site', key: 'phone', label: '联系电话', hint: '', multiline: false },
  { group: '全站信息', section: 'site', key: 'firm', label: '律所名称', hint: '', multiline: false },
  { group: '全站信息', section: 'site', key: 'offices', label: '办公室城市', hint: '', multiline: false },
  { group: '全站信息', section: 'site', key: 'address', label: '办公地址', hint: '完整英文地址', multiline: true },
  { group: '全站信息', section: 'site', key: 'floors', label: '所在楼层', hint: '', multiline: false },

  { group: '首页', section: 'home', key: 'title', label: '首页大标题', hint: '进入网站看到的最大那行字', multiline: false },
  { group: '首页', section: 'home', key: 'lede', label: '首页自我介绍（第一段）', hint: '', multiline: true },
  { group: '首页', section: 'home', key: 'body', label: '首页第二段', hint: '', multiline: true },

  { group: '关于我', section: 'about', key: 'lede', label: 'About 开头自我介绍', hint: '', multiline: true },
  { group: '关于我', section: 'about', key: 'body', label: 'About 第二段', hint: '', multiline: true },
  { group: '关于我', section: 'about', key: 'educationNote', label: '学历排名说明', hint: '', multiline: true },
  { group: '关于我', section: 'about', key: 'personalNote', label: '页尾个人附记', hint: '足球与 Sevenup 那一小段', multiline: true },

  { group: '联系与文章', section: 'contact', key: 'lede', label: '联系页开场', hint: '', multiline: true },
  { group: '联系与文章', section: 'contact', key: 'reply', label: '回复承诺', hint: '', multiline: true },
  { group: '联系与文章', section: 'articles', key: 'lede', label: '文章页开场', hint: '', multiline: true },
  { group: '联系与文章', section: 'articles', key: 'status', label: '文章页状态文字', hint: '第一篇发布后可改掉', multiline: false },
];

const SECTION_MARKERS = {
  site: 'export const site = {',
  home: 'export const home = {',
  about: 'export const about = {',
  contact: 'export const contact = {',
  articles: 'export const articles = {',
};

const stripAnsi = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');

function sectionRange(text, section) {
  const start = text.indexOf(SECTION_MARKERS[section]);
  if (start < 0) return null;
  const end = text.indexOf('\n};', start);
  return end < 0 ? null : [start, end];
}

function fieldRegex(key) {
  return new RegExp(`(\\b${key}:\\s*)("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')`);
}

function unquote(raw) {
  const q = raw[0];
  const inner = raw.slice(1, -1);
  return q === '"' ? inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\') : inner.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
}

function readCopyValues() {
  const text = fs.readFileSync(COPY_FILE, 'utf8');
  const values = {};
  for (const f of FIELDS) {
    const range = sectionRange(text, f.section);
    if (!range) continue;
    const seg = text.slice(range[0], range[1]);
    const m = seg.match(fieldRegex(f.key));
    if (m) values[`${f.section}.${f.key}`] = unquote(m[2]);
  }
  return values;
}

function writeCopyValues(values) {
  let text = fs.readFileSync(COPY_FILE, 'utf8');
  let changed = 0;
  for (const f of FIELDS) {
    const id = `${f.section}.${f.key}`;
    if (!(id in values)) continue;
    const range = sectionRange(text, f.section);
    if (!range) continue;
    const seg = text.slice(range[0], range[1]);
    const m = seg.match(fieldRegex(f.key));
    if (!m) continue;
    const next = String(values[id]).replace(/\r?\n/g, ' ').trim();
    const previous = unquote(m[2]);
    if (next === previous || next === '') continue;
    const quoted = '"' + next.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
    const newSeg = seg.slice(0, m.index) + m[1] + quoted + seg.slice(m.index + m[0].length);
    text = text.slice(0, range[0]) + newSeg + text.slice(range[1]);
    changed++;
  }
  if (changed) fs.writeFileSync(COPY_FILE, text, 'utf8');
  return changed;
}

function git(...args) {
  try {
    return execFileSync('git', args, {
      cwd: ROOT,
      encoding: 'utf8',
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', PATH: `${NODE_DIR}:/usr/bin:/bin:${process.env.PATH || ''}` },
      timeout: 20000,
    }).trim();
  } catch {
    return '';
  }
}

function getStatus() {
  const local = git('rev-parse', '--short', 'HEAD');
  const remote = git('rev-parse', '--short', 'origin/main');
  const dirty = git('status', '--porcelain');
  const posts = fs.existsSync(POST_DIR) ? fs.readdirSync(POST_DIR).filter((f) => /\.(md|mdx)$/.test(f)).length : 0;
  return {
    local,
    remote,
    synced: !!local && local === remote,
    dirty: !!dirty,
    posts,
    lastCommit: git('log', '-1', '--pretty=%s'),
  };
}

function runPublish() {
  if (DRY) return Promise.resolve({ ok: true, dry: true, log: '（自测模式：已跳过真实构建与推送）' });
  return new Promise((resolve) => {
    const env = {
      ...process.env,
      PATH: `${NODE_DIR}:/usr/bin:/bin:/usr/sbin:/sbin:${process.env.PATH || ''}`,
      GIT_TERMINAL_PROMPT: '0',
    };
    const child = spawn('bash', ['./publish.command'], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (d) => (out += d.toString()));
    child.stderr.on('data', (d) => (out += d.toString()));
    const timer = setTimeout(() => child.kill('SIGTERM'), 10 * 60 * 1000);
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ ok: code === 0, code, log: stripAnsi(out).slice(-12000) });
    });
  });
}

function createArticle({ title, category, excerpt, body }) {
  const clean = String(title || '').trim();
  let slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  if (!slug) slug = `new-note-${Date.now()}`;
  let file = path.join(POST_DIR, `${slug}.md`);
  if (fs.existsSync(file)) file = path.join(POST_DIR, `${slug}-${String(Date.now()).slice(-6)}.md`);
  const q = (s) => String(s).replace(/\r?\n/g, ' ').replace(/'/g, "''").trim();
  const date = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const content =
    `---\npublishDate: ${date}\ntitle: '${q(clean)}'\n` +
    `excerpt: '${q(excerpt) || 'A note on cross-border family and inheritance matters in China.'}'\n` +
    `category: ${category}\ntags: []\n---\n\n${String(body || '').trim()}\n`;
  fs.mkdirSync(POST_DIR, { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
  return path.basename(file);
}

function send(res, code, data, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (d) => {
      raw += d;
      if (raw.length > 2 * 1024 * 1024) reject(new Error('内容过长'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('请求格式错误'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  try {
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      return send(res, 200, fs.readFileSync(HTML_FILE), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/favicon.svg') {
      return send(res, 200, fs.readFileSync(path.join(ROOT, 'public/favicon.svg')), 'image/svg+xml');
    }
    if (req.method === 'GET' && url.pathname === '/api/status') {
      return send(res, 200, getStatus());
    }
    if (req.method === 'GET' && url.pathname === '/api/copy') {
      const values = readCopyValues();
      return send(res, 200, {
        fields: FIELDS.map((f) => ({ ...f, id: `${f.section}.${f.key}`, value: values[`${f.section}.${f.key}`] ?? '' })),
      });
    }
    if (req.method === 'POST' && url.pathname === '/api/article') {
      const data = await readBody(req);
      if (!String(data.title || '').trim()) return send(res, 400, { ok: false, error: '请填写文章标题。' });
      if (!CATEGORIES.includes(data.category)) return send(res, 400, { ok: false, error: '请选择一个有效的栏目。' });
      if (!String(data.body || '').trim()) return send(res, 400, { ok: false, error: '正文还是空的，请先粘贴文章内容。' });
      const filename = createArticle(data);
      const result = await runPublish();
      return send(res, 200, { ...result, filename, url: `/articles/${filename.replace(/\.md$/, '')}` });
    }
    if (req.method === 'POST' && url.pathname === '/api/copy') {
      const data = await readBody(req);
      const changed = writeCopyValues(data.values || {});
      if (!changed) return send(res, 200, { ok: true, changed: 0, log: '文字没有变化，无需发布。' });
      const result = await runPublish();
      return send(res, 200, { ...result, changed });
    }
    if (req.method === 'POST' && url.pathname === '/api/publish') {
      return send(res, 200, await runPublish());
    }
    send(res, 404, { ok: false, error: '未找到该页面' });
  } catch (e) {
    send(res, 500, { ok: false, error: String(e && e.message ? e.message : e) });
  }
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.log(`控制台已在 ${PORT} 端口运行，直接打开浏览器即可。`);
    process.exit(0);
  }
  console.error(e);
  process.exit(1);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`我的网站控制台已就绪：http://127.0.0.1:${PORT}/`);
});

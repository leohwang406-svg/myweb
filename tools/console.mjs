/**
 * 本地图形控制台服务 · Attorney Huang Tao
 * 双击桌面「我的网站.app」后由启动脚本拉起；零新依赖，只用 Node 内置模块。
 *
 * 提供：中文图形界面、写文章、删除文章、改全站文字与标题、查看状态、一键发布。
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
const BACKUP_ROOT = path.join(ROOT, '_original-backup');
const NODE_DIR = path.dirname(process.execPath);
const HTML_FILE = path.join(ROOT, 'tools/console.html');

const CATEGORIES = ['Family & Inheritance', 'Dispute Resolution', 'Notes from Practice'];

/* 可在表单里编辑的字段。
   kind='copy'  → src/data/site-copy.ts 里的字符串
   kind='seo'   → 各页面 <SiteLayout> 的 title / description（浏览器标签与 Google 结果）
   含 <a> 链接的字段一律不开放，防止小白误删链接标签；栏目名称也不开放，
   因为它与文章 frontmatter 的 category 精确匹配，改了会让文章从栏目里消失。 */
const FIELDS = [
  // ── 网站名称与标题（默认展开） ──
  { id: 'site.name', kind: 'copy', group: '① 网站名称与页面大标题', section: 'site', key: 'name', label: '网站名称', hint: '每一页页眉显示的名字', multiline: false },
  { id: 'site.tagline', kind: 'copy', group: '① 网站名称与页面大标题', section: 'site', key: 'tagline', label: '副标语', hint: '网站名称下面那行小字', multiline: false },
  { id: 'home.title', kind: 'copy', group: '① 网站名称与页面大标题', section: 'home', key: 'title', label: '首页大标题', hint: '进入网站看到的最大那行字', multiline: false },
  { id: 'home.eyebrow', kind: 'copy', group: '① 网站名称与页面大标题', section: 'home', key: 'eyebrow', label: '首页地点小字', hint: '大标题上方，例如 Guangzhou · China', multiline: false },
  { id: 'about.title', kind: 'copy', group: '① 网站名称与页面大标题', section: 'about', key: 'title', label: 'About 页大标题', hint: '', multiline: false },
  { id: 'contact.title', kind: 'copy', group: '① 网站名称与页面大标题', section: 'contact', key: 'title', label: 'Contact 页大标题', hint: '', multiline: false },
  { id: 'articles.title', kind: 'copy', group: '① 网站名称与页面大标题', section: 'articles', key: 'title', label: 'Articles 页大标题', hint: '', multiline: false },

  // ── 搜索结果 / 浏览器标签标题 ──
  { id: 'seo.home.title', kind: 'seo', group: '② 搜索结果 / 浏览器标签标题', file: 'src/pages/index.astro', attr: 'title', label: '首页 · 搜索标题', hint: 'Google 结果与浏览器标签上显示的文字', multiline: false },
  { id: 'seo.home.description', kind: 'seo', group: '② 搜索结果 / 浏览器标签标题', file: 'src/pages/index.astro', attr: 'description', label: '首页 · 搜索描述', hint: 'Google 结果标题下面那段小字', multiline: true },
  { id: 'seo.services.title', kind: 'seo', group: '② 搜索结果 / 浏览器标签标题', file: 'src/pages/services.astro', attr: 'title', label: 'Services 页 · 搜索标题', hint: '', multiline: false },
  { id: 'seo.services.description', kind: 'seo', group: '② 搜索结果 / 浏览器标签标题', file: 'src/pages/services.astro', attr: 'description', label: 'Services 页 · 搜索描述', hint: '', multiline: true },
  { id: 'seo.about.title', kind: 'seo', group: '② 搜索结果 / 浏览器标签标题', file: 'src/pages/about.astro', attr: 'title', label: 'About 页 · 搜索标题', hint: '', multiline: false },
  { id: 'seo.about.description', kind: 'seo', group: '② 搜索结果 / 浏览器标签标题', file: 'src/pages/about.astro', attr: 'description', label: 'About 页 · 搜索描述', hint: '', multiline: true },
  { id: 'seo.contact.title', kind: 'seo', group: '② 搜索结果 / 浏览器标签标题', file: 'src/pages/contact.astro', attr: 'title', label: 'Contact 页 · 搜索标题', hint: '', multiline: false },
  { id: 'seo.contact.description', kind: 'seo', group: '② 搜索结果 / 浏览器标签标题', file: 'src/pages/contact.astro', attr: 'description', label: 'Contact 页 · 搜索描述', hint: '', multiline: true },
  { id: 'seo.articles.title', kind: 'seo', group: '② 搜索结果 / 浏览器标签标题', file: 'src/pages/articles/index.astro', attr: 'title', label: 'Articles 页 · 搜索标题', hint: '', multiline: false },

  // ── 首页正文 ──
  { id: 'home.lede', kind: 'copy', group: '③ 首页文字', section: 'home', key: 'lede', label: '首页自我介绍（第一段）', hint: '', multiline: true },
  { id: 'home.body', kind: 'copy', group: '③ 首页文字', section: 'home', key: 'body', label: '首页第二段', hint: '', multiline: true },
  { id: 'home.readingLede', kind: 'copy', group: '③ 首页文字', section: 'home', key: 'readingLede', label: '首页「What I work on」前的引导句', hint: '', multiline: true },
  { id: 'home.readingBody', kind: 'copy', group: '③ 首页文字', section: 'home', key: 'readingBody', label: '首页引导段第二段', hint: '', multiline: true },
  { id: 'home.areaNote', kind: 'copy', group: '③ 首页文字', section: 'home', key: 'areaNote', label: '「What I work on」小字说明', hint: '', multiline: false },
  { id: 'home.columnsNote', kind: 'copy', group: '③ 首页文字', section: 'home', key: 'columnsNote', label: '「The columns」小字说明', hint: '', multiline: false },
  { id: 'home.photoAlt', kind: 'copy', group: '③ 首页文字', section: 'home', key: 'photoAlt', label: '首页照片的替代文字', hint: '给视障读者与搜索引擎看的说明，不显示在页面上', multiline: false },

  // ── 关于我 ──
  { id: 'about.kicker', kind: 'copy', group: '④ 关于我', section: 'about', key: 'kicker', label: 'About 页小标签', hint: '', multiline: false },
  { id: 'about.role', kind: 'copy', group: '④ 关于我', section: 'about', key: 'role', label: '职业方向一行', hint: '姓名下方', multiline: false },
  { id: 'about.lede', kind: 'copy', group: '④ 关于我', section: 'about', key: 'lede', label: 'About 开头自我介绍', hint: '', multiline: true },
  { id: 'about.body', kind: 'copy', group: '④ 关于我', section: 'about', key: 'body', label: 'About 第二段', hint: '', multiline: true },
  { id: 'about.education', kind: 'copy', group: '④ 关于我', section: 'about', key: 'education', label: '学历', hint: '', multiline: false },
  { id: 'about.educationNote', kind: 'copy', group: '④ 关于我', section: 'about', key: 'educationNote', label: '学历排名说明', hint: '', multiline: true },
  { id: 'about.admission', kind: 'copy', group: '④ 关于我', section: 'about', key: 'admission', label: '执业证号说明', hint: '', multiline: false },
  { id: 'about.firmText2', kind: 'copy', group: '④ 关于我', section: 'about', key: 'firmText2', label: '办公室说明段落', hint: '', multiline: true },
  { id: 'about.personalNote', kind: 'copy', group: '④ 关于我', section: 'about', key: 'personalNote', label: '页尾个人附记', hint: '足球与 Sevenup 那一小段', multiline: true },

  // ── 联系与文章页 ──
  { id: 'contact.kicker', kind: 'copy', group: '⑤ 联系页与文章页', section: 'contact', key: 'kicker', label: 'Contact 页小标签', hint: '', multiline: false },
  { id: 'contact.lede', kind: 'copy', group: '⑤ 联系页与文章页', section: 'contact', key: 'lede', label: '联系页开场', hint: '', multiline: true },
  { id: 'contact.reply', kind: 'copy', group: '⑤ 联系页与文章页', section: 'contact', key: 'reply', label: '回复承诺', hint: '', multiline: true },
  { id: 'articles.kicker', kind: 'copy', group: '⑤ 联系页与文章页', section: 'articles', key: 'kicker', label: 'Articles 页小标签', hint: '', multiline: false },
  { id: 'articles.lede', kind: 'copy', group: '⑤ 联系页与文章页', section: 'articles', key: 'lede', label: '文章页开场', hint: '', multiline: true },
  { id: 'articles.status', kind: 'copy', group: '⑤ 联系页与文章页', section: 'articles', key: 'status', label: '空栏目状态文字', hint: '第一篇发布后可改掉', multiline: false },
  { id: 'articles.description', kind: 'copy', group: '⑤ 联系页与文章页', section: 'articles', key: 'description', label: 'Articles 页 · 搜索描述', hint: 'Google 结果里显示的小字', multiline: true },

  // ── 全站信息与联系方式 ──
  { id: 'site.email', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'email', label: '联系邮箱', hint: '', multiline: false },
  { id: 'site.phone', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'phone', label: '联系电话', hint: '改这里会自动同步拨号链接', multiline: false },
  { id: 'site.firm', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'firm', label: '律所名称', hint: '', multiline: false },
  { id: 'site.basedIn', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'basedIn', label: '所在城市', hint: '', multiline: false },
  { id: 'site.offices', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'offices', label: '办公室城市（完整）', hint: '', multiline: false },
  { id: 'site.officesShort', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'officesShort', label: '办公室城市（简写）', hint: '', multiline: false },
  { id: 'site.officesOther', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'officesOther', label: '其他办公室', hint: '', multiline: false },
  { id: 'site.address', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'address', label: '完整办公地址', hint: '', multiline: true },
  { id: 'site.addressShort', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'addressShort', label: '简短办公地址', hint: '', multiline: false },
  { id: 'site.floors', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'floors', label: '所在楼层', hint: '', multiline: false },
  { id: 'site.footerLine', kind: 'copy', group: '⑥ 联系方式与办公信息', section: 'site', key: 'footerLine', label: '页脚版权行', hint: '页面最底部的一整行', multiline: false },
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
  return q === '"'
    ? inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\')
    : inner.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
}

function quote(value) {
  return '"' + value.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
}

/* 在 site-copy.ts 里定位一个字符串字段 */
function locateCopyField(text, field) {
  const range = sectionRange(text, field.section);
  if (!range) return null;
  const seg = text.slice(range[0], range[1]);
  const m = seg.match(fieldRegex(field.key));
  if (!m) return null;
  return {
    start: range[0] + m.index,
    len: m[0].length,
    prefix: m[1],
    value: unquote(m[2]),
  };
}

function setCopyField(text, field, value) {
  const loc = locateCopyField(text, field);
  if (!loc) return text;
  return text.slice(0, loc.start) + loc.prefix + quote(value) + text.slice(loc.start + loc.len);
}

/* 在 <SiteLayout ...> 开标签里定位 title / description 字符串属性 */
function locateAstroField(text, attr) {
  const tag = text.match(/<SiteLayout\b[^>]*>/);
  if (!tag) return null;
  const m = tag[0].match(new RegExp(`(\\b${attr}\\s*=\\s*)("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')`));
  if (!m) return null;
  return {
    start: tag.index + m.index,
    len: m[0].length,
    prefix: m[1],
    value: unquote(m[2]),
  };
}

function setAstroField(text, attr, value) {
  const loc = locateAstroField(text, attr);
  if (!loc) return text;
  return text.slice(0, loc.start) + loc.prefix + quote(value) + text.slice(loc.start + loc.len);
}

function astroText(file) {
  return fs.readFileSync(path.join(ROOT, file), 'utf8');
}

function readAllValues() {
  const copy = fs.readFileSync(COPY_FILE, 'utf8');
  const astroCache = {};
  const values = {};
  for (const f of FIELDS) {
    if (f.kind === 'copy') {
      const loc = locateCopyField(copy, f);
      if (loc) values[f.id] = loc.value;
    } else {
      const text = astroCache[f.file] ?? (astroCache[f.file] = astroText(f.file));
      const loc = locateAstroField(text, f.attr);
      if (loc) values[f.id] = loc.value;
    }
  }
  return values;
}

function writeAllValues(values) {
  let changed = 0;
  let copy = fs.readFileSync(COPY_FILE, 'utf8');
  let copyDirty = false;

  for (const f of FIELDS.filter((x) => x.kind === 'copy')) {
    if (!(f.id in values)) continue;
    const next = String(values[f.id]).replace(/\r?\n/g, ' ').trim();
    if (!next) continue; // 不允许清空，避免把网站文字弄没
    const before = locateCopyField(copy, f);
    if (!before || before.value === next) continue;
    copy = setCopyField(copy, f, next);
    changed++;
    copyDirty = true;
  }

  // 改电话时同步 tel: 拨号链接，否则点击拨号仍是旧号码
  if ('site.phone' in values) {
    const digits = String(values['site.phone']).replace(/[^0-9+]/g, '');
    if (digits) {
      const hrefField = { section: 'site', key: 'phoneHref' };
      const before = locateCopyField(copy, hrefField);
      if (before && before.value !== `tel:${digits}`) {
        copy = setCopyField(copy, hrefField, `tel:${digits}`);
        copyDirty = true;
      }
    }
  }
  if (copyDirty) fs.writeFileSync(COPY_FILE, copy, 'utf8');

  for (const f of FIELDS.filter((x) => x.kind === 'seo')) {
    if (!(f.id in values)) continue;
    const next = String(values[f.id]).replace(/\r?\n/g, ' ').trim();
    if (!next) continue;
    const file = path.join(ROOT, f.file);
    const text = fs.readFileSync(file, 'utf8');
    const before = locateAstroField(text, f.attr);
    if (!before || before.value === next) continue;
    fs.writeFileSync(file, setAstroField(text, f.attr, next), 'utf8');
    changed++;
  }
  return changed;
}

function git(...args) {
  try {
    return execFileSync('git', args, {
      cwd: ROOT,
      encoding: 'utf8',
      env: {
        ...process.env,
        GIT_TERMINAL_PROMPT: '0',
        PATH: `${NODE_DIR}:/usr/bin:/bin:${process.env.PATH || ''}`,
      },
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
  const posts = fs.existsSync(POST_DIR)
    ? fs.readdirSync(POST_DIR).filter((f) => /\.(md|mdx)$/.test(f)).length
    : 0;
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

/* ── 文章 ── */

function postFiles() {
  if (!fs.existsSync(POST_DIR)) return [];
  return fs
    .readdirSync(POST_DIR)
    .filter((f) => /\.(md|mdx)$/.test(f))
    .sort();
}

function yamlValue(block, key) {
  const lines = block.split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(new RegExp(`^${key}:\\s*(.*)$`));
    if (!m) continue;
    let v = m[1].trim();
    if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) {
      v = unquote(v);
      if (m[1].trim().startsWith("'")) v = v.replace(/''/g, "'"); // YAML 单引号转义
    }
    return v;
  }
  return '';
}

function listPosts() {
  return postFiles().map((filename) => {
    const full = path.join(POST_DIR, filename);
    let text = '';
    try {
      text = fs.readFileSync(full, 'utf8');
    } catch {
      text = '';
    }
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const block = fm ? fm[1] : '';
    const slug = filename.replace(/\.(md|mdx)$/, '');
    return {
      filename,
      slug,
      title: yamlValue(block, 'title') || slug.replace(/-/g, ' '),
      category: yamlValue(block, 'category') || '（未分类）',
      date: yamlValue(block, 'publishDate') || '',
      url: `/articles/${slug}`,
      size: fs.statSync(full).size,
    };
  }).sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.filename.localeCompare(b.filename));
}

function safePostName(name) {
  return typeof name === 'string' && /^[A-Za-z0-9._-]+\.(md|mdx)$/.test(name) && !name.includes('..');
}

function deletePosts(filenames) {
  const names = Array.isArray(filenames) ? [...new Set(filenames)].filter(safePostName) : [];
  if (!names.length) return { ok: false, error: '没有选中有效的文章。' };
  if (names.length > 10) return { ok: false, error: '一次最多删除 10 篇，请分批操作。' };

  const existing = names.filter((n) => fs.existsSync(path.join(POST_DIR, n)));
  if (!existing.length) return { ok: false, error: '这些文章已经不在网站目录里了。' };

  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
  const backup = path.join(BACKUP_ROOT, `removed-posts-${stamp}`);
  fs.mkdirSync(backup, { recursive: true });

  let moved = 0;
  for (const name of existing) {
    const target = path.join(backup, name);
    // 同名备份已存在时加序号，绝不覆盖已有备份
    let dest = target;
    let i = 2;
    while (fs.existsSync(dest)) dest = path.join(backup, name.replace(/(\.(md|mdx))$/, `-${i++}$1`));
    fs.renameSync(path.join(POST_DIR, name), dest);
    moved++;
  }

  // Astro 内容集合缓存会记住已删除的文章，不清会继续生成旧页面
  try {
    fs.rmSync(path.join(ROOT, 'node_modules/.astro/data-store.json'), { force: true });
  } catch {}

  return { ok: true, moved, backup: path.relative(ROOT, backup), missing: names.length - existing.length };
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
    if (req.method === 'GET' && url.pathname === '/api/posts') {
      return send(res, 200, { posts: listPosts() });
    }
    if (req.method === 'GET' && url.pathname === '/api/copy') {
      const values = readAllValues();
      return send(res, 200, {
        fields: FIELDS.map((f) => ({
          id: f.id,
          group: f.group,
          label: f.label,
          hint: f.hint,
          multiline: f.multiline,
          value: values[f.id] ?? '',
        })),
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
      const changed = writeAllValues(data.values || {});
      if (!changed) return send(res, 200, { ok: true, changed: 0, log: '文字没有变化，无需发布。' });
      const result = await runPublish();
      return send(res, 200, { ...result, changed });
    }
    if (req.method === 'POST' && url.pathname === '/api/delete') {
      const data = await readBody(req);
      if (data.confirm !== true) return send(res, 400, { ok: false, error: '请先确认删除。' });
      const removed = deletePosts(data.filenames);
      if (!removed.ok) return send(res, 400, removed);
      const result = await runPublish();
      return send(res, 200, {
        ...result,
        moved: removed.moved,
        backup: removed.backup,
        // 即使推送失败，文章也已安全移出网站目录，可继续重试发布
        note: result.ok ? '' : '文章已移出网站目录，但这次上线失败；点「重新发布一次」即可继续。',
      });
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

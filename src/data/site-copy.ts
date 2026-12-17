/**
 * ============================================================
 *  网站文字 · SITE COPY
 *  双击 Website.command → 选「2 修改网站文字」会自动打开本文件。
 *
 *  规则：只改双引号 " " 里面的英文文字。
 *  不要动双引号本身、逗号、括号，也不要动 <a ...>...</a> 这种链接标签。
 *  改完保存，再双击 Website.command → 选「4 立即发布」就上线了。
 * ============================================================
 */

/* 站名、副标语、页脚、联系方式、办公信息（全站共用，改一处即可） */
export const site = {
  name: "Attorney Huang Tao",
  tagline: "Plain notes on cross-border family and estate matters in China, for readers abroad.",
  footerLine: "Chinese Lawyer in Guangzhou, Shenzhen, Shanghai and Beijing · © 2026. All Rights Reserved.",

  email: "leohwang@etrlawfirm.com",
  phone: "+86 156 0066 1857（微信 Wechat）",
  phoneHref: "tel:+8615600661857",
  firm: "ETR Law Firm",
  firmUrl: "https://www.etrlawfirm.com",
  firmLabel: "www.etrlawfirm.com",
  basedIn: "Guangzhou, China",
  offices: "34 offices in China and abroad",
  officesShort: "Guangzhou · Shenzhen · Shanghai · Beijing",
  officesOther: "Shenzhen · Shanghai · Beijing",
  address:
    "10/F, 11/F & 29/F, Chow Tai Fook Finance Centre, 6 Zhujiang East Road, Zhujiang New Town, Tianhe District, Guangzhou, Guangdong, China",
  addressShort: "Chow Tai Fook Finance Centre, 6 Zhujiang East Road, Zhujiang New Town",
  floors: "10/F · 11/F · 29/F",
};

/* 文章三大栏目：名字、说明、典型问题、以及首页上的短说明 */
export const columns = [
  {
    name: "Family & Inheritance",
    slug: "family-and-inheritance",
    note: "Cross-border marriage, divorce, inheritance of assets, and planning ahead.",
    intro:
      "Cross-border marriage and divorce, inheriting assets in China, and arranging things in advance. This is the main subject of the site and of my practice.",
    questions: [
      "Which documents will a Chinese registry ask for when a foreign national inherits property?",
      "Can a divorce agreement signed abroad deal with a flat in Guangzhou?",
      "What counts as proof of kinship when the family records are overseas?",
    ],
  },
  {
    name: "Dispute Resolution",
    slug: "dispute-resolution",
    note: "Contract, tort and shareholder disputes in China, and what a case here actually involves.",
    intro:
      "Contract, tort and shareholder disputes in China — what a case here actually involves, from evidence to enforcement, rather than how it is described in a brochure.",
    questions: [
      "What has to happen before a contract or shareholder dispute reaches a Chinese court?",
      "How is evidence made abroad admitted in a case here?",
      "Can a foreign judgment or award be enforced against assets in China?",
    ],
  },
  {
    name: "Notes from Practice",
    slug: "notes-from-practice",
    note: "Reading, writing and the slower observations that do not fit anywhere else.",
    intro:
      "Shorter observations on reading, writing and the work itself. The things that do not fit neatly into a legal answer but are worth writing down.",
    questions: [
      "Where a translation quietly changes the meaning of a document.",
      "Why the order of steps matters more than the speed of them.",
      "What I keep noticing while doing the work.",
    ],
  },
];

/* 首页 */
export const home = {
  kicker: "Introduction",
  title: "A place to make sense of the China side of things.",
  eyebrow: "Guangzhou · China",
  lede: "I'm Huang Tao, a lawyer in Guangzhou. I help people abroad deal with family, property and inheritance matters in China — in plain language, one step at a time.",
  body: "Most questions that reach me are practical ones: which documents are needed, in what order things happen, and how a Chinese asset fits into a divorce, an estate or a plan made overseas. This site is where I write down the answers I find myself giving more than once.",
  photoAlt: "Huang Tao, a lawyer in Guangzhou, in a dark suit and blue tie",

  areaNote: "The matters behind most of the questions I am asked.",
  columnsNote: "Three recurring subjects. New notes go into whichever one they honestly belong to.",
  notesEmpty:
    'The library is being written. The first notes will appear here and in the <a href="/articles">articles section</a>, grouped by the three columns above rather than by date.',
  areas: [
    {
      title: "Cross-border marriage and divorce",
      note: "Marriage, divorce and separation agreements where one party, or the assets, sit outside China.",
    },
    {
      title: "Inheritance of assets in China",
      note: "Confirming heirship, gathering the documents, and dealing with estates that include Chinese property or accounts.",
    },
    {
      title: "Selling property and repatriating funds",
      note: "From title checks and sale documents to tax, foreign exchange and moving the proceeds abroad.",
    },
    {
      title: "Estate planning and administration",
      note: "Wills, arrangements made during lifetime, and the practical work of administering an estate.",
    },
  ],
};

/* About 页面 */
export const about = {
  kicker: "About",
  title: "About me",
  role: "Cross-border family and succession matters",
  lede: "I'm a lawyer practising in Guangzhou with ETR Law Firm. Most of my work sits where a family matter crosses a border — a marriage, a divorce, an inheritance, a property in China, or money that needs to move out of it.",
  body: "The people I write for are usually abroad when the question reaches them. They may have inherited a flat in Guangzhou, be going through a divorce that touches assets in two countries, or simply be trying to work out which documents the Chinese side will actually ask for. What they tend to need first is not an argument but a map: what happens, in what order, and which piece of paper matters.",
  education: "LL.B., Peking University Law School",
  educationNote:
    "Peking University is ranked 13th in the world and 1st in mainland China in the QS World University Rankings 2027.",
  admission: "PRC lawyer's practising certificate No. 14401202410733620",
  languages: "English, Mandarin, Cantonese",
  firmText1:
    'I practise with <a href="https://www.etrlawfirm.com" target="_blank" rel="noopener noreferrer">ETR Law Firm</a>, headquartered in Guangzhou. It is one of the largest law firms in South China: as of early 2026 the firm has 34 offices in China and abroad and around 1,900 people, including 947 lawyers at its Guangzhou headquarters. It works across practice areas and languages for clients at home and overseas.',
  firmText2:
    "My own desk is in Guangzhou, on the 10th, 11th and 29th floors of the Chow Tai Fook Finance Centre in Zhujiang New Town. The firm also has offices in Shenzhen, Shanghai and Beijing, so a matter that reaches beyond one city can usually stay with the same team.",
  gettingInTouch:
    'If something here is unclear, or you think I have got something wrong, I would rather hear about it. The <a href="/contact">contact page</a> has my details, and I read and reply to every message.',
  personalNote:
    "Away from the office, I have been playing football for twenty years. I also share my home with a cream-coloured long-haired dachshund called Sevenup.",
};

/* Contact 页面 */
export const contact = {
  kicker: "Contact",
  title: "Get in touch",
  lede: "If you have a family, property or estate matter in China, or a question about something you have read here, write to me.",
  reply:
    "I read every message, and I reply to every one of them. If a question needs more than a short answer, I will say so plainly and tell you what the next step would be.",
  band:
    'A short description is enough to start: where you live, where the assets or the other party are, and which documents you already have. <a href="mailto:leohwang@etrlawfirm.com">Send me an email →</a>',
  whatToInclude: [
    "Your nationality and where you live.",
    "Where the assets or the other party are.",
    "Which documents you already have.",
  ],
};

/* Articles 列表页 */
export const articles = {
  kicker: "Writing",
  title: "Articles",
  lede: "A small, slow-growing library. Notes are grouped by three subjects rather than by date, so you can start where your question is.",
  status: "New notes are added here as they are written",
  band:
    'Notes appear under the column they belong to as they are written. If a question above is already yours, there is no need to wait for a note: <a href="/contact">write to me</a> and I will reply.',
  description:
    "Notes on cross-border inheritance, estate planning and family wealth in China, grouped into three clear columns, written by a Guangzhou lawyer.",
};

/* --------------------------------------------------------------------------
   Firm office network — the single source for the schematic office map on the
   About page. Coordinates are abstract positions inside a 260 x 160 SVG:
   an editorial dot diagram, not a geographic map or boundary data.
   major: true  -> a larger, softly pulsing dot (named office with a card)
   major: false -> a small quiet dot (an established local office)
   -------------------------------------------------------------------------- */
export type OfficePoint = {
  id: string;
  name: string;
  x: number;
  y: number;
  major?: boolean;
};

export const officeNetwork: {
  hq: OfficePoint;
  china: OfficePoint[];
  overseas: OfficePoint[];
  links: string[];
} = {
  hq: { id: 'guangzhou', name: 'Guangzhou (headquarters)', x: 118, y: 96, major: true },
  china: [
    { id: 'beijing', name: 'Beijing', x: 152, y: 40, major: true },
    { id: 'shanghai', name: 'Shanghai', x: 170, y: 64, major: true },
    { id: 'shenzhen', name: 'Shenzhen', x: 126, y: 102, major: true },
    { id: 'wuhan', name: 'Wuhan', x: 140, y: 72, major: true },
    { id: 'chongqing', name: 'Chongqing', x: 104, y: 78, major: true },
    { id: 'hainan', name: 'Hainan (Qionghai)', x: 114, y: 124, major: true },
    { id: 'xian', name: "Xi'an", x: 124, y: 56, major: true },
    { id: 'urumqi', name: 'Urumqi, Xinjiang', x: 58, y: 32, major: true },
    { id: 'ganzhou', name: 'Ganzhou', x: 140, y: 90, major: true },
    { id: 'nyingchi', name: 'Nyingchi, Xizang', x: 66, y: 82, major: true },
    { id: 'zhuhai', name: 'Zhuhai', x: 120, y: 108 },
    { id: 'zhongshan', name: 'Zhongshan', x: 112, y: 106 },
    { id: 'dongguan', name: 'Dongguan', x: 132, y: 96 },
    { id: 'foshan', name: 'Foshan', x: 108, y: 98 },
    { id: 'jiangmen', name: 'Jiangmen', x: 102, y: 110 },
    { id: 'huizhou', name: 'Huizhou', x: 138, y: 98 },
    { id: 'shantou', name: 'Shantou', x: 152, y: 100 },
    { id: 'zhaoqing', name: 'Zhaoqing', x: 98, y: 94 },
    { id: 'qingyuan', name: 'Qingyuan', x: 116, y: 82 },
    { id: 'meizhou', name: 'Meizhou', x: 146, y: 86 },
    { id: 'pingyuan', name: 'Pingyuan', x: 154, y: 84 },
    { id: 'hengqin', name: 'Hengqin', x: 124, y: 114 },
    { id: 'nansha', name: 'Guangzhou Nansha', x: 130, y: 110 },
    { id: 'huadu', name: 'Guangzhou Huadu', x: 110, y: 86 },
    { id: 'huangpu', name: 'Guangzhou Huangpu', x: 126, y: 88 },
    { id: 'baiyun', name: 'Guangzhou Baiyun', x: 116, y: 90 },
  ],
  overseas: [
    { id: 'tokyo', name: 'Tokyo, Japan', x: 210, y: 44, major: true },
    { id: 'islamabad', name: 'Islamabad, Pakistan', x: 32, y: 68, major: true },
    { id: 'bangkok', name: 'Bangkok, Thailand', x: 104, y: 140, major: true },
    { id: 'phnompenh', name: 'Phnom Penh, Cambodia', x: 132, y: 146, major: true },
    { id: 'kualalumpur', name: 'Kuala Lumpur, Malaysia', x: 90, y: 154, major: true },
    { id: 'sydney', name: 'Sydney, Australia', x: 222, y: 144, major: true },
    { id: 'losangeles', name: 'Los Angeles, USA', x: 18, y: 26, major: true },
  ],
  links: ['beijing', 'shanghai', 'urumqi', 'nyingchi', 'tokyo', 'islamabad', 'bangkok', 'kualalumpur', 'sydney', 'losangeles'],
};

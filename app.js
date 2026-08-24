/* ═══════════════════════════════════════════════════════════════
   公考训练家工作台 — 核心逻辑
   数据存储：localStorage (gk_workbench_v1) + IndexedDB (错题图片)
   ═══════════════════════════════════════════════════════════════ */
'use strict';

/* ───────── 常量 ───────── */
const MODULES = [
  { key: 'zz', name: '政治理论+时政+常识', short: '时政常识', emoji: '🏛️', color: '#E34948', tint: '#F8D8D6' },
  { key: 'yy', name: '言语理解',            short: '言语理解', emoji: '💬', color: '#2A78D6', tint: '#D7E6F8' },
  { key: 'pj', name: '判断推理',            short: '判断推理', emoji: '🧩', color: '#EDA100', tint: '#F8E9C3' },
  { key: 'zl', name: '资料分析',            short: '资料分析', emoji: '📊', color: '#008300', tint: '#CFE7CF' },
  { key: 'sl', name: '申论',                short: '申论',     emoji: '✍️', color: '#4A3AA7', tint: '#DDD7F1' },
];
const modOf = (k) => MODULES.find(m => m.key === k) || MODULES[0];

const SZ_SOURCES = [
  { name: '人民网·时政', url: 'http://politics.people.com.cn/' },
  { name: '新华网·时政', url: 'http://www.news.cn/politics/' },
  { name: '荔枝网(广东台)', url: 'https://www.gdtv.cn/' },
  { name: '央视网·要闻', url: 'https://news.cctv.com/' },
  { name: '中国政府网', url: 'https://www.gov.cn/' },
];

/* 考点标签词库（时政 → 国考考点） */
const SZ_TAGS = [
  { tag: '政治理论', hint: '★ 申论/常识高频', words: ['习近平', '总书记', '中央', '全会', '公报', '政府工作报告', '国务院', '中办', '国办', '政治局'] },
  { tag: '经济数据', hint: '★ 资料分析背景', words: ['GDP', '增长', '经济', '财政', '税收', '统计局', 'CPI', '进出口', '央行'] },
  { tag: '法律法规', hint: '★ 常识高频', words: ['法律', '法规', '修订', '草案', '条例', '司法解释', '施行', '意见'] },
  { tag: '科技成就', hint: '★ 常识高频', words: ['科技', '航天', '发射', '卫星', '芯片', '人工智能', '创新', '突破', '试验'] },
  { tag: '民生保障', hint: '★ 申论素材', words: ['教育', '就业', '医疗', '养老', '住房', '民生', '保障', '医保', '补贴'] },
  { tag: '外交国际', hint: '★ 时政积累', words: ['外交', '访问', '会谈', '联合国', '国际', '峰会', '合作'] },
  { tag: '生态环保', hint: '★ 申论素材', words: ['生态', '环境', '碳', '绿色', '污染', '湿地', '生物多样性'] },
  { tag: '文体社会', hint: '★ 常识积累', words: ['赛事', '文化', '非遗', '遗产', '博物馆', '论坛'] },
];

/* 每日考点种子库（易错易混，可自行编辑/自定义） */
const SEED_KAODIAN = {
  zz: [
    { title: '全国人大 vs 全国人大常委会', content: '全国人大：修改宪法、制定和修改刑事/民事/国家机构等基本法律、选举国家主席、审查国民经济计划。\n全国人大常委会：全国人大闭会期间的部分职权，制定和修改基本法律以外的其他法律。\n易错点：行政法规由"国务院"制定，不是人大。', tip: '记口诀：基本法律归人大，一般法律归常委，行政法规找国务院' },
    { title: '行政处罚种类', content: '警告、罚款、没收违法所得/非法财物、责令停产停业、暂扣或吊销许可证件、行政拘留、法律法规规定的其他行政处罚。\n易错点：①"行政拘留"只能由法律设定、由公安机关执行；②查封扣押冻结是"行政强制措施"，不是行政处罚。', tip: '行政处罚是"后果"，强制措施是"手段"——分清目的' },
    { title: '行政许可 vs 行政确认', content: '行政许可：事前批准，未经批准不得从事（如营业执照、许可证）。\n行政确认：事后认定事实/法律关系（如结婚登记、不动产权属登记、工伤认定）。\n易错点：登记类大多属"确认"，需审批的才属"许可"。', tip: '先批准后干→许可；干了之后再认定→确认' },
    { title: '央行三大货币政策工具', content: '①法定存款准备金率 ②再贴现率 ③公开市场操作。\n紧缩时：提高准备金率、提高再贴现率、卖出有价证券回收资金。\n易错点：财政政策工具（税收、国债、财政支出、转移支付）与货币政策工具区分。', tip: '调利率存款准备金是"央行"，发债收税是"财政部"' },
    { title: '通货膨胀与失业（短期）', content: '菲利普斯曲线：短期通胀与失业存在此消彼长的负相关关系。\n通胀时人们持币成本高→货币贬值；滞胀=经济停滞+通胀并存。\n易错点："通货紧缩"时央行应降低利率、扩大货币供给。', tip: '通胀→紧缩政策；通缩→宽松政策' },
    { title: '二十四节气 vs 传统节日', content: '节气是太阳历（依据太阳直射点），如立春、春分、清明、谷雨、冬至、夏至。\n节日是文化习俗，如春节、中秋、端午、重阳。\n易错点：①"立春"不是春节；②节气与节日都反映农耕文化，但节气是历法体系。', tip: '节气数着"几月几日"，节日过的是"习俗仪式"' },
    { title: '元曲四大家 vs 唐宋八大家', content: '元曲四大家：关汉卿、白朴、马致远、郑光祖（代表作：窦娥冤、梧桐雨、汉宫秋、倩女离魂）。\n唐宋八大家：唐—韩愈、柳宗元；宋—三苏(苏洵、苏轼、苏辙)、欧阳修、王安石、曾巩。\n易错点：李清照、辛弃疾不是八大家；"元杂剧"不等于"元曲四大家"全部创作。', tip: '八大家口诀：韩柳三苏王欧曾' },
    { title: '党的历次中央全会主题', content: '一中全会：换届后选举中央领导机构；二中全会：国家机构领导人选建议；三中全会：经济体制改革主题；四中全会：依法治国/党建等；五中全会：五年规划建议；六中全会：党建/意识形态等；七中全会：换届准备。\n近例：十八届三中全会—全面深化改革；二十届三中全会—进一步全面深化改革。', tip: '三中"改革"、五中"规划"——最常考' },
  ],
  yy: [
    { title: '易错成语：不刊之论', content: '不刊之论：不可删改的正确言论（"刊"=删改），褒义。\n≠ 不易之论：不可更改的言论，两者近似可互换。\n易错点："不刊"不是"不能刊登"；"首当其冲"是最先受到攻击，不是"首先"；"炙手可热"形容权势气焰盛（贬义），不是"热门"。', tip: '看感情色彩：炙手可热/趋之若鹜/甚嚣尘上=贬义' },
    { title: '南辕北辙 vs 背道而驰', content: '南辕北辙：行动与目的相反（侧重"行为与目标"背离）。\n背道而驰：方向完全相反、背离正道（侧重"两者方向/观念"相反）。\n缘木求鱼：方法/方向错误达不到目的；饮鸩止渴：用错误办法解决眼前困难而损害长远。', tip: '对着干的方向感→背道而驰；行为与目标拧着→南辕北辙' },
    { title: '病句：两面对一面', content: '"能否""是否""好坏""成败"等两面词，前后必须对应。\n例(错)：能否坚持锻炼是身体健康的保证。→ 应改为"坚持锻炼是身体健康的重要保证"或"能否坚持锻炼是能否保持健康的关键"。\n易错点：数字不能缩小/降低用倍数："成本降低了一倍"→错误，应说"降低了一半"。', tip: '看到"能否/是否"先找前后是否两两对应' },
    { title: '必须 vs 必需 / 截止 vs 截至', content: '必须：副词，"一定要"（必须去）。必需：动词/形容词，"必不可少"（必需品）。\n截止：到期限停止（报名截止）。截至：到某个时间为止（截至今日）。\n启用 vs 起用：启用=开始使用（印章/设备）；起用=重新任用（人才）。', tip: '"必需"后面常接名词，"必须"后面接动词' },
    { title: '爆发 vs 暴发', content: '爆发：火山爆发、战争爆发、爆发力（突然而猛烈，含内因积蓄）。\n暴发：山洪暴发、疫情暴发（突然发生，多含负面/灾害义）。\n易错点："暴发户"用"暴"；"爆发战争"用"爆"。', tip: '灾难突然来→暴发；能量喷涌出→爆发' },
    { title: '递进关联词', content: '递进：不但…而且…、不仅…还…、甚至、进而（后者比前者更进一步）。\n并列：既…又…、一边…一边…、同时。\n易错点：递进与并列不可混用——"不但…又…"错误；逻辑填空看语义轻重判断用递进还是并列。', tip: '语义有"进一步"→递进；平行列举→并列' },
  ],
  pj: [
    { title: '充分条件 vs 必要条件', content: '如果A，那么B：A是B的充分条件。有之必然，无之未必不然——否A推不出否B，肯B推不出肯A。\n只有A，才B：A是B的必要条件。无之必不然——否A→否B，肯B→肯A。\n易错点：肯前肯后、否后否前（充分）；肯后肯前、否前否后（必要）。', tip: '充分=有它就行；必要=没它不行' },
    { title: '三段论中项不周延', content: '所有A是B，所有C是B → 推不出C是A（中项B在前提中均不周延，两端无法连接）。\n正确的三段论：所有A是B，所有B是C，所以所有A是C。\n易错点：看中项是否"至少周延一次"。', tip: '中项至少要"全部出现"一次才能搭桥' },
    { title: '概念间关系（类比）', content: '全同：西红柿—番茄；包含：水果—苹果（种属）；组成：汽车—轮胎（部分整体）；交叉：教师—党员；矛盾：生—死（互补）；反对：黑—白（有中间态）。\n易错点："包含"与"组成"方向相反；"矛盾"与"反对"看有无中间态。', tip: '种属说"是"，组成说"有"：苹果是水果；汽车有轮胎' },
    { title: '图形推理：笔画与封闭空间', content: '"日""田""回"等经典图：一个连通图奇点数为0或2时为一笔画图形（可一笔画）。\n封闭空间数（面）：数图形中被线条完全围合的区域。\n易错点：汉字题优先看笔画数/面数/对称性；九宫格先按行看规律。', tip: '连通图奇点0或2→一笔画；奇点数为偶数个' },
    { title: '削弱加强常见陷阱', content: '因果倒置（最强削弱之一）、另有他因（削弱）、诉诸权威/无知（不选）、偷换概念、诉诸人身。\n加强常用：排除他因、建立因果联系、无因无果。\n易错点：选项"削弱了论证"≠"削弱了结论"，要看论点在说什么。', tip: '先找论点再找论据，选项必须直接作用于论点' },
    { title: '相容选言"或"的否定', content: '"A或B"为真：至少一个成立。\n"A或B"的否定 = 非A且非B。\n"要么A要么B"是不相容选言：只能一个成立，否定 = A且B 或 非A且非B。\n易错点：日常"或"有时含排他义，逻辑题一律按相容处理，除非题干说明。', tip: '逻辑中的"或"永远可两者都真' },
  ],
  zl: [
    { title: '增长率 vs 增长量 vs 百分点', content: '增长量=现期-基期（带单位的具体数值）；增长率=增长量/基期（百分比）。\n百分点：两个百分数相减的差值单位。"增速提高2个百分点"≠"增长2%"（是差值）。\n易错点：问"增长了多少"要看清问的是"量"还是"率"。', tip: '看到"百分点"→在比两个百分比之间的差' },
    { title: '同比 vs 环比', content: '同比：与上年同一时期比较（今年8月 vs 去年8月）。\n环比：与上一个统计周期比较（今年8月 vs 今年7月）。\n基期量 = 现期量 ÷ (1 + 增长率)。\n易错点：同比/环比描述对象不能混；增长率可以为负。', tip: '同比看"年"、环比看"期"' },
    { title: '平均数增长率公式', content: '平均数增长率 = (a − b) / (1 + b)，其中a为总量增长率，b为份数增长率。\n比重变化：部分增长率 > 整体增长率 → 比重上升；相等→不变；小于→下降。\n易错点：比重"变化量"用百分点公式，别与"增长率"混淆。', tip: '记三个字母：a总量、b份数，平均数增率=(a-b)/(1+b)' },
    { title: '倍数与翻番', content: '翻n番 = 2ⁿ倍（翻一番=2倍，翻两番=4倍）。\n"多几倍" = 倍数 − 1（现期是基期的3倍 = 多2倍）。\n易错点：问"增长了""多"一律减1；问"是几倍"不减少。', tip: '多=减1，翻番=2的幂' },
    { title: '名义增长 vs 实际增长', content: '名义增长：直接用现价计算（未扣除价格变动）。\n实际增长：扣除价格因素（GDP实际增速≈名义增速−物价涨幅近似）。\n易错点：题目说"扣除价格因素"→实际；说"现价"→名义。', tip: '看到"扣除价格因素"必是实际增速' },
    { title: '年均增长率快速估算', content: '年均增长率r：现期=基期×(1+r)ⁿ。r较小时，(1+r)ⁿ ≈ 1+nr（估算）。\n例：5年翻一番，r≈15%；10年翻两番，r≈15%——"72法则"：翻倍年数≈72/r。\n易错点：选项差距小时须精确计算，别用估算。', tip: '72法则秒算翻倍；选项差距大才可估算' },
  ],
  sl: [
    { title: '概括题 vs 归纳题', content: '概括：把材料的核心要点提炼出来，全面、准确、简洁，忠于材料不掺评价。\n归纳：在概括基础上分类整理，条理清晰（按主体/领域/时间等维度归类）。\n易错点：①不得加"我认为"；②要点宁多勿漏、宁全勿美；③概括到"类"，不止"象"。', tip: '先抄全、再归并、最后润色成要点句' },
    { title: '综合分析题答题结构', content: '解释型（词句理解）：释义→分析（原因/表现/影响）→对策/结论。\n评价型：亮明观点→辩证分析→提出对策。\n启示型：从"做法"提炼"普适性道理"→转化为自身行动。\n易错点：启示要"去材料化"提炼普适规律，不能照抄做法。', tip: '结构口诀：是什么→为什么→怎么办' },
    { title: '公文格式：通知/报告/请示', content: '请示：一文一事、主送一个机关、事前请示、不能多头主送。\n报告：汇报工作/反映情况/答复询问，不能夹带请示事项。\n通知：转发/布置/告知，标题常含"关于…的通知"。\n易错点：格式要素=标题+主送机关+正文+落款（发文机关+日期）。', tip: '请示要"回复"，报告不"求复"——报告里别带"请批示"' },
    { title: '对策题的对策来源', content: '①直接对策：材料中的"应/要/必须"；②问题反推：问题变对策；③经验借鉴：别人成功做法移植。\n对策表述完整：主体＋方式＋内容＋目的效果。\n易错点：对策要具体可操作，不能空喊"加强重视、完善机制"无内容。', tip: '每个对策检查：谁来干？怎么干？干成什么样？' },
    { title: '大作文开头与分论点', content: '开头：引题（背景/现象/名言）→点题（亮明总论点）→简短有力。\n分论点论证："例证法（具体案例）+理证法（讲道理）"双轮驱动。\n易错点：①分论点必须回扣总论点；②论证段要有"所以""由此可见"收束；③字数分配开头≈10%、每段论证≈25%。', tip: '阅卷先看：论点清不清晰、结构明不明显、卷面干不干净' },
    { title: '贯彻执行题：倡议书/宣传稿', content: '格式：标题＋称谓＋正文（背景缘由→倡议内容/宣传要点→号召呼吁）＋落款（机关+日期）。\n内容来源：材料中找现状、问题、意义、做法。\n易错点：①语气要符合作文身份（政府面向群众要亲切）；②"宣传稿"重感染力，"汇报材料"重客观性。', tip: '看清"你是谁、写给谁、干什么"三要素再动笔' },
  ],
};

/* 默认每日任务模板 */
const DEFAULT_TASKS = [
  { id: 't-zz', label: '时政热点 + 常识刷题 20 题', module: 'zz' },
  { id: 't-yy', label: '言语理解刷题 30 题', module: 'yy' },
  { id: 't-pj', label: '判断推理刷题 30 题', module: 'pj' },
  { id: 't-zl', label: '资料分析刷题 20 题', module: 'zl' },
  { id: 't-sl', label: '申论精读/精写 1 篇', module: 'sl' },
  { id: 't-kd', label: '背诵今日考点', module: 'all' },
  { id: 't-cw', label: '复习错题 10 分钟', module: 'all' },
];

const DEFAULT_EXAMS = [
  { id: 'e-gk', name: '国考笔试', date: '2026-11-29', note: '示例日期，请修改' },
  { id: 'e-sk', name: '省考联考', date: '2027-03-27', note: '示例日期，请修改' },
];

/* ───────── 工具函数 ───────── */
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pad = (n) => String(n).padStart(2, '0');
const dateStr = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayStr = () => dateStr(new Date());

function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }

/* 本周周一（ISO 周一为一周起点） */
function mondayOf(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x; }
function weekRange(d) {
  const mon = mondayOf(d);
  const sun = new Date(mon); sun.setDate(sun.getDate() + 6);
  return { mon, sun, label: `${mon.getMonth() + 1}月${mon.getDate()}日 ~ ${sun.getMonth() + 1}月${sun.getDate()}日` };
}
function weekKey(d) { const mon = mondayOf(d); return dateStr(mon); }
function daysOfWeek(monDateStr) { const arr = []; const m = parseDate(monDateStr); for (let i = 0; i < 7; i++) { const x = new Date(m); x.setDate(x.getDate() + i); arr.push(dateStr(x)); } return arr; }

function fmtCN(d) { const w = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]; return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${w}`; }

function toast(msg, type) {
  let box = $('.toast-box');
  if (!box) { box = document.createElement('div'); box.className = 'toast-box'; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast' + (type ? ' ' + type : '');
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => t.remove(), 3800);
}

function beep() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    [0, 0.18].forEach((off, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square'; o.frequency.value = i ? 660 : 523;
      g.gain.setValueAtTime(0.06, ctx.currentTime + off);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + off + 0.28);
      o.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime + off); o.stop(ctx.currentTime + off + 0.3);
    });
  } catch (e) { /* 声音失败忽略 */ }
}

/* ───────── 数据层 ───────── */
const LS_KEY = 'gk_workbench_v1';
let state = null;

function defaultState() {
  return {
    settings: { name: '训练家', notify8: true },
    exams: JSON.parse(JSON.stringify(DEFAULT_EXAMS)),
    taskTemplates: JSON.parse(JSON.stringify(DEFAULT_TASKS)),
    tasks: {},                 // 'YYYY-MM-DD' -> { done: {taskId:true} }
    modules: {},               // key -> { days: { 'YYYY-MM-DD': {count,correct,minutes,points} } }
    wrongs: [],                // [{id,date,module,reason,content,img,solved}]
    sz: {},                    // 'YYYY-MM-DD' -> {items:[{title,url,tags,source}], status, fetchedAt}
    kd: {},                    // 'YYYY-MM-DD' -> { done:{modkey:true} }
    kaodianCustom: {},         // modkey -> [{title,content,tip}]
  };
}

function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = Object.assign(defaultState(), parsed);
      state.settings = Object.assign({ name: '训练家', notify8: true }, parsed.settings || {});
      return;
    }
  } catch (e) { console.warn('读取本地数据失败', e); }
  state = defaultState();
}
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { toast('保存失败：存储空间不足', 'bad'); }
}

/* IndexedDB：错题图片 */
function idbOpen() {
  return new Promise((res, rej) => {
    const rq = indexedDB.open('gk_workbench_photos', 1);
    rq.onupgradeneeded = () => { const db = rq.result; if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos'); };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
}
async function idbPut(key, dataURL) { const db = await idbOpen(); return new Promise((res, rej) => { const tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').put(dataURL, key); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
async function idbGet(key) { const db = await idbOpen(); return new Promise((res, rej) => { const rq = db.transaction('photos').objectStore('photos').get(key); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); }); }
async function idbDel(key) { const db = await idbOpen(); return new Promise((res, rej) => { const tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').delete(key); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }

/* ───────── 渲染调度 ───────── */
function renderAll() {
  renderHeader();
  renderOverview();
  renderTasks();
  renderModules();
  renderWrongs();
  renderShizheng();
  renderKaodian();
  renderWeekly();
  renderSettings();
}

/* ───────── 头部：日期/等级/倒计时 ───────── */
function expOf() {
  let n = 0;
  Object.values(state.tasks).forEach(d => { if (d && d.done) n += Object.keys(d.done).length; });
  return n;
}
function renderHeader() {
  $('#header-date').textContent = fmtCN(new Date());
  const exp = expOf();
  const lv = Math.floor(exp / 20) + 1;
  $('#trainer-chip').textContent = `Lv.${lv} ${state.settings.name} · 经验 ${exp}`;

  const chips = $('#countdown-chips');
  const exams = [...state.exams].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  chips.innerHTML = exams.map(e => {
    const days = Math.ceil((parseDate(e.date) - new Date(new Date().setHours(0, 0, 0, 0))) / 86400000);
    if (days < 0) return '';
    return `<span class="countdown-chip">${esc(e.name)} <b>${days}天</b></span>`;
  }).join('');
  if (!exams.length) chips.innerHTML = '<span class="countdown-chip">暂无考试，去总览添加</span>';
}

/* ───────── 标签页切换 ───────── */
function initTabs() {
  const bar = $('#tabbar');
  bar.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.tab');
    if (!btn) return;
    $$('.tab', bar).forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    $$('.panel').forEach(p => p.classList.remove('active'));
    $('#tab-' + btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'overview') renderOverview();
    if (btn.dataset.tab === 'tasks') renderTasks();
    if (btn.dataset.tab === 'modules') renderModules();
    if (btn.dataset.tab === 'wrongs') renderWrongs();
    if (btn.dataset.tab === 'shizheng') renderShizheng();
    if (btn.dataset.tab === 'kaodian') renderKaodian();
    if (btn.dataset.tab === 'weekly') renderWeekly();
  });
}

/* ───────── 总览 ───────── */
function renderOverview() {
  /* 倒计时列表（含管理） */
  const cd = $('#overview-countdown');
  const sorted = [...state.exams].sort((a, b) => a.date.localeCompare(b.date));
  if (!sorted.length) {
    cd.innerHTML = '<p style="color:var(--ink-3)">还没有考试，先添加一个吧 ⬇️</p>';
  } else {
    cd.innerHTML = sorted.map((e, i) => {
      const t0 = new Date(new Date().setHours(0, 0, 0, 0));
      const days = Math.ceil((parseDate(e.date) - t0) / 86400000);
      const cls = days < 0 ? 'countdown-num small' : days <= 30 ? 'countdown-num' : 'countdown-num';
      const stateTxt = days < 0 ? `已结束（${-days}天前）` : days === 0 ? '就是今天！' : '';
      return `<div class="countdown-num ${cls}" style="color:${days <= 7 && days >= 0 ? 'var(--bad)' : 'var(--poke-red-dark)'}">${days < 0 ? '—' : days}天</div>
              <div>${esc(e.name)} · ${esc(e.date)}${e.note ? ' <small style="color:var(--ink-3)">(' + esc(e.note) + ')</small>' : ''}${stateTxt ? ' <small style="color:var(--bad)">' + stateTxt + '</small>' : ''}
              <button class="btn btn-mini exam-del" data-id="${e.id}">删除</button></div>`;
    }).join('');
  }
  cd.insertAdjacentHTML('beforeend',
    '<div style="margin-top:10px"><button class="btn btn-mini btn-blue" id="exam-add-toggle">＋ 添加考试</button>' +
    '<form id="exam-add-form" class="hidden" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center">' +
    '<input type="text" id="exam-name" placeholder="考试名（如 国考笔试）" style="width:150px">' +
    '<input type="date" id="exam-date" required>' +
    '<button class="btn btn-mini" type="submit">保存</button></form></div>');

  $('#exam-add-toggle').onclick = () => $('#exam-add-form').classList.toggle('hidden');
  $('#exam-add-form').onsubmit = (ev) => {
    ev.preventDefault();
    const name = $('#exam-name').value.trim() || '未命名考试';
    const date = $('#exam-date').value;
    if (!date) { toast('请选择日期', 'bad'); return; }
    state.exams.push({ id: uid(), name, date, note: '' });
    save(); renderHeader(); renderOverview(); toast('考试已添加 ✅');
  };
  $$('.exam-del', cd).forEach(b => b.onclick = () => {
    if (!confirm('删除这场考试？')) return;
    state.exams = state.exams.filter(e => e.id !== b.dataset.id);
    save(); renderHeader(); renderOverview();
  });

  /* 任务环形图 */
  const t = todayStr();
  const doneMap = (state.tasks[t] || {}).done || {};
  const total = state.taskTemplates.length;
  const doneN = total ? Object.keys(doneMap).filter(id => state.taskTemplates.some(tt => tt.id === id)).length : 0;
  const pct = total ? Math.round(doneN / total * 100) : 0;
  const C = 2 * Math.PI * 52;
  const fill = $('#task-ring-fill');
  fill.style.strokeDashoffset = String(C * (1 - pct / 100));
  fill.classList.toggle('done', pct === 100 && doneN > 0);
  $('#task-ring-value').textContent = pct + '%';
  $('#task-ring-sub').textContent = `${doneN} / ${total} 项完成`;

  /* 模块图例 */
  $('#module-key').innerHTML = MODULES.map(m =>
    `<span class="module-chip"><span class="swatch" style="background:${m.color}"></span>${m.emoji} ${m.short}</span>`).join('');

  /* 本周做题量柱状图 */
  const { mon } = weekRange(new Date());
  const wkDays = daysOfWeek(dateStr(mon));
  const wkCounts = MODULES.map(m => {
    let n = 0;
    wkDays.forEach(d => { const r = state.modules[m.key] && state.modules[m.key].days[d]; if (r) n += (r.count || 0); });
    return n;
  });
  renderBars('#chart-weekly-bars', MODULES.map(m => m.short), wkCounts, MODULES.map(m => m.color), (v) => v + ' 题');

  /* 各板块正确率（本周 meter） */
  const accData = MODULES.map(m => {
    let okN = 0, tot = 0;
    wkDays.forEach(d => { const r = state.modules[m.key] && state.modules[m.key].days[d]; if (r) { okN += (r.correct || 0); tot += (r.count || 0); } });
    return { label: m.short, acc: tot ? Math.round(okN / tot * 100) : null, color: m.color, tint: m.tint };
  });
  $('#chart-accuracy').innerHTML = accData.map(a =>
    `<div class="acc-row">
       <span class="bar-label">${esc(a.label)}</span>
       <div class="acc-track" style="background:${a.tint}">
         <div class="acc-fill" style="width:${a.acc == null ? 0 : a.acc}%;background:${a.color}"></div>
       </div>
       <span class="acc-val ${a.acc == null ? '' : a.acc >= 70 ? 'acc-high' : a.acc < 50 ? 'acc-low' : ''}">${a.acc == null ? '—' : a.acc + '%'}</span>
     </div>`).join('');

  /* 今日时政 / 考点速览 */
  const sz = state.sz[todayStr()];
  $('#ov-shizheng').innerHTML = (sz && sz.items && sz.items.length)
    ? sz.items.slice(0, 4).map(it => `<div class="sz-item"><a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title)}</a></div>`).join('')
    : '<div class="sz-empty">今日时政还未更新 🕗<br>8点自动更新，或到「每日时政」页手动刷新</div>';

  const kdToday = getTodayKaodian();
  $('#ov-kaodian').innerHTML = kdToday.length
    ? kdToday.slice(0, 4).map(k => `<div class="sz-item"><span class="chip" style="border-color:${k.color};color:${k.color}">${k.emoji}</span> ${esc(k.title)}</div>`).join('')
    : '<div class="sz-empty">今日考点未生成 🧠</div>';
}

/* 通用横向条形图（dataviz 规范：≤24px 条、4px 圆角数据端、标签在条端、浅网格轨道） */
function renderBars(sel, labels, values, colors, fmt) {
  const max = Math.max(1, ...values);
  const el = $(sel);
  el.innerHTML = labels.map((lab, i) =>
    `<div class="chart-row">
       <span class="bar-label" title="${esc(lab)}">${esc(lab)}</span>
       <div class="bar-track"><div class="bar-fill" data-v="${values[i]}" data-vi="${i}" style="background:${colors[i]}"></div></div>
       <span class="bar-val" data-vi="${i}">—</span>
     </div>`).join('');
  requestAnimationFrame(() => {
    el.querySelectorAll('.bar-fill').forEach(bf => {
      bf.style.width = (values[+bf.dataset.vi] / max * 100) + '%';
      el.querySelector(`.bar-val[data-vi="${bf.dataset.vi}"]`).textContent = fmt(values[+bf.dataset.vi]);
    });
  });

  /* 悬停提示（hit target 大于 mark 本身） */
  let tipEl = null;
  el.addEventListener('mouseover', (ev) => {
    const bf = ev.target.closest('.bar-fill');
    if (!bf) return;
    const i = +bf.dataset.vi;
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
    tipEl.textContent = labels[i] + '：' + fmt(values[i]);
    tipEl.style.display = 'block';
    const r = bf.getBoundingClientRect();
    tipEl.style.left = (r.left + r.width / 2 - tipEl.offsetWidth / 2 + window.scrollX) + 'px';
    tipEl.style.top = (r.top - tipEl.offsetHeight - 8 + window.scrollY) + 'px';
  });
  el.addEventListener('mousemove', (ev) => {
    if (tipEl && tipEl.style.display !== 'none') {
      const r = ev.target.closest('.bar-fill').getBoundingClientRect();
      tipEl.style.left = (r.left + r.width / 2 - tipEl.offsetWidth / 2 + window.scrollX) + 'px';
      tipEl.style.top = (r.top - tipEl.offsetHeight - 8 + window.scrollY) + 'px';
    }
  });
  el.addEventListener('mouseleave', () => { if (tipEl) tipEl.style.display = 'none'; });
}

/* ───────── 每日任务 ───────── */
function renderTasks() {
  $('#tasks-date').textContent = fmtCN(new Date());
  const t = todayStr();
  if (!state.tasks[t]) state.tasks[t] = { done: {} };
  const doneMap = state.tasks[t].done;

  const list = $('#task-list');
  list.innerHTML = state.taskTemplates.map(tt => {
    const m = tt.module === 'all' ? null : modOf(tt.module);
    const isDone = !!doneMap[tt.id];
    return `<div class="task-item ${isDone ? 'done' : ''}" data-id="${tt.id}">
      <span class="t-check">✓</span>
      <span class="t-label">${esc(tt.label)}</span>
      ${m ? `<span class="t-module" style="border-color:${m.color};color:${m.color}">${m.emoji} ${m.short}</span>` : '<span class="t-module" style="color:var(--ink-3)">⚡ 通用</span>'}
      <button class="t-del" title="删除任务" data-id="${tt.id}">✕</button>
    </div>`;
  }).join('');

  list.querySelectorAll('.task-item').forEach(item => {
    item.addEventListener('click', (ev) => {
      if (ev.target.classList.contains('t-del')) return;
      const id = item.dataset.id;
      if (doneMap[id]) delete doneMap[id]; else doneMap[id] = true;
      save(); renderTasks(); renderOverview(); renderHeader();
      if (doneMap[id]) beep();
    });
    item.querySelector('.t-del').onclick = (ev) => {
      ev.stopPropagation();
      if (!confirm('删除这个任务模板？')) return;
      state.taskTemplates = state.taskTemplates.filter(x => x.id !== item.dataset.id);
      delete doneMap[item.dataset.id];
      save(); renderTasks(); renderOverview();
    };
  });

  /* 打卡连续天数 */
  const streak = calcStreak();
  $('#streak-display').innerHTML = `${streak} <small>天连续打卡${streak > 0 ? ' 🔥' : '（今天还没打卡，加油！）'}</small>`;

  /* 本周每日完成度（竖柱） */
  const { mon } = weekRange(new Date());
  const wkDays = daysOfWeek(dateStr(mon));
  const t0 = todayStr();
  $('#chart-week-tasks').innerHTML = wkDays.map(d => {
    const dd = (state.tasks[d] || {}).done || {};
    const n = Object.keys(dd).filter(id => state.taskTemplates.some(tt => tt.id === id)).length;
    const p = state.taskTemplates.length ? Math.round(n / state.taskTemplates.length * 100) : 0;
    const isToday = d === t0;
    const color = p === 100 ? 'var(--ok)' : p > 0 ? 'var(--poke-red)' : 'var(--grid)';
    return `<div class="col ${isToday ? 'today' : ''}" title="${d} 完成 ${p}%">
      <span class="col-val">${p}%</span>
      <div class="col-bar" style="height:${p}%;background:${color}"></div>
      <span class="col-label">${['日','一','二','三','四','五','六'][parseDate(d).getDay()]}</span>
    </div>`;
  }).join('');
}

function calcStreak() {
  let n = 0;
  const d = new Date();
  /* 今天未完成也从昨天开始算 */
  const t = todayStr();
  const todayDone = Object.keys((state.tasks[t] || {}).done || {}).length > 0;
  if (!todayDone) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 3650; i++) {
    const ds = dateStr(d);
    const done = (state.tasks[ds] || {}).done || {};
    if (Object.keys(done).length > 0) { n++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return n;
}

/* ───────── 学习板块 ───────── */
let curModule = 'zz';

function renderModuleTabs() {
  const el = $('#module-tabs');
  el.innerHTML = MODULES.map(m =>
    `<button class="module-tab ${m.key === curModule ? 'active' : ''}" data-m="${m.key}" style="${m.key === curModule ? 'background:' + m.color : ''}">${m.emoji} ${m.short}</button>`).join('');
  el.querySelectorAll('.module-tab').forEach(b => b.onclick = () => {
    curModule = b.dataset.m;
    save();
    renderModules();
  });
}

function renderModules() {
  renderModuleTabs();
  const m = modOf(curModule);
  const t = todayStr();
  const rec = (state.modules[curModule] || {}).days || {};
  const today = rec[t] || {};

  /* 今日记录表单预填 */
  $('#mf-count').value = today.count || '';
  $('#mf-correct').value = today.correct || '';
  $('#mf-minutes').value = today.minutes || '';
  $('#mf-points').value = today.points || '';

  /* 今日数据卡片 */
  const acc = today.count ? Math.round(today.correct / today.count * 100) : null;
  $('#module-today').innerHTML = `
    <div class="stat-box"><div class="v" style="color:${m.color}">${today.count || 0}</div><div class="l">今日做题</div></div>
    <div class="stat-box"><div class="v" style="color:${acc == null ? 'var(--ink-3)' : acc >= 70 ? 'var(--ok)' : 'var(--bad)'}">${acc == null ? '—' : acc + '%'}</div><div class="l">正确率</div></div>
    <div class="stat-box"><div class="v" style="color:${m.color}">${today.minutes || 0}<small style="font-size:13px">分</small></div><div class="l">学习时长</div></div>`;

  /* 近7天做题量 */
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(dateStr(d)); }
  const vals = days.map(d => { const r = rec[d]; return r ? (r.count || 0) : 0; });
  const labels = days.map(d => `${parseDate(d).getMonth() + 1}/${parseDate(d).getDate()}`);
  renderBars('#chart-module-7d', labels, vals, days.map(() => m.color), v => v + ' 题');

  /* 学习要点历史 */
  const history = Object.entries(rec)
    .filter(([, r]) => r.points && r.points.trim())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 20);
  $('#module-points-history').innerHTML = history.length
    ? history.map(([d, r]) => {
        const acc2 = r.count ? Math.round(r.correct / r.count * 100) : null;
        return `<div class="ph-item"><div class="ph-head"><span>${esc(d)}</span><span>${r.count || 0}题 · ${acc2 == null ? '—' : acc2 + '%'} · ${r.minutes || 0}分钟</span></div><div>${esc(r.points)}</div></div>`;
      }).join('')
    : '<div class="sz-empty">还没有学习要点记录，今天学了什么写下来吧 ✍️</div>';

  /* 表单提交 */
  $('#module-form').onsubmit = (ev) => {
    ev.preventDefault();
    const count = Math.max(0, +$('#mf-count').value || 0);
    const correct = Math.min(count, Math.max(0, +$('#mf-correct').value || 0));
    const minutes = Math.max(0, +$('#mf-minutes').value || 0);
    const points = $('#mf-points').value.trim();
    if (!count && !points && !minutes) { toast('至少填写一项内容', 'bad'); return; }
    if (!state.modules[curModule]) state.modules[curModule] = { days: {} };
    state.modules[curModule].days[t] = { count, correct, minutes, points, savedAt: Date.now() };
    save();
    toast(`${modOf(curModule).emoji} ${modOf(curModule).short} 记录已保存 ✅`);
    renderModules();
    if (count > 0) renderOverview();
  };
}

/* ───────── 错题收集 ───────── */
let pendingPhoto = null;      // {dataURL} 待保存图片
let recognition = null, recording = false;

function initWrongsUI() {
  $('#wf-module').innerHTML = MODULES.map(m => `<option value="${m.key}">${m.emoji} ${m.name}</option>`).join('');
  $('#wf-date').value = todayStr();

  const fw = $('#wrong-filter-module');
  fw.innerHTML = '<option value="">全部板块</option>' + MODULES.map(m => `<option value="${m.key}">${m.emoji} ${m.short}</option>`).join('');

  /* 输入方式切换 */
  $('#wf-mode-text').onclick = () => { $('#wf-voice-box').classList.add('hidden'); $('#wf-photo-box').classList.add('hidden'); stopVoice(); };
  $('#wf-mode-voice').onclick = () => { $('#wf-voice-box').classList.remove('hidden'); $('#wf-photo-box').classList.add('hidden'); };
  $('#wf-mode-photo').onclick = () => { $('#wf-photo-box').classList.remove('hidden'); $('#wf-voice-box').classList.add('hidden'); stopVoice(); };

  /* 语音转文字 */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  $('#wf-voice-btn').onclick = () => {
    if (!SR) { $('#wf-voice-status').textContent = '当前浏览器不支持语音识别，请用 Chrome 或 Edge 打开'; return; }
    if (recording) { stopVoice(); return; }
    recognition = new SR();
    recognition.lang = 'zh-CN';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onstart = () => { recording = true; $('#wf-voice-btn').textContent = '⏹ 停止录音'; $('#wf-voice-status').textContent = '🎙️ 正在听…请开始说话'; };
    recognition.onresult = (ev) => {
      let interim = '', final = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) final += ev.results[i][0].transcript; else interim += ev.results[i][0].transcript;
      }
      if (final) $('#wf-content').value += final;
      $('#wf-voice-status').textContent = interim ? '正在识别：' + interim : '已识别的文字已填入错题内容';
    };
    recognition.onerror = (ev) => { $('#wf-voice-status').textContent = '识别出错：' + (ev.error === 'not-allowed' ? '麦克风被拒绝' : ev.error); recording = false; $('#wf-voice-btn').textContent = '🎤 开始录音'; };
    recognition.onend = () => { recording = false; $('#wf-voice-btn').textContent = '🎤 开始录音'; if (!$('#wf-voice-status').textContent.includes('已识别')) $('#wf-voice-status').textContent = '录音结束'; };
    recognition.start();
  };
  function stopVoice() { if (recognition && recording) { try { recognition.stop(); } catch (e) {} } }

  /* 拍照/图片 */
  $('#wf-photo-pick').onclick = () => $('#wf-photo-input').click();
  $('#wf-photo-input').onchange = async (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    const dataURL = await compressImage(file);
    pendingPhoto = { dataURL };
    $('#wf-photo-preview').innerHTML = `<img src="${dataURL}" alt="错题照片">`;
    toast('图片已添加，保存时自动存入错题 📷');
  };

  /* 保存 */
  $('#wrong-form').onsubmit = async (ev) => {
    ev.preventDefault();
    const content = $('#wf-content').value.trim();
    if (!content && !pendingPhoto) { toast('请填写错题内容或添加图片', 'bad'); return; }
    const w = {
      id: uid(),
      date: $('#wf-date').value || todayStr(),
      module: $('#wf-module').value,
      reason: $('#wf-reason').value,
      content,
      img: !!pendingPhoto,
      solved: $('#wf-solved').checked,
      createdAt: Date.now(),
    };
    if (pendingPhoto) { try { await idbPut(w.id, pendingPhoto.dataURL); } catch (e) { toast('图片保存失败', 'bad'); w.img = false; } }
    state.wrongs.unshift(w);
    pendingPhoto = null;
    $('#wf-content').value = '';
    $('#wf-photo-preview').innerHTML = '';
    $('#wf-photo-input').value = '';
    $('#wf-solved').checked = false;
    $('#wf-date').value = todayStr();
    save();
    toast('错题已加入错题本 ✅');
    renderWrongs();
  };
}

async function renderWrongs() {
  const fm = $('#wrong-filter-module').value;
  const fs = $('#wrong-filter-solved').value;
  let list = state.wrongs.slice();
  if (fm) list = list.filter(w => w.module === fm);
  if (fs === 'open') list = list.filter(w => !w.solved);
  if (fs === 'solved') list = list.filter(w => w.solved);
  list.sort((a, b) => b.createdAt - a.createdAt);

  const el = $('#wrong-list');
  if (!list.length) { el.innerHTML = '<div class="sz-empty">错题本是空的，加油做题吧！💪</div>'; return; }

  el.innerHTML = list.slice(0, 200).map(w => {
    const m = modOf(w.module);
    return `<div class="wrong-item ${w.solved ? 'done' : ''}" data-id="${w.id}">
      <div class="w-head">
        <span class="chip" style="border-color:${m.color};color:${m.color}">${m.emoji} ${m.short}</span>
        <span class="chip" style="border-color:var(--axis)">${esc(w.reason)}</span>
        ${w.img ? '<span class="chip" style="border-color:var(--axis)">📷 有图</span>' : ''}
        ${w.solved ? '<span class="chip" style="border-color:var(--ok);color:var(--ok)">✓ 已解决</span>' : ''}
        <span class="w-date">${esc(w.date)}</span>
      </div>
      <div class="w-content">${esc(w.content)}</div>
      <img class="w-img hidden" data-img="${w.id}" alt="错题图片">
      <div class="w-actions">
        <button class="btn btn-mini" data-act="toggle">${w.solved ? '↩️ 标为未解决' : '✅ 标记解决'}</button>
        <button class="btn btn-mini btn-danger" data-act="del">🗑️ 删除</button>
      </div>
    </div>`;
  }).join('');

  /* 懒加载图片 */
  list.slice(0, 200).forEach(w => {
    if (w.img) {
      idbGet(w.id).then(dataURL => {
        if (dataURL) {
          const img = el.querySelector(`img[data-img="${w.id}"]`);
          if (img) { img.src = dataURL; img.classList.remove('hidden'); }
        }
      }).catch(() => {});
    }
  });

  el.querySelectorAll('.wrong-item').forEach(item => {
    item.querySelector('[data-act="toggle"]').onclick = () => {
      const w = state.wrongs.find(x => x.id === item.dataset.id);
      if (w) { w.solved = !w.solved; save(); renderWrongs(); }
    };
    item.querySelector('[data-act="del"]').onclick = async () => {
      if (!confirm('删除这条错题？')) return;
      state.wrongs = state.wrongs.filter(x => x.id !== item.dataset.id);
      try { await idbDel(item.dataset.id); } catch (e) {}
      save(); renderWrongs(); toast('已删除');
    };
  });
}

/* 图片压缩：最大 900px，JPEG 0.72 */
function compressImage(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900, maxH = 1200;
        let w = img.width, h = img.height;
        if (w > maxW) { h = h * maxW / w; w = maxW; }
        if (h > maxH) { w = w * maxH / h; h = maxH; }
        const c = document.createElement('canvas');
        c.width = Math.round(w); c.height = Math.round(h);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => rej(new Error('图片解析失败'));
      img.src = fr.result;
    };
    fr.onerror = () => rej(new Error('读取失败'));
    fr.readAsDataURL(file);
  });
}

/* 导出错题文本 */
function exportWrongs() {
  const text = state.wrongs.map(w => {
    const m = modOf(w.module);
    return `【${w.date}】${m.emoji}${m.short} / ${w.reason}${w.solved ? ' / 已解决' : ''}\n${w.content}`;
  }).join('\n\n');
  if (!text) { toast('错题本是空的', 'bad'); return; }
  const blob = new Blob(['﻿' + text], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `错题本_${todayStr()}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('已导出错题文本');
}

/* ───────── 每周汇总 ───────── */
function renderWeekly() {
  const sel = $('#wk-week');
  const now = new Date();
  const weeks = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 7);
    const { mon, sun, label } = weekRange(d);
    const key = dateStr(mon);
    if (!weeks.find(w => w.key === key)) weeks.push({ key, label });
  }
  if (!weeks.some(w => w.key === weekKey(now))) weeks.unshift({ key: weekKey(now), label: weekRange(now).label });
  const prev = sel.value || weeks[0].key;
  sel.innerHTML = weeks.map(w => `<option value="${w.key}">${esc(w.label)}</option>`).join('');
  if (weeks.some(w => w.key === prev)) sel.value = prev;

  const wkDays = daysOfWeek(sel.value);
  const wrongs = state.wrongs.filter(w => wkDays.includes(w.date));
  const el = $('#wk-report');

  if (!wrongs.length) {
    el.innerHTML = `<div class="wk-banner">📊 ${esc(sel.value ? weekRange(parseDate(sel.value)).label : '')} · 本周暂无错题记录</div>
      <p class="hint">这周还没收集错题。错题是提分的宝藏——收集越多，总结越准！</p>
      <div class="wk-section"><h3>💡 本周提升建议</h3>
      <div class="wk-tip-item"><b>把错题用起来：</b>做完题立刻记录错题（拍照/语音都行），每周日回顾一遍，考前错题本就是你的提分秘籍。</div></div>`;
    return;
  }

  const solvedN = wrongs.filter(w => w.solved).length;
  const byMod = MODULES.map(m => ({ m, n: wrongs.filter(w => w.module === m.key).length })).filter(x => x.n > 0);
  const byReason = {};
  wrongs.forEach(w => { byReason[w.reason] = (byReason[w.reason] || 0) + 1; });
  const topReason = Object.entries(byReason).sort((a, b) => b[1] - a[1])[0];

  /* 生成可提升点 */
  const tips = [];
  const maxMod = byMod.sort((a, b) => b.n - a.n)[0];
  if (maxMod && maxMod.n >= 3) {
    tips.push(`【${maxMod.m.emoji} ${maxMod.m.short}】本周错题 ${maxMod.n} 题、占比最高，是本周提分主战场。建议：① 回归基础知识点重新梳理 → ② 重做本周全部错题 → ③ 每天 15 分钟专项刷题巩固。`);
  }
  const REASON_ADVICE = {
    '知识点不熟': '错因多为"知识点不熟"：建议把相关考点做成背诵卡片，纳入每日考点打卡，每天睡前复述一遍。',
    '审题失误': '错因多为"审题失误"：建议做题时先圈画题干关键词（"正确/不正确""属于/不属于"），做完检查 30 秒再审一遍题。',
    '计算失误': '错因多为"计算失误"：建议每天 15 分钟速算训练（截位直除、尾数法），资料分析草稿规范化。',
    '时间不足': '错因多为"时间不足"：建议每周 1-2 次整套限时模拟，卡时间做模块，训练做题节奏。',
    '其他': '错因多为"其他"：回顾错题时补充具体原因，方便下周精准定位。',
  };
  if (topReason && REASON_ADVICE[topReason[0]]) tips.push(REASON_ADVICE[topReason[0]]);
  const zzN = byMod.find(x => x.m.key === 'zz');
  if (zzN && zzN.n >= 2) tips.push(`时政/常识错题 ${zzN.n} 题：时政靠积累，建议每天坚持「每日时政」打卡并标记考点，考前一个月集中背诵高频考点。`);
  const slN = byMod.find(x => x.m.key === 'sl');
  if (slN) tips.push(`申论错题 ${slN.n} 题：申论要动笔，建议本周至少精写 2 篇小作文/大作文，对照范文改一遍。`);
  const openN = wrongs.length - solvedN;
  if (openN > 0) tips.push(`还有 ${openN} 题未解决：建议本周日抽出 30 分钟，把错题逐题重做一遍并标记解决，保持错题本"日清周结"。`);
  if (wrongs.length >= 10) tips.push(`本周错题 ${wrongs.length} 题，题量较大：注意劳逸结合，错题多说明暴露的问题多，这其实是好事——现在解决总比考场上遇到强。`);
  if (tips.length === 0) tips.push(`本周错题 ${wrongs.length} 题，继续保持记录习惯，下周重点盯住正确率的提升。`);

  const maxN = Math.max(1, ...byMod.map(x => x.n));
  el.innerHTML = `
    <div class="wk-banner">📊 ${esc(weekRange(parseDate(sel.value)).label)} · 错题 ${wrongs.length} 条 · 已解决 ${solvedN} 条</div>

    <div class="wk-tiles">
      <div class="stat-box"><div class="v">${wrongs.length}</div><div class="l">本周错题</div></div>
      <div class="stat-box"><div class="v" style="color:var(--ok)">${solvedN}</div><div class="l">已解决</div></div>
      <div class="stat-box"><div class="v" style="color:var(--bad)">${openN}</div><div class="l">未解决</div></div>
      <div class="stat-box"><div class="v">${byMod.length}</div><div class="l">涉及板块</div></div>
    </div>

    <div class="wk-section"><h3>📌 各板块错题分布</h3>
      <div class="chart-bars">${byMod.map(x => `
        <div class="chart-row">
          <span class="bar-label">${x.m.emoji} ${esc(x.m.short)}</span>
          <div class="bar-track"><div class="bar-fill" style="background:${x.m.color};width:${x.n / maxN * 100}%"></div></div>
          <span class="bar-val">${x.n} 题</span>
        </div>`).join('')}
      </div>
    </div>

    <div class="wk-section"><h3>🔍 错误原因分布</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${Object.entries(byReason).map(([r, n]) =>
        `<span class="chip" style="border-color:var(--axis)">${esc(r)} ×${n}</span>`).join('')}
      </div>
    </div>

    <div class="wk-section"><h3>💡 本周可提升点</h3>
      ${tips.map(t => `<div class="wk-tip-item">${t}</div>`).join('')}
    </div>

    <div class="wk-section"><h3>📒 本周错题明细（最近 10 条）</h3>
      <div class="wk-list">${wrongs.slice(0, 10).map(w => {
        const m = modOf(w.module);
        return `<div class="sz-item"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px">
          <span class="chip" style="border-color:${m.color};color:${m.color}">${m.emoji} ${m.short}</span>
          <span class="w-date">${esc(w.date)}</span>${w.solved ? '<span class="chip" style="border-color:var(--ok);color:var(--ok)">✓</span>' : ''}</div>
          <div style="font-size:13px;white-space:pre-wrap">${esc(w.content || '(仅图片)')}</div></div>`;
      }).join('')}
      </div>
    </div>`;
}

/* ───────── 每日时政 ───────── */
function getSzToday() { return state.sz[todayStr()]; }

function renderShizheng() {
  const t = todayStr();
  $('#sz-date').textContent = fmtCN(new Date());
  const sz = state.sz[t];
  const status = $('#sz-status');
  const list = $('#sz-list');

  if (!sz || !sz.items || !sz.items.length) {
    status.textContent = '今日时政尚未抓取 · 点击「立即更新」手动获取，或等每天 8 点自动更新';
    status.style.color = 'var(--warn)';
    list.innerHTML = '<div class="sz-empty">还没有时政内容 🗞️<br>点击右上角「🔄 立即更新」试试！</div>';
    return;
  }

  status.textContent = sz.fetchedAt
    ? (sz.status === 'manual' ? '含手动添加内容 · 最近更新 ' + new Date(sz.fetchedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
                               : '自动抓取成功 · ' + new Date(sz.fetchedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }))
    : '今日内容';
  status.style.color = 'var(--ink-3)';

  list.innerHTML = sz.items.map((it, i) => {
    const tags = (it.tags || []).map(tg => {
      const tinfo = SZ_TAGS.find(x => x.tag === tg);
      const cls = tinfo && tinfo.hint.startsWith('★') ? 'tag-key' : 'tag-mid';
      return `<span class="chip ${cls}">${esc(tg)}</span>`;
    }).join('');
    return `<div class="sz-item">
      <span style="color:var(--ink-3);font-size:12px">${i + 1}.</span>
      ${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title)}</a>` : `<span class="sz-no-link">${esc(it.title)}</span>`}
      <div class="sz-meta">${tags}<span class="sz-source">${esc(it.source || '')}</span></div>
    </div>`;
  }).join('');
}

/* 通过代理链抓取网页文本 */
async function fetchText(url) {
  const proxies = [
    { n: 'r.jina.ai', f: (u) => 'https://r.jina.ai/' + u },
    { n: 'allorigins', f: (u) => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u) },
  ];
  for (const p of proxies) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      const r = await fetch(p.f(url), { signal: ctrl.signal });
      clearTimeout(timer);
      if (!r.ok) continue;
      const txt = await r.text();
      if (txt && txt.length > 300) return txt;
    } catch (e) { /* 换下一个代理 */ }
  }
  return null;
}

/* 从抓取文本解析新闻条目（markdown 链接或 HTML <a>） */
function parseNews(text, source) {
  const items = [];
  const junk = /首页|登录|注册|客户端|下载|广告|专题|直播|更多|返回|顶部|手机版|English|简体|繁体|搜索|新闻联播|节目|栏目|官网/;
  /* markdown: [标题](url) */
  const mdRe = /\[([^\]]{6,80})\]\((\s*https?:\/\/[^)\s]+)\)/g;
  let m;
  while ((m = mdRe.exec(text)) !== null) {
    const title = m[1].replace(/[#*`>]/g, '').trim();
    if (title && !junk.test(title) && title.length >= 8) items.push({ title, url: m[2].trim() });
  }
  if (items.length >= 5) return dedupe(items);
  /* html: <a href="url">title</a> */
  const htmlRe = /<a[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]{4,80}?)<\/a>/gi;
  while ((m = htmlRe.exec(text)) !== null) {
    const title = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (title && !junk.test(title) && title.length >= 8 && !/\.(jpg|png|gif|css|js)(\?|$)/i.test(m[1])) items.push({ title, url: m[1] });
  }
  return dedupe(items);
}
function dedupe(items) {
  const seen = new Set(), out = [];
  for (const it of items) {
    const k = it.title.replace(/\s+/g, '').slice(0, 24);
    if (!seen.has(k)) { seen.add(k); out.push(it); }
  }
  return out;
}

/* 考点标签匹配 */
function tagNews(item) {
  const tags = [];
  SZ_TAGS.forEach(t => { if (t.words.some(w => item.title.includes(w))) tags.push(t.tag); });
  return tags;
}

/* 抓取今日时政 */
async function fetchShizheng(manual) {
  const status = $('#sz-status');
  const btn = $('#sz-refresh');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ 抓取中…'; }
  status.textContent = '正在抓取荔枝网、人民网、新华网等站点（约 15-60 秒）…';
  status.style.color = 'var(--warn)';

  let all = [];
  for (const src of SZ_SOURCES) {
    try {
      const txt = await fetchText(src.url);
      if (!txt) continue;
      const items = parseNews(txt, src.name).slice(0, 10);
      items.forEach(it => { it.source = src.name; it.tags = tagNews(it); });
      all = all.concat(items);
      status.textContent = `已抓取 ${src.name}（${items.length} 条）…`;
    } catch (e) { /* 单源失败跳过 */ }
  }

  all = dedupe(all).slice(0, 24);

  if (btn) { btn.disabled = false; btn.textContent = '🔄 立即更新'; }

  if (!all.length) {
    status.textContent = '⚠️ 抓取失败：新闻站点或中转代理暂时不可达。可稍后重试，或用「✏️ 手动添加」粘贴今日要闻。';
    status.style.color = 'var(--bad)';
    toast('时政抓取失败，已切换手动模式', 'bad');
    return false;
  }

  state.sz[todayStr()] = { items: all, status: manual ? 'manual' : 'ok', fetchedAt: Date.now() };
  save();
  renderShizheng();
  renderOverview();
  toast(`时政更新完成，共 ${all.length} 条 ✅`);
  beep();
  return true;
}

function initShizhengUI() {
  $('#sz-refresh').onclick = () => { if (confirm('现在手动抓取今日时政？')) fetchShizheng(true); };
  $('#ov-refresh-sz').onclick = () => fetchShizheng(true);
  $('#sz-manual').onclick = () => {
    const title = prompt('粘贴一条今日时政标题：');
    if (!title || !title.trim()) return;
    const url = prompt('附上原文链接（可留空）：') || '';
    const it = { title: title.trim(), url: url.trim(), source: '手动添加', tags: tagNews({ title: title.trim() }) };
    const t = todayStr();
    if (!state.sz[t]) state.sz[t] = { items: [], status: 'manual', fetchedAt: Date.now() };
    state.sz[t].items.unshift(it);
    state.sz[t].status = 'manual';
    save(); renderShizheng();
    toast('已添加时政条目 ✅');
  };
}

/* ───────── 每日考点 ───────── */
function getTodayKaodian() {
  const t = todayStr();
  if (!state.kd[t]) state.kd[t] = { done: {} };
  const done = state.kd[t].done;
  const doy = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return MODULES.map((m, i) => {
    const seeds = SEED_KAODIAN[m.key] || [];
    const customs = state.kaodianCustom[m.key] || [];
    const pool = customs.concat(seeds);
    if (!pool.length) return null;
    const item = pool[(doy + i * 3) % pool.length];
    return {
      module: m.key, emoji: m.emoji, color: m.color, tint: m.tint,
      title: item.title, content: item.content, tip: item.tip,
      custom: item.custom || false,
      memorized: !!done[m.key],
    };
  }).filter(Boolean);
}

function renderKaodian() {
  $('#kd-date').textContent = fmtCN(new Date());
  const list = $('#kd-list');
  const items = getTodayKaodian();
  if (!items.length) { list.innerHTML = '<div class="kd-empty">暂无考点内容</div>'; return; }

  list.innerHTML = items.map(k => `
    <div class="kd-card ${k.memorized ? 'memorized' : ''}" data-m="${k.module}">
      <div class="kd-head">
        <span class="kd-title" style="color:${k.color}">${k.emoji} ${esc(k.title)}</span>
        <span class="chip" style="border-color:${k.color};color:${k.color}">${esc(modOf(k.module).short)}</span>
      </div>
      <div class="kd-content">${esc(k.content)}</div>
      ${k.tip ? `<div class="kd-tip">💡 ${esc(k.tip)}</div>` : ''}
      <div class="kd-foot">
        <button class="btn btn-mini ${k.memorized ? 'btn-gold' : 'btn-red'}" data-act="mem">${k.memorized ? '✓ 已记住' : '记住了'}</button>
        ${k.custom ? `<button class="btn btn-mini" data-act="edit">编辑</button>
                      <button class="btn btn-mini btn-danger" data-act="del">删除</button>` : ''}
      </div>
    </div>`).join('');

  list.querySelectorAll('.kd-card').forEach(card => {
    const mk = card.dataset.m;
    card.querySelector('[data-act="mem"]').onclick = () => {
      const t = todayStr();
      if (!state.kd[t]) state.kd[t] = { done: {} };
      state.kd[t].done[mk] = !state.kd[t].done[mk];
      save(); renderKaodian();
      if (state.kd[t].done[mk]) beep();
    };
    const del = card.querySelector('[data-act="del"]');
    if (del) del.onclick = () => {
      if (!confirm('删除这个自定义考点？')) return;
      state.kaodianCustom[mk] = (state.kaodianCustom[mk] || []).filter(x => x.title !== card.querySelector('.kd-title').textContent.replace(/^\S+\s/, ''));
      save(); renderKaodian();
    };
    const ed = card.querySelector('[data-act="edit"]');
    if (ed) ed.onclick = () => addCustomKaodian(mk, card.querySelector('.kd-title').textContent.replace(/^\S+\s/, ''));
  });
}

function addCustomKaodian(moduleKey, editTitle) {
  const mk = moduleKey || curModule || 'zz';
  const customs = state.kaodianCustom[mk] || [];
  const existing = editTitle ? customs.find(x => x.title === editTitle) : null;
  const title = prompt('考点标题：', existing ? existing.title : '');
  if (!title || !title.trim()) return;
  const content = prompt('考点内容（易错易混点，可多行用换行分隔）：', existing ? existing.content : '');
  if (!content || !content.trim()) return;
  const tip = prompt('记忆小技巧（可留空）：', existing ? existing.tip : '') || '';
  if (existing) { existing.content = content; existing.tip = tip; }
  else customs.unshift({ title: title.trim(), content: content.trim(), tip: tip.trim(), custom: true });
  state.kaodianCustom[mk] = customs;
  save(); renderKaodian();
  toast('考点已保存 ✅');
}

/* ───────── 设置 ───────── */
function renderSettings() {
  $('#set-name').value = state.settings.name;
  $('#set-notify8').checked = !!state.settings.notify8;

  const help = $('#help-text');
  help.innerHTML = `
    <b>1️⃣ 每日任务</b>：点任务即可打卡，进度在总览环形图中可视化；可删模板、自定义任务；连续打卡有 🔥 显示。<br>
    <b>2️⃣ 考试倒计时</b>：总览页添加/删除考试，头部自动显示最近 3 场倒计时。<br>
    <b>3️⃣ 学习板块</b>：5 大板块分别记录"做题数、做对数、时长、今日要点"，自动算正确率并绘制近 7 天图表。<br>
    <b>4️⃣ 错题收集</b>：文字 / 🎙️ 语音转文字（需 Chrome/Edge）/ 📷 拍照上传（图片存在浏览器 IndexedDB），自动带日期和板块分组；每周自动汇总并给出可提升点，可打印成 PDF。<br>
    <b>5️⃣ 每日时政</b>：早 8 点自动抓取荔枝网、人民网、新华网、央视网等时政要闻，自动标注国考考点标签和原文链接；网络不通时可用「手动添加」粘贴。<br>
    <b>6️⃣ 每日考点</b>：早 8 点更新，5 大板块各一个易错易混考点（已内置题库，可自定义添加）；点"记住了"打卡。<br>
    <b>💾 数据安全</b>：数据存浏览器本地。换电脑/清缓存前，请到设置页「导出数据」备份（错题图片保存在本机浏览器，导出只含文字）。<br>
    <b>🕗 早 8 点提醒</b>：需要浏览器开着页面；允许通知权限后，8 点自动更新并弹通知提醒。<br>
    <b>🏆 加油</b>：稳定 > 突击，坚持每天完成任务，上岸在望！`;
}

function initSettingsUI() {
  $('#set-name').addEventListener('change', (ev) => {
    state.settings.name = ev.target.value.trim() || '训练家';
    save(); renderHeader(); toast('昵称已保存');
  });
  $('#set-notify8').addEventListener('change', (ev) => {
    state.settings.notify8 = ev.target.checked;
    save(); toast(ev.target.checked ? '已开启早 8 点自动更新' : '已关闭早 8 点自动更新');
  });
  $('#set-export').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `公考工作台数据_${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('数据已导出（不含错题图片）');
  };
  $('#set-import').onclick = () => $('#set-import-file').click();
  $('#set-import-file').onchange = (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const data = JSON.parse(fr.result);
        if (!data || typeof data !== 'object' || !data.exams) throw new Error('格式不对');
        if (!confirm('导入将覆盖当前所有数据，确定继续？')) return;
        state = Object.assign(defaultState(), data);
        state.settings = Object.assign({ name: '训练家', notify8: true }, data.settings || {});
        save(); renderAll();
        toast('数据导入成功 ✅');
      } catch (e) { toast('导入失败：文件格式不正确', 'bad'); }
    };
    fr.readAsText(file);
  };
  $('#set-reset-kd').onclick = () => {
    if (!confirm('删除所有自定义考点，恢复内置题库？')) return;
    state.kaodianCustom = {};
    save(); renderKaodian(); toast('已恢复默认考点题库');
  };
  $('#set-clear').onclick = () => {
    if (!confirm('⚠️ 真的要清空所有数据吗？此操作不可恢复！')) return;
    if (!confirm('再次确认：所有记录、错题、数据将全部删除。')) return;
    localStorage.removeItem(LS_KEY);
    indexedDB.deleteDatabase('gk_workbench_photos');
    location.reload();
  };
  $('#wk-print').onclick = () => window.print();
  $('#wrong-export').onclick = exportWrongs;
  $('#task-add-custom').onclick = () => {
    const label = prompt('自定义任务内容：');
    if (!label || !label.trim()) return;
    const mm = prompt('所属板块（可留空为通用）：\n1 时政常识\n2 言语理解\n3 判断推理\n4 资料分析\n5 申论');
    const map = { '1': 'zz', '2': 'yy', '3': 'pj', '4': 'zl', '5': 'sl' };
    state.taskTemplates.push({ id: 'c-' + uid(), label: label.trim(), module: map[mm] || 'all' });
    save(); renderTasks(); renderOverview();
    toast('任务已添加 ✅');
  };
  $('#task-reset-day').onclick = () => {
    const t = todayStr();
    if (state.tasks[t] && Object.keys(state.tasks[t].done || {}).length && !confirm('今天已有打卡记录，确定清空今天的任务状态？')) return;
    state.tasks[t] = { done: {} };
    save(); renderTasks(); renderOverview();
    toast('今天重新开始，加油！');
  };
  $('#kd-add').onclick = () => addCustomKaodian(curModule);
}

/* ───────── 早 8 点定时任务 ───────── */
function requestNotifyPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().then(p => {
      if (p === 'granted') toast('通知已开启：早 8 点会自动提醒时政与考点更新 🔔');
    });
  }
}

function checkEightOClock() {
  const now = new Date();
  if (now.getHours() === 8 && now.getMinutes() < 5 && state.settings.notify8) {
    const t = todayStr();
    const sz = state.sz[t];
    if (!sz || !sz.items || !sz.items.length) {
      fetchShizheng(false).then(ok => {
        if (ok && 'Notification' in window && Notification.permission === 'granted') {
          new Notification('📰 公考训练家：今日时政已更新', { body: '时政热点与考点标签已就绪，去看看吧！' });
        }
      });
    }
    if (!state.kd[t]) state.kd[t] = { done: {} };
    const newly = !state.kd[t]._notified;
    state.kd[t]._notified = true;
    if (newly && 'Notification' in window && Notification.permission === 'granted') {
      new Notification('🧠 公考训练家：今日考点已更新', { body: '5 大板块易错易混考点已就绪，开始背诵吧！' });
    }
    save();
  }
}

/* ───────── 初始化 ───────── */
/* 全局错误捕获：把错误显示在页顶横幅，便于发现和反馈问题 */
window.addEventListener('error', (ev) => {
  const box = document.getElementById('js-error');
  if (!box) return;
  box.classList.remove('hidden');
  document.getElementById('js-error-msg').textContent = ev.message || '未知错误';
  console.error(ev.error || ev.message);
});
window.addEventListener('unhandledrejection', (ev) => {
  const box = document.getElementById('js-error');
  if (!box) return;
  box.classList.remove('hidden');
  document.getElementById('js-error-msg').textContent = '异步错误：' + (ev.reason && ev.reason.message ? ev.reason.message : String(ev.reason));
  console.error(ev.reason);
});

function init() {
  load();
  initTabs();
  initWrongsUI();
  initShizhengUI();
  initSettingsUI();

  /* 页面加载：若当日时政未抓取，静默自动抓取（URL 带 #noauto 时跳过，便于离线测试） */
  const t = todayStr();
  if (!location.hash.includes('noauto') && (!state.sz[t] || !state.sz[t].items || !state.sz[t].items.length)) {
    fetchShizheng(false);
  }

  renderAll();

  /* 通知权限（用户首次交互时请求） */
  document.addEventListener('click', requestNotifyPermission, { once: true });

  /* 每 30 秒检查一次是否到 8 点 */
  setInterval(checkEightOClock, 30000);
  checkEightOClock();

  /* 8 点后刷新页面也补生成 */
  window.addEventListener('focus', () => { renderHeader(); });
}

document.addEventListener('DOMContentLoaded', init);

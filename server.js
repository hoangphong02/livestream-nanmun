require('dotenv').config();

const http = require('http');
const path = require('path');
const fs = require('fs');
const express = require('express');
const { WebSocketServer } = require('ws');
const {
  TikTokLiveConnection,
  WebcastEvent,
  ControlEvent,
  SignConfig,
  RoomIdRouteConfig
} = require('tiktok-live-connector');

RoomIdRouteConfig.skipFetchRoomIdFromEulerRoute = true;

const PORT = Number(process.env.PORT) || 3001;
const SETTINGS_FILE = path.join(__dirname, 'settings.json');

const CLIENTS = {
  spicy_boy:   { name: 'Khách Nghiện Mì Cay', icon: '🌶️', basePimples: 22 },
  boba_girl:   { name: 'Khách Nghiện Trà Sữa', icon: '🧋', basePimples: 24 },
  gamer_night: { name: 'Khách Thức Khuya 3H', icon: '🌙', basePimples: 26 },
  ceo_fried:   { name: 'Chủ Tịch Đồ Chiên', icon: '🍟', basePimples: 28 }
};
const CLIENT_ORDER = ['spicy_boy', 'boba_girl', 'gamer_night', 'ceo_fried'];

const ACTION_META = {
  troll_noodle: { label: 'Tô Mì Cay (+Mụn)',        icon: '🌶️', team: 'troll', bossCount: 0 },
  troll_boba:   { label: 'Trà Sữa (+Mụn Chúa)',     icon: '🧋', team: 'troll', bossCount: 1 },
  troll_fried:  { label: 'Gà Rán Mì Cay (+2 Boss)', icon: '🍟', team: 'troll', bossCount: 2 },
  troll_night:  { label: 'Thức Khuya 3H (+4 Boss)', icon: '🌙', team: 'troll', bossCount: 4 },
  troll_feast:  { label: 'ĐẠI TIỆC MỤN (+6 Boss!)', icon: '💀', team: 'troll', bossCount: 6 },
  pop_pimple:   { label: 'Phụ Nhân Viên Nặn Mụn',   icon: '🫧', team: 'spa',   bossCount: 0 },
  nose_strip:   { label: 'Lột Mụn Đầu Đen',         icon: '🧴', team: 'spa',   bossCount: 0 },
  laser_vac:    { label: 'Máy Hút Laser Spa',       icon: '🔫', team: 'spa',   bossCount: 0 },
  vip_glowup:   { label: 'Mặt Nạ Vàng Lột Xác',     icon: '👑', team: 'spa',   bossCount: 0 }
};

// Danh sach qua tang THUC TE cua TikTok Live -> Troll nhan vien Spa moc them mun!
const DEFAULT_GIFT_RULES = [
  {
    id: 'rose',
    giftName: 'Hoa Hồng',
    giftIcon: '🌹',
    foodIcon: '🌶️',
    label: 'Tô Mì Cay',
    minCoins: 1,
    maxCoins: 4,
    action: 'troll_noodle',
    amount: 5
  },
  {
    id: 'finger_heart',
    giftName: 'Trái Tim Tay',
    giftIcon: '🫰',
    foodIcon: '🧋',
    label: 'Trà Sữa',
    minCoins: 5,
    maxCoins: 29,
    action: 'troll_boba',
    amount: 15
  },
  {
    id: 'donut',
    giftName: 'Bánh Donut',
    giftIcon: '🍩',
    foodIcon: '🍟',
    label: 'Gà Rán Cay',
    minCoins: 30,
    maxCoins: 99,
    action: 'troll_fried',
    amount: 35
  },
  {
    id: 'hat',
    giftName: 'Tay Tim / Mũ',
    giftIcon: '🎩',
    foodIcon: '🌙',
    label: 'Thức Khuya 3H',
    minCoins: 100,
    maxCoins: 299,
    action: 'troll_night',
    amount: 80
  },
  {
    id: 'vip_troll',
    giftName: 'Quà VIP 300+',
    giftIcon: '👑',
    foodIcon: '💀',
    label: 'Đại Tiệc Mụn',
    minCoins: 300,
    maxCoins: 999999,
    action: 'troll_feast',
    amount: 150
  }
];

const DEFAULT_SETTINGS = {
  username: process.env.TIKTOK_USERNAME || '',
  apiKey: process.env.EULER_API_KEY || '',
  allowComment: true,
  allowGift: true,
  allowFollow: true,
  allowLike: true,
  commentPopCount: 1,
  followPopCount: 2,
  likesPerTrigger: 25,
  likePopCount: 2,
  minGiftCoins: 1,
  autoPopEnabled: true,
  autoPopIntervalSec: 1.9,
  glowUpDurationSec: 5.0,
  showGiftLegend: true,
  currentClient: 'spicy_boy',
  bgmTrack: 'chill',
  bgmEnabled: true,
  bgmVolume: 0.30,
  sfxEnabled: true,
  sfxVolume: 0.92,
  voiceEnabled: true,
  voiceVolume: 0.95,
  voiceStyle: 'sweet',
  giftRules: DEFAULT_GIFT_RULES
};

let settings = loadSettings();

function loadSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
      const merged = { ...DEFAULT_SETTINGS, ...saved };
      if (!merged.apiKey && process.env.EULER_API_KEY) merged.apiKey = process.env.EULER_API_KEY;
      if (!merged.username && process.env.TIKTOK_USERNAME) merged.username = process.env.TIKTOK_USERNAME;
      const trollActions = new Set(['troll_noodle', 'troll_boba', 'troll_fried', 'troll_night', 'troll_feast']);
      if (!Array.isArray(merged.giftRules) || merged.giftRules.length === 0 || !merged.giftRules.some((r) => trollActions.has(r.action))) {
        merged.giftRules = DEFAULT_GIFT_RULES.map((r) => ({ ...r }));
      }
      if (!CLIENTS[merged.currentClient]) merged.currentClient = 'spicy_boy';
      return merged;
    }
  } catch (err) {
    console.warn('Khong doc duoc settings.json, dung mac dinh:', err.message);
  }
  return {
    ...DEFAULT_SETTINGS,
    giftRules: DEFAULT_GIFT_RULES.map((r) => ({ ...r }))
  };
}

function saveSettings() {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf8');
  } catch (err) {
    console.warn('Khong luu duoc settings.json:', err.message);
  }
}

// === TRANG THAI SPA & HE THONG ===
let tiktokConnection = null;
let liveStatus = {
  connected: false,
  connecting: false,
  username: settings.username || '',
  roomId: '',
  viewerCount: 0,
  error: '',
  apiKeySet: Boolean(settings.apiKey)
};

let gameState = {
  clientId: settings.currentClient || 'spicy_boy',
  clientNumber: 1,
  glowUpCount: 0,
  pimplesLeft: 22,
  bossLeft: 2,
  cleanPercent: 0,
  totalPopped: 0,
  totalTrolled: 0,
  phase: 'TREATMENT',
  lastHero: ''
};

let spaHeroes = new Map();
let trollKings = new Map();
let recentEvents = [];
let logs = [];
let simSeq = 1;
let likeAccumulator = 0;
let lastGlowKey = '';

// === BO LOC TEN NHAY CAM / TUC TIU ===
const EXACT_BAD_WORDS_RAW = [
  'địt', 'đụ', 'đéo', 'đĩ', 'đm', 'đmm', 'đcm', 'đcmm', 'đkm', 'đkmm',
  'lồn', 'cặc', 'buồi', 'cứt', 'phò', 'chịch', 'nứng', 'địt mẹ', 'đụ mẹ',
  'con đĩ', 'đồ đĩ', 'thằng chó', 'con chó', 'óc chó', 'súc vật', 'chết đi',
  'tự tử', 'giết người', 'chém giết', 'khủng bố', 'ma túy', 'cần sa', 'đập đá',
  'tài xỉu', 'cá độ', 'lô đề', 'xóc đĩa', 'nổ hũ', 'mại dâm', 'kích dục',
  'đi khách', 'lừa đảo', 'mất dạy', 'vãi lồn', 'vãi cặc', 'như lồn', 'như cặc',
  'bú cu', 'bú lồn', 'chó đẻ', 'đĩ mẹ', 'mẹ kiếp', 'con mẹ mày', 'đéo mẹ'
];

const EXACT_BAD_TOKENS_NORM = new Set([
  'dm', 'dmm', 'dcm', 'dcmm', 'dkm', 'dkmm', 'vcl', 'vkl', 'vl', 'cl', 'clm', 'cmm', 'cc',
  'dit', 'ditme', 'dume', 'ducc', 'lon', 'loz', 'lonz', 'cac', 'cak', 'buoi', 'chich',
  'occho', 'thangcho', 'concho', 'sucvat', 'matday', 'conmemay', 'chode', 'dime',
  'vailon', 'vaicac', 'buclon', 'bucu', 'djt', 'd1t', 'l0n', 'c4c', 'vklz', 'vcll',
  'fuck', 'fucking', 'fucker', 'fck', 'fuk', 'shit', 'bullshit', 'bitch', 'asshole',
  'dick', 'cock', 'pussy', 'cunt', 'whore', 'slut', 'nigger', 'nigga', 'faggot',
  'retard', 'porn', 'pornhub', 'sex', 'sexy18', 'xxx', 'nsfw', 'hentai', 'nude',
  'onlyfans', 'jav', 'xnxx', 'xvideos',
  'taixiu', 'kubet', 'sunwin', 'go88', 'hitclub', 'rikvip', 'casino', 'xocdia',
  'nohu', 'matuy', 'heroin', 'cocaine', 'maidam', 'kichduc', 'luadao', 'scam',
  'khungbo', 'telegram', 'chuyenkhoan', '18+', '69'
]);

const EXACT_BAD_PHRASES_NORM = [
  'tai xiu', 'ca do', 'lo de', 'xoc dia', 'no hu', 'ban ca', 'ma tuy', 'can sa',
  'dap da', 'tu tu', 'giet nguoi', 'chem giet', 'khung bo', 'mai dam', 'kich duc',
  'di khach', 'lua dao', 'sugar baby', 'sugar daddy', 'gai goi', 'show hang',
  'dit me', 'du me', 'con me may', 'oc cho', 'thang cho', 'con cho', 'suc vat',
  'mat day', 'vai lon', 'vai cac', 'cho de', 'di me', 'me kiep', 'bu cu', 'bu lon',
  'nhu lon', 'nhu cac', 'chet di', 'chuyen khoan', 'cho so', 'soi cau'
];

const SUBSTRING_BAD_TERMS = [
  'kubet', 'sunwin', 'go88', 'hitclub', 'rikvip', 'taixiu', 'xocdia', 'nohu',
  'pornhub', 'onlyfans', 'xnxx', 'xvideos', 'hentai', 'telegram', 'chuyenkhoan',
  'matuy', 'heroin', 'cocaine', 'maidam', 'kichduc', 'luadao', 'khungbo',
  'ditme', 'vailon', 'vaicac', 'occho', 'thangcho', 'conmemay', 'sucvat'
];

function stripDiacritics(str) {
  return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}
function normalizeToken(tok) {
  return stripDiacritics(String(tok || '').toLowerCase())
    .replace(/[@]/g, 'a').replace(/[$]/g, 's').replace(/0/g, 'o').replace(/1/g, 'i')
    .replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's')
    .replace(/(.)\1{2,}/g, '$1$1').replace(/[^a-z0-9+]/g, '');
}
function normalizeRawLower(str) {
  return String(str || '').toLowerCase().replace(/\s+/g, ' ').trim();
}
function isTokenBad(rawToken) {
  const lowerClean = String(rawToken || '').toLowerCase().replace(/^[^a-zA-ZÀ-ỹ0-9+]+|[^a-zA-ZÀ-ỹ0-9+]+$/g, '');
  if (!lowerClean) return false;
  if (EXACT_BAD_WORDS_RAW.includes(lowerClean)) return true;
  const norm = normalizeToken(lowerClean);
  if (!norm) return false;
  if (EXACT_BAD_TOKENS_NORM.has(norm)) return true;
  const collapsed = norm.replace(/(.)\1+/g, '$1');
  if (collapsed.length >= 2 && EXACT_BAD_TOKENS_NORM.has(collapsed)) return true;
  if (SUBSTRING_BAD_TERMS.some((term) => norm.includes(term))) return true;
  const alphaOnly = norm.replace(/[0-9+]/g, '');
  if (alphaOnly.length >= 2 && EXACT_BAD_TOKENS_NORM.has(alphaOnly) && !['di', 'du', 'cu', 'cc'].includes(alphaOnly)) return true;
  return false;
}
function maskRestrictedPhrases(text) {
  let out = String(text || '');
  EXACT_BAD_WORDS_RAW.filter((p) => p.includes(' ')).forEach((phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(^|[\\s_.,!?;:-])${escaped}(?=$|[\\s_.,!?;:-])`, 'gi'), '$1 ');
  });
  const words = out.split(/\s+/).filter(Boolean);
  const keep = new Array(words.length).fill(true);
  const normWords = words.map((w) => normalizeToken(w));
  for (const phrase of EXACT_BAD_PHRASES_NORM) {
    const pParts = phrase.split(' ');
    for (let i = 0; i <= normWords.length - pParts.length; i++) {
      let match = true;
      for (let j = 0; j < pParts.length; j++) {
        if (normWords[i + j] !== pParts[j]) { match = false; break; }
      }
      if (match) {
        for (let j = 0; j < pParts.length; j++) keep[i + j] = false;
      }
    }
  }
  for (let i = 0; i < words.length; i++) {
    if (keep[i] && isTokenBad(words[i])) keep[i] = false;
  }
  return words.filter((_, i) => keep[i]).join(' ').replace(/\s+/g, ' ').trim();
}
function isRestrictedName(rawName) {
  const s = String(rawName || '').trim();
  if (!s) return false;
  const cleaned = maskRestrictedPhrases(s);
  if (cleaned !== s.replace(/\s+/g, ' ').trim()) return true;
  const lower = normalizeRawLower(s);
  return EXACT_BAD_WORDS_RAW.some((p) => p.includes(' ') && lower.includes(p));
}
function sanitizeDisplayName(rawName, fallback = 'Thánh Troll') {
  const cleaned = maskRestrictedPhrases(rawName);
  return cleaned || fallback;
}

// === THOAI NHAN VIEN SPA TU DONG (HAI HUOC, KHONG VAN XIN QUA) ===
let lastWelcomeAt = 0;
let lastVoiceBroadcastAt = 0;
let idleChatterIdx = 0;
let clientVoiceBusy = false;
let clientVoiceBusySince = 0;

function isVoiceBusyNow() {
  if (clientVoiceBusy && Date.now() - clientVoiceBusySince < 13000) return true;
  clientVoiceBusy = false;
  return false;
}

const IDLE_CHATTER_LINES = [
  (st) => `Ôi cố lên sắp xong ca rồi, còn có ${st.pimplesLeft} cục mụn nữa thôi là em được tan ca về nhà rồi cả nhà ơi!`,
  () => 'Làm ơn đừng ai cho khách ăn mì cay với trà sữa nữa nha, em nặn mỏi nhừ cả tay luôn rồi đó!',
  (st) => `Độ sạch da đang lên ${st.cleanPercent} phần trăm rồi! Sắp sạch bóng cho khách lột xác rồi cả nhà thả tim phụ em với!`,
  () => 'Cục mụn trên mặt khách nhìn ngứa tay quá, bình luận phụ nhân viên spa nặn nhanh cho kịp giờ tan ca nào!',
  (st) => st.pimplesLeft > 45
    ? `Trời ơi còn tới ${st.pimplesLeft} cục mụn lận, kiểu này nhân viên spa tăng ca xuyên đêm tới sáng mai mất thôi!`
    : 'Sắp xong rồi sắp xong rồi, nặn êm tay quá đi mất!'
];

function startIdleChatterTimer() {
  setInterval(() => {
    if (!settings.voiceEnabled) return;
    if (isVoiceBusyNow()) return;
    if (Date.now() - lastVoiceBroadcastAt < 11000) return;
    const fn = IDLE_CHATTER_LINES[idleChatterIdx % IDLE_CHATTER_LINES.length];
    idleChatterIdx += 1;
    lastVoiceBroadcastAt = Date.now();
    clientVoiceBusy = true;
    clientVoiceBusySince = Date.now();
    broadcast({ type: 'voice_announce', priority: 'normal', text: fn(gameState) });
  }, 12000);
}
startIdleChatterTimer();

// === EXPRESS SERVER ===
const app = express();
app.use(express.json({ limit: '5mb' }));
app.use('/vendor/three', express.static(path.join(__dirname, 'node_modules/three/build')));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/avatar-proxy', async (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl || typeof targetUrl !== 'string' || !/^https?:\/\//i.test(targetUrl)) {
    return res.status(400).send('Invalid URL');
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
        Referer: 'https://www.tiktok.com/'
      }
    });
    clearTimeout(timeout);
    if (!response.ok) return res.status(502).send('Failed to fetch avatar');
    res.setHeader('Content-Type', response.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (_) {
    res.status(502).send('Avatar proxy error');
  }
});

app.get('/api/tts', async (req, res) => {
  const text = String(req.query.text || '').trim().slice(0, 220);
  if (!text) return res.status(400).send('Missing text');
  try {
    const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q=${encodeURIComponent(text)}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    const response = await fetch(ttsUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
        Referer: 'https://translate.google.com/'
      }
    });
    clearTimeout(timeout);
    if (!response.ok) return res.status(502).send('TTS upstream error');
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (_) {
    res.status(502).send('TTS proxy error');
  }
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

function broadcast(payload) {
  const raw = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(raw);
  });
}

function addLog(level, text) {
  const time = new Date().toTimeString().slice(0, 8);
  const entry = { time, level, text };
  logs.unshift(entry);
  if (logs.length > 120) logs.pop();
  console.log(`[${time}] [${level.toUpperCase()}] ${text}`);
  broadcast({ type: 'log', entry });
}

function getTopSpaHeroes() {
  return Array.from(spaHeroes.values()).sort((a, b) => b.score - a.score).slice(0, 8);
}
function getTopTrolls() {
  return Array.from(trollKings.values()).sort((a, b) => b.score - a.score).slice(0, 8);
}

function recordRanking(map, { uniqueId, nickname, avatarUrl, score, coins }) {
  if (!uniqueId || score <= 0) return;
  const cur = map.get(uniqueId) || { uniqueId, nickname, avatarUrl: avatarUrl || '', score: 0, coins: 0 };
  cur.nickname = nickname || cur.nickname;
  if (avatarUrl) cur.avatarUrl = avatarUrl;
  cur.score += score;
  cur.coins += coins || 0;
  map.set(uniqueId, cur);
}

function pushFeed(ev) {
  recentEvents.unshift({ ...ev, time: new Date().toTimeString().slice(0, 8) });
  if (recentEvents.length > 14) recentEvents.pop();
  broadcast({
    type: 'feed_update',
    recentEvents,
    topSpaHeroes: getTopSpaHeroes(),
    topTrolls: getTopTrolls()
  });
}

function matchGiftRule(totalCoins, giftName = '') {
  const rules = Array.isArray(settings.giftRules) ? settings.giftRules : DEFAULT_GIFT_RULES;
  const sorted = [...rules].sort((a, b) => (Number(b.minCoins) || 0) - (Number(a.minCoins) || 0));
  for (const r of sorted) {
    const min = Number(r.minCoins) || 0;
    const max = Number(r.maxCoins) || 999999;
    if (totalCoins >= min && totalCoins <= max) return r;
  }
  return {
    id: 'fallback',
    giftName: giftName || 'Quà TikTok',
    giftIcon: '🎁',
    foodIcon: '🌶️',
    label: 'Tô Mì Cay',
    minCoins: 1,
    maxCoins: 999999,
    action: 'troll_noodle',
    amount: Math.max(5, Math.round(totalCoins * 2))
  };
}

function buildVoiceLine(action, spokenName, amount, giftName, foodLabel) {
  const cleanFood = String(foodLabel || 'đồ cay nóng').trim();
  switch (action) {
    case 'troll_feast':
      return `Báo động đỏ toàn tiệm Spa! Siêu đại gia ${spokenName} mở ${cleanFood}, mọc thẳng ${amount} cục mụn đầy mặt rồi! Nhân viên spa xin đầu hàng luôn cả nhà ơi!`;
    case 'troll_night':
      return `Hết cứu thật rồi! Đại gia ${spokenName} cho khách ${cleanFood}, bùng thêm ${amount} cục mụn thế này em tăng ca tới sáng mai mất thôi!`;
    case 'troll_fried':
      return `Ối giời ơi! ${spokenName} tặng ${giftName || 'quà'} đút ${cleanFood}, mặt đỏ bừng mọc thêm ${amount} cục mụn luôn rồi, cứu nhân viên spa với!`;
    case 'troll_boba':
      return `Á đừng mà! ${spokenName} lại đút ${cleanFood}, mọc thêm ${amount} cục mụn với Mụn Chúa to đùng rồi cả nhà ơi!`;
    case 'troll_noodle':
      return `Á cay quá! ${spokenName} đút ${cleanFood} làm mọc thêm ${amount} cục mụn nữa rồi, cho nhân viên spa tan ca với!`;
    case 'vip_glowup':
      return `Woa cảm ơn đại gia ${spokenName} tặng Mặt Nạ Vàng 24K, cứu nhân viên spa xóa sạch 100 phần trăm mụn luôn!`;
    case 'laser_vac':
      return `Đã quá! ${spokenName} bật Máy Hút Laser phụ nhân viên spa hút sạch ${amount} cục mụn!`;
    case 'nose_strip':
      return `Cảm ơn ${spokenName} dán Miếng Lột Mụn Đầu Đen kéo sạch ${amount} cục mụn trên mũi!`;
    default:
      return `Cảm ơn ${spokenName} đã phụ nhân viên spa nặn bụp ${amount} cục mụn!`;
  }
}

function dispatchSpaAction({
  uniqueId, nickname, avatarUrl, triggerType, action, amount = 1,
  ruleId = '', giftName = '', giftIcon = '', foodIcon = '', giftCoins = 0, repeatCount = 1, icon = '', label = ''
}) {
  const isGift = triggerType === 'gift' || triggerType === 'sim_gift';
  const meta = ACTION_META[action] || ACTION_META.troll_noodle;
  const isTroll = meta.team === 'troll';
  const isVip = amount >= 35 || giftCoins >= 30 || action === 'vip_glowup' || action === 'troll_feast' || action === 'troll_night';

  const rawNick = String(nickname || 'Khán Giả').trim();
  const displayNick = isGift
    ? sanitizeDisplayName(rawNick, isTroll ? 'Thánh Troll' : 'Bác Sĩ VIP')
    : (isRestrictedName(rawNick) ? 'Khán Giả' : rawNick);

  if (displayNick !== rawNick) addLog('warn', `🛡️ [LỌC TÊN] "${rawNick}" → "${displayNick}"`);

  if (isTroll) {
    recordRanking(trollKings, { uniqueId, nickname: displayNick, avatarUrl, score: amount, coins: giftCoins });
  } else {
    recordRanking(spaHeroes, { uniqueId, nickname: displayNick, avatarUrl, score: amount, coins: giftCoins });
  }

  const eventPayload = {
    id: `spa_${Date.now()}_${simSeq++}`,
    ruleId,
    uniqueId: String(uniqueId || `u_${Date.now()}`),
    nickname: displayNick,
    avatarUrl: avatarUrl || '',
    triggerType,
    action,
    amount: Math.max(1, Number(amount) || 1),
    bossCount: meta.bossCount || 0,
    team: meta.team,
    giftName,
    giftIcon: giftIcon || icon || meta.icon,
    foodIcon: foodIcon || meta.icon,
    giftCoins: Number(giftCoins) || 0,
    repeatCount: Number(repeatCount) || 1,
    icon: icon || foodIcon || meta.icon,
    label: label || meta.label,
    isVip,
    isGift
  };

  pushFeed(eventPayload);
  broadcast({ type: 'spa_action', event: eventPayload });

  if (isGift && settings.voiceEnabled) {
    const text = buildVoiceLine(action, displayNick, eventPayload.amount, giftName, label);
    lastVoiceBroadcastAt = Date.now();
    clientVoiceBusy = true;
    clientVoiceBusySince = Date.now();
    broadcast({ type: 'voice_announce', priority: isVip ? 'high' : 'normal', text });
  }
}

function broadcastLikeProgress(triggered = false) {
  const target = Math.max(1, Number(settings.likesPerTrigger) || 25);
  broadcast({
    type: 'like_progress',
    likeAccumulator,
    likesPerTrigger: target,
    likePopCount: Math.max(1, Number(settings.likePopCount) || 2),
    triggered
  });
}

function handleLikeBurst(count, user) {
  const target = Math.max(1, Number(settings.likesPerTrigger) || 25);
  const pops = Math.max(1, Number(settings.likePopCount) || 2);
  likeAccumulator += Math.max(1, Number(count) || 1);
  let triggered = false;
  while (likeAccumulator >= target) {
    likeAccumulator -= target;
    triggered = true;
    addLog('gift', `🫰 Đủ ${target} tym → Phụ nhân viên spa nặn ${pops} mụn!`);
    dispatchSpaAction({
      uniqueId: user?.uniqueId || `like_${simSeq++}`,
      nickname: user?.nickname || 'Hội Thả Tim',
      avatarUrl: user?.avatarUrl || '',
      triggerType: 'like',
      action: 'pop_pimple',
      amount: pops,
      icon: '🫰',
      label: `Đủ ${target} tym (-${pops} mụn)`
    });
  }
  broadcastLikeProgress(triggered);
}

// === TRICH XUAT TIKTOK LIVE CONNECTOR v2.x ===
function pickAvatarUrl(imgModel) {
  if (!imgModel) return '';
  if (Array.isArray(imgModel.urlList) && imgModel.urlList.length > 0) return imgModel.urlList[0];
  if (Array.isArray(imgModel.url) && imgModel.url.length > 0) return imgModel.url[0];
  return '';
}
function extractUserInfo(data) {
  const u = (data && data.user) || data || {};
  const uniqueId = u.displayId || u.uniqueId || data.uniqueId || u.id || data.userId || 'tiktok_user';
  const nickname = u.nickname || data.nickname || uniqueId;
  const avatarUrl =
    pickAvatarUrl(u.avatarThumb) || pickAvatarUrl(u.avatarMedium) ||
    pickAvatarUrl(u.avatarJpg) || pickAvatarUrl(u.profilePicture) ||
    (typeof data.profilePictureUrl === 'string' ? data.profilePictureUrl : '');
  return { uniqueId: String(uniqueId), nickname: String(nickname), avatarUrl };
}
function extractGiftInfo(data) {
  const g = data.gift || data.giftDetails || {};
  const ext = data.extendedGiftInfo || {};
  const giftName = g.name || g.giftName || ext.name || data.giftName || `Quà #${data.giftId || ''}`;
  const diamondPerUnit = Number(g.diamondCount ?? g.diamond_count ?? ext.diamond_count ?? ext.diamondCount ?? data.diamondCount ?? 1) || 1;
  const repeatCount = Number(data.repeatCount || 1) || 1;
  const totalCoins = diamondPerUnit * repeatCount;
  const giftType = Number(g.type ?? ext.type ?? data.giftType ?? 0);
  const repeatEnd = Boolean(Number(data.repeatEnd || 0));
  return { giftName, diamondPerUnit, repeatCount, totalCoins, giftType, repeatEnd };
}

async function disconnectTikTok() {
  if (tiktokConnection) {
    try { await tiktokConnection.disconnect(); } catch (_) {}
    tiktokConnection = null;
  }
  liveStatus.connected = false;
  liveStatus.connecting = false;
  liveStatus.roomId = '';
  liveStatus.viewerCount = 0;
  broadcast({ type: 'status', status: liveStatus });
}

async function resolveRoomIdDirect(cleanUser) {
  try {
    const url = `https://www.tiktok.com/api-live/user/room/?aid=1988&uniqueId=${encodeURIComponent(cleanUser)}&sourceType=54`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36' }
    });
    clearTimeout(timeout);
    if (!res.ok) return '';
    const json = await res.json();
    const rid = json?.data?.user?.roomId || json?.data?.liveRoom?.roomId || '';
    return rid && /^\d+$/.test(String(rid)) ? String(rid) : '';
  } catch (_) {
    return '';
  }
}

async function connectTikTok(rawUsername, rawApiKey) {
  const cleanUser = (rawUsername || '').trim().replace(/^@+/, '').replace(/^https?:\/\/(www\.)?tiktok\.com\/@/i, '').split(/[/?]/)[0];
  if (!cleanUser) {
    liveStatus.error = 'Vui lòng nhập ID kênh TikTok (không gồm @)';
    broadcast({ type: 'status', status: liveStatus });
    addLog('error', liveStatus.error);
    return;
  }

  const apiKey = rawApiKey !== undefined ? rawApiKey.trim() : (settings.apiKey || '').trim();
  settings.username = cleanUser;
  if (apiKey) settings.apiKey = apiKey;
  saveSettings();

  await disconnectTikTok();
  liveStatus.username = cleanUser;
  liveStatus.connecting = true;
  liveStatus.error = '';
  liveStatus.apiKeySet = Boolean(settings.apiKey);
  broadcast({ type: 'status', status: liveStatus });
  addLog('info', `Đang kết nối tới TikTok Live @${cleanUser}...`);

  try {
    if (settings.apiKey) {
      SignConfig.apiKey = settings.apiKey;
      SignConfig.cachedInstances = undefined;
    }
    const directRoomId = await resolveRoomIdDirect(cleanUser);
    if (directRoomId) addLog('info', `Đã tìm thấy Room ID: ${directRoomId}`);

    const connOptions = { processInitialData: false, enableExtendedGiftInfo: true, fetchRoomInfoOnConnect: !directRoomId };
    if (settings.apiKey) connOptions.apiKey = settings.apiKey;

    const seenMsgIds = new Set();
    const markSeen = (key) => {
      if (!key) return false;
      if (seenMsgIds.has(key)) return true;
      seenMsgIds.add(key);
      if (seenMsgIds.size > 400) seenMsgIds.delete(seenMsgIds.values().next().value);
      return false;
    };

    const conn = new TikTokLiveConnection(cleanUser, connOptions);
    tiktokConnection = conn;

    conn.on(ControlEvent.CONNECTED, (state) => {
      liveStatus.connected = true;
      liveStatus.connecting = false;
      liveStatus.roomId = state?.roomId || conn.roomId || '';
      liveStatus.error = '';
      broadcast({ type: 'status', status: liveStatus });
      addLog('success', `✅ Đã kết nối Live @${cleanUser} (Room: ${liveStatus.roomId})`);
    });
    conn.on(ControlEvent.DISCONNECTED, () => {
      if (tiktokConnection !== conn) return;
      liveStatus.connected = false;
      liveStatus.connecting = false;
      broadcast({ type: 'status', status: liveStatus });
      addLog('warn', `⚠️ Đã ngắt kết nối khỏi @${cleanUser}`);
    });
    conn.on(ControlEvent.ERROR, (err) => addLog('error', `Lỗi TikTok: ${err?.info || err?.message || String(err)}`));
    conn.on(WebcastEvent.ROOM_USER, (data) => {
      liveStatus.viewerCount = Number(data.total ?? data.viewerCount ?? data.totalUser ?? 0);
      broadcast({ type: 'status', status: liveStatus });
    });
    conn.on(WebcastEvent.STREAM_END, () => {
      if (liveStatus.connecting) return;
      addLog('warn', `Phiên Live @${cleanUser} đã kết thúc.`);
      disconnectTikTok();
    });

    conn.on(WebcastEvent.CHAT, (data) => {
      if (!settings.allowComment) return;
      const msgKey = data.common?.msgId ? `chat_${data.common.msgId}` : '';
      if (markSeen(msgKey)) return;
      const comment = String(data.content ?? data.comment ?? '').trim();
      if (!comment) return;
      const user = extractUserInfo(data);
      const amt = Math.max(1, Number(settings.commentPopCount) || 1);
      addLog('chat', `💬 ${user.nickname}: ${comment} → Phụ nặn ${amt} mụn`);
      dispatchSpaAction({ ...user, triggerType: 'comment', action: 'pop_pimple', amount: amt, icon: '🫧', label: `"${comment.slice(0, 26)}"` });
    });

    conn.on(WebcastEvent.GIFT, (data) => {
      if (!settings.allowGift) return;
      const gift = extractGiftInfo(data);
      if (gift.giftType === 1 && !gift.repeatEnd) return;
      const msgKey = data.common?.msgId ? `gift_${data.common.msgId}` : '';
      if (markSeen(msgKey)) return;
      if (gift.totalCoins < (Number(settings.minGiftCoins) || 1)) return;

      const user = extractUserInfo(data);
      const rule = matchGiftRule(gift.totalCoins, gift.giftName);
      const action = rule.action || 'troll_noodle';
      let amount = Math.max(1, Number(rule.amount) || 5);
      // Nếu combo nhiều Hoa Hồng (1 xu x N) → nhân thêm số mụn troll tương ứng!
      if (gift.repeatCount > 1 && gift.diamondPerUnit <= 4 && rule.id === 'rose') {
        amount = Math.min(200, amount * gift.repeatCount);
      }

      const isTroll = (ACTION_META[action]?.team || 'troll') === 'troll';
      addLog(
        isTroll ? (amount >= 35 ? 'vip' : 'warn') : 'gift',
        `${rule.giftIcon || '🎁'} ${user.nickname} tặng ${gift.repeatCount}x ${gift.giftName} (${gift.totalCoins} xu) → ${rule.foodIcon || ''} ${rule.label} (${isTroll ? '+' : '-'}${amount} mụn)`
      );
      dispatchSpaAction({
        ...user,
        ruleId: rule.id || '',
        triggerType: 'gift',
        action,
        amount,
        giftName: gift.giftName,
        giftIcon: rule.giftIcon || '🎁',
        foodIcon: rule.foodIcon || '🌶️',
        giftCoins: gift.totalCoins,
        repeatCount: gift.repeatCount,
        icon: rule.foodIcon || rule.giftIcon || '🌶️',
        label: rule.label || gift.giftName
      });
    });

    conn.on(WebcastEvent.FOLLOW, (data) => {
      if (!settings.allowFollow) return;
      const user = extractUserInfo(data);
      const amt = Math.max(1, Number(settings.followPopCount) || 2);
      addLog('info', `➕ ${user.nickname} Follow → Phụ nặn ${amt} mụn!`);
      dispatchSpaAction({ ...user, triggerType: 'follow', action: 'pop_pimple', amount: amt, icon: '❤️', label: 'Follow phụ Spa' });
    });

    conn.on(WebcastEvent.LIKE, (data) => {
      if (!settings.allowLike) return;
      const user = extractUserInfo(data);
      handleLikeBurst(Math.max(1, Number(data.likeCount) || 1), user);
    });

    conn.on(WebcastEvent.MEMBER, (data) => {
      if (!settings.voiceEnabled) return;
      const user = extractUserInfo(data);
      const rawGuest = String(user.nickname || 'anh chị').trim().slice(0, 40) || 'anh chị';
      if (isRestrictedName(rawGuest)) return;
      if (isVoiceBusyNow()) return;
      const now = Date.now();
      if (now - lastWelcomeAt < 20000) return;
      lastWelcomeAt = now;
      lastVoiceBroadcastAt = now;
      clientVoiceBusy = true;
      clientVoiceBusySince = now;
      addLog('info', `👋 ${rawGuest} vừa ghé tiệm Spa`);
      broadcast({ type: 'voice_announce', priority: 'normal', text: `Chào ${rawGuest} ghé tiệm Spa nặn mụn! Sắp nặn sạch cho khách tan ca rồi, xem em có về kịp không nhé!` });
    });

    const state = directRoomId ? await conn.connect(directRoomId) : await conn.connect();
    liveStatus.connected = true;
    liveStatus.connecting = false;
    liveStatus.roomId = state?.roomId || conn.roomId || directRoomId || '';
    broadcast({ type: 'status', status: liveStatus });
  } catch (err) {
    liveStatus.connected = false;
    liveStatus.connecting = false;
    const rawMsg = err?.message || String(err);
    let friendlyMsg = rawMsg;
    if (/DEVICE_BLOCKED/i.test(rawMsg)) friendlyMsg = 'TikTok tạm giới hạn kết nối nhanh (DEVICE_BLOCKED). Đợi 1–2 phút thử lại nhé!';
    else if (/offline|not live|UserOffline|user_not_found|19881007|Failed to retrieve Room ID/i.test(rawMsg)) friendlyMsg = `Kênh @${cleanUser} hiện CHƯA BẬT LIVESTREAM. Hãy Phát LIVE trước rồi bấm Kết nối!`;
    liveStatus.error = friendlyMsg;
    broadcast({ type: 'status', status: liveStatus });
    addLog('error', `Kết nối thất bại: ${friendlyMsg}`);
  }
}

// === WEBSOCKET ===
wss.on('connection', (socket) => {
  socket.send(JSON.stringify({
    type: 'init',
    status: liveStatus,
    settings,
    gameState,
    recentEvents,
    topSpaHeroes: getTopSpaHeroes(),
    topTrolls: getTopTrolls(),
    likeProgress: {
      likeAccumulator,
      likesPerTrigger: Math.max(1, Number(settings.likesPerTrigger) || 25),
      likePopCount: Math.max(1, Number(settings.likePopCount) || 2)
    },
    logs
  }));

  socket.on('message', async (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      switch (msg.type) {
        case 'connect_tiktok':
          await connectTikTok(msg.username, msg.apiKey);
          break;
        case 'disconnect_tiktok':
          await disconnectTikTok();
          addLog('info', 'Đã ngắt kết nối TikTok Live.');
          break;
        case 'update_settings': {
          const incoming = msg.settings || {};
          settings = { ...settings, ...incoming };
          if (Array.isArray(incoming.giftRules)) settings.giftRules = incoming.giftRules;
          if (incoming.currentClient && CLIENTS[incoming.currentClient]) gameState.clientId = incoming.currentClient;
          liveStatus.apiKeySet = Boolean(settings.apiKey);
          saveSettings();
          broadcast({ type: 'settings', settings });
          broadcast({ type: 'game_state', gameState });
          broadcastLikeProgress(false);
          break;
        }
        case 'switch_client':
          if (msg.clientId && CLIENTS[msg.clientId]) {
            settings.currentClient = msg.clientId;
            gameState.clientId = msg.clientId;
            saveSettings();
            addLog('info', `${CLIENTS[msg.clientId].icon} Mời khách mới vào Spa: ${CLIENTS[msg.clientId].name}`);
            broadcast({ type: 'settings', settings });
            broadcast({ type: 'switch_client', clientId: msg.clientId });
          }
          break;
        case 'voice_status':
          clientVoiceBusy = Boolean(msg.busy);
          if (clientVoiceBusy) clientVoiceBusySince = Date.now();
          else lastVoiceBroadcastAt = Date.now();
          break;
        case 'game_state_sync':
          if (msg.state) {
            if (msg.state.clientId && CLIENTS[msg.state.clientId] && settings.currentClient !== msg.state.clientId) {
              settings.currentClient = msg.state.clientId;
              saveSettings();
            }
            gameState = {
              ...gameState,
              clientId: msg.state.clientId || gameState.clientId,
              clientNumber: Number(msg.state.clientNumber ?? gameState.clientNumber),
              pimplesLeft: Number(msg.state.pimplesLeft ?? gameState.pimplesLeft),
              bossLeft: Number(msg.state.bossLeft ?? gameState.bossLeft),
              cleanPercent: Number(msg.state.cleanPercent ?? gameState.cleanPercent),
              totalPopped: Number(msg.state.totalPopped ?? gameState.totalPopped),
              totalTrolled: Number(msg.state.totalTrolled ?? gameState.totalTrolled),
              phase: msg.state.phase || gameState.phase
            };
            broadcast({ type: 'game_state', gameState });
          }
          break;
        case 'client_glowup': {
          const key = `glow_${msg.clientNumber || gameState.clientNumber}`;
          if (lastGlowKey === key) break;
          lastGlowKey = key;
          gameState.glowUpCount += 1;
          const hero = sanitizeDisplayName(msg.hero || 'Nhân Viên Spa', 'Nhân Viên Spa');
          gameState.lastHero = hero;
          addLog('vip', `✨ HOÀN THÀNH CA #${gameState.glowUpCount}! Sạch da 100%!`);
          broadcast({ type: 'game_state', gameState });
          if (settings.voiceEnabled) {
            lastVoiceBroadcastAt = Date.now();
            clientVoiceBusy = true;
            clientVoiceBusySince = Date.now();
            broadcast({
              type: 'voice_announce',
              priority: 'high',
              text: `Yeah! Cuối cùng nhân viên spa cũng nặn sạch 100 phần trăm mụn cho khách lột xác rồi! Mời vị khách tiếp theo vào ghế nhé!`
            });
          }
          break;
        }
        case 'force_glowup':
          addLog('vip', '✨ Streamer kích hoạt LỘT XÁC ngay!');
          broadcast({ type: 'force_glowup' });
          break;
        case 'force_reset':
          addLog('info', '🔄 Streamer đổi khách mới!');
          broadcast({ type: 'force_reset' });
          break;
        case 'clear_donors':
          spaHeroes.clear();
          trollKings.clear();
          recentEvents = [];
          broadcast({ type: 'feed_update', recentEvents: [], topSpaHeroes: [], topTrolls: [] });
          addLog('info', '🗑️ Đã xóa bảng xếp hạng Thánh Troll & Bác Sĩ.');
          break;
        case 'simulate_event': {
          const mode = msg.mode || 'comment';
          const n = simSeq++;
          const names = ['Minh Anh', 'Tuấn Kiệt', 'Bảo Trâm', 'Hoàng Long', 'Ngọc Hân', 'Gia Huy', 'Khánh Linh', 'Thảo Nhi'];
          const pick = names[n % names.length];
          const findRule = (id) => (settings.giftRules || DEFAULT_GIFT_RULES).find((r) => r.id === id);

          const fireRule = (ruleId, fallback) => {
            const r = findRule(ruleId) || fallback;
            dispatchSpaAction({
              uniqueId: `sim_${r.id}_${n}`,
              nickname: r.amount >= 80 ? `Đại Gia ${pick}` : `Thánh Troll ${pick}`,
              ruleId: r.id,
              triggerType: 'sim_gift',
              action: r.action,
              amount: Number(r.amount) || 5,
              giftName: r.giftName || r.label,
              giftIcon: r.giftIcon || '🎁',
              foodIcon: r.foodIcon || '🌶️',
              giftCoins: Number(r.minCoins) || 1,
              icon: r.foodIcon || '🌶️',
              label: r.label
            });
          };

          if (mode === 'comment') {
            dispatchSpaAction({ uniqueId: `sim_c_${n}`, nickname: pick, triggerType: 'comment', action: 'pop_pimple', amount: Number(settings.commentPopCount) || 1, icon: '🫧', label: '"Phụ chị nặn nhanh nè!"' });
          } else if (mode === 'like_tap') {
            handleLikeBurst(Math.max(1, Number(msg.count) || 15), { uniqueId: `sim_l_${n}`, nickname: pick });
          } else if (mode === 'rose') {
            fireRule('rose', DEFAULT_GIFT_RULES[0]);
          } else if (mode === 'finger_heart') {
            fireRule('finger_heart', DEFAULT_GIFT_RULES[1]);
          } else if (mode === 'donut') {
            fireRule('donut', DEFAULT_GIFT_RULES[2]);
          } else if (mode === 'hat') {
            fireRule('hat', DEFAULT_GIFT_RULES[3]);
          } else if (mode === 'vip_troll') {
            fireRule('vip_troll', DEFAULT_GIFT_RULES[4]);
          } else if (mode === 'nose_strip') {
            dispatchSpaAction({ uniqueId: `sim_st_${n}`, nickname: `Bác Sĩ ${pick}`, triggerType: 'sim_gift', action: 'nose_strip', amount: 6, giftName: 'Lột Mụn', giftCoins: 10, icon: '🧴', label: 'Lột Mụn Đầu Đen (-6)' });
          } else if (mode === 'laser_vac') {
            dispatchSpaAction({ uniqueId: `sim_lv_${n}`, nickname: `Bác Sĩ ${pick}`, triggerType: 'sim_gift', action: 'laser_vac', amount: 10, giftName: 'Máy Hút Laser', giftCoins: 30, icon: '🔫', label: 'Máy Hút Laser (-10)' });
          } else if (mode === 'test_voice') {
            broadcast({ type: 'voice_announce', priority: 'high', text: 'Ối giời ơi nhân viên spa sắp nặn xong để tan ca rồi, làm ơn đừng ai cho khách ăn mì cay với trà sữa mọc thêm mụn nữa nha!' });
          }
          break;
        }
      }
    } catch (err) {
      console.error('WS error:', err);
    }
  });
});

server.listen(PORT, () => {
  console.log('===============================================================');
  console.log('   GAME ASMR SPA NAN MUN - TROLL NHAN VIEN SPA (TIKTOK LIVE)');
  console.log('===============================================================');
  console.log(`-> Man hinh Game (9:16 OBS/LIVE Studio): http://localhost:${PORT}`);
  console.log(`-> Bang Dieu Khien Streamer:             http://localhost:${PORT}/control.html`);
  console.log('===============================================================');
  addLog('success', `Server Spa Troll đã chạy tại cổng ${PORT}. API Key: ${settings.apiKey ? 'ĐÃ NẠP' : 'CHƯA CÓ'}`);
});

process.on('unhandledRejection', (reason) => addLog('warn', `Cảnh báo mạng: ${reason?.message || String(reason)}`));
process.on('uncaughtException', (err) => addLog('error', `Lỗi hệ thống: ${err?.message || String(err)}`));

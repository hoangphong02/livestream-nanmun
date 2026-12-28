import { GameAudio } from './audio.js';

// ============================================================================
//  HYPER-REALISTIC MACRO ASMR SPA PIMPLE POPPING ENGINE (TIKTOK LIVE 9:16)
//  Photorealistic Spa Portraits + Real-Time Skin-Sampled Blemishes +
//  Macro Zoom + Stainless Extractor / Tweezers + Coiling Extrusion + Cotton Swab
// ============================================================================

const stageEl = document.getElementById('stage');
const canvas = document.getElementById('spa-canvas');
const ctx = canvas.getContext('2d', { alpha: false });

const hudClientIcon = document.getElementById('hud-client-icon');
const hudClientName = document.getElementById('hud-client-name');
const hudGlowCount = document.getElementById('hud-glow-count');
const hudPimplesLeft = document.getElementById('hud-pimples-left');
const hudCleanPct = document.getElementById('hud-clean-pct');
const hudCleanFill = document.getElementById('hud-clean-fill');
const hudStatusLine = document.getElementById('hud-status-line');
const actionFeedEl = document.getElementById('action-feed');
const giftAlert = document.getElementById('gift-alert');
const giftAlertIcon = document.getElementById('gift-alert-icon');
const giftAlertTitle = document.getElementById('gift-alert-title');
const giftAlertSub = document.getElementById('gift-alert-sub');
const glowBanner = document.getElementById('glow-banner');
const glowHeroEl = document.getElementById('glow-hero');
const giftLegendDock = document.getElementById('gift-legend-dock');
const giftLegendGrid = document.getElementById('gift-legend-grid');
const recentPill = document.getElementById('recent-pill');
const popupsLayer = document.getElementById('popups-layer');
const screenFlash = document.getElementById('screen-flash');

const audio = new GameAudio();
audio.onVoiceStatus = (busy) => sendWS({ type: 'voice_status', busy });

// Internal logical canvas dimensions (crisp 9:16 portrait!)
const W = 720;
const H = 1280;
canvas.width = W;
canvas.height = H;

// Offscreen canvas for exact skin pixel sampling!
const sampleCanvas = document.createElement('canvas');
sampleCanvas.width = W;
sampleCanvas.height = H;
const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
let skinPixels = null;

// === 4 KHACH HANG SPA XEN KE NAM - NU - NAM - NU (DOI MAT RO RET QUA MOI CA!) ===
const CLIENT_ORDER = ['spicy_boy', 'boba_girl', 'gamer_night', 'ceo_fried'];
const CLIENTS = {
  spicy_boy: {
    name: 'Khách Mì Cay', icon: '🌶️',
    imgSrc: '/assets/client_spicy_boy.jpg',
    mirror: false, filter: 'none', tintHeadband: null, underEyeShadow: false,
    blackheads: 14, whiteheads: 10, bosses: 2,
    noseY: 0.535, foreheadY: 0.335, chinY: 0.728, mouthY: 0.655
  },
  boba_girl: {
    name: 'Khách Trà Sữa', icon: '🧋',
    imgSrc: '/assets/client_boba_girl.jpg',
    mirror: false, filter: 'none', tintHeadband: null, underEyeShadow: false,
    blackheads: 15, whiteheads: 10, bosses: 2,
    noseY: 0.528, foreheadY: 0.325, chinY: 0.718, mouthY: 0.648
  },
  gamer_night: {
    name: 'Thức Khuya 3H', icon: '🌙',
    imgSrc: '/assets/client_gamer_night.jpg',
    mirror: true, filter: 'contrast(1.04) saturate(0.92) brightness(0.97)', tintHeadband: null, underEyeShadow: true,
    blackheads: 16, whiteheads: 12, bosses: 2,
    noseY: 0.535, foreheadY: 0.335, chinY: 0.728, mouthY: 0.655
  },
  ceo_fried: {
    name: 'Chủ Tịch Đồ Chiên', icon: '🍟',
    imgSrc: '/assets/client_boba_girl.jpg',
    mirror: true, filter: 'brightness(1.04) saturate(1.08) contrast(1.03)', tintHeadband: 'rgba(56, 189, 248, 0.45)', underEyeShadow: false,
    blackheads: 16, whiteheads: 13, bosses: 3,
    noseY: 0.528, foreheadY: 0.325, chinY: 0.718, mouthY: 0.648
  }
};

const loadedImages = new Map();
const avatarCache = new Map();

function loadPortrait(src) {
  return new Promise((resolve) => {
    if (loadedImages.has(src)) return resolve(loadedImages.get(src));
    const img = new Image();
    img.onload = () => {
      loadedImages.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function getAvatarImage(url) {
  if (!url) return null;
  if (avatarCache.has(url)) {
    const img = avatarCache.get(url);
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = `/api/avatar-proxy?url=${encodeURIComponent(url)}`;
  avatarCache.set(url, img);
  return null;
}

let settings = {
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
  giftRules: [
    { id: 'rose', giftName: 'Hoa Hồng', giftIcon: '🌹', foodIcon: '🌶️', label: 'Tô Mì Cay', minCoins: 1, maxCoins: 4, action: 'troll_noodle', amount: 5 },
    { id: 'finger_heart', giftName: 'Trái Tim Tay', giftIcon: '🫰', foodIcon: '🧋', label: 'Trà Sữa', minCoins: 5, maxCoins: 29, action: 'troll_boba', amount: 15 },
    { id: 'donut', giftName: 'Bánh Donut', giftIcon: '🍩', foodIcon: '🍟', label: 'Gà Rán Cay', minCoins: 30, maxCoins: 99, action: 'troll_fried', amount: 35 },
    { id: 'hat', giftName: 'Tay Tim / Mũ', giftIcon: '🎩', foodIcon: '🌙', label: 'Thức Khuya 3H', minCoins: 100, maxCoins: 299, action: 'troll_night', amount: 80 },
    { id: 'vip_troll', giftName: 'Quà VIP 300+', giftIcon: '👑', foodIcon: '💀', label: 'Đại Tiệc Mụn', minCoins: 300, maxCoins: 999999, action: 'troll_feast', amount: 150 }
  ]
};

// === TRANG THAI GAME & CAMERA MACRO ZOOM ===
let currentClientId = 'spicy_boy';
let currentPortraitImg = null;
let clientNumber = 1;
let glowUpCount = 0;
let totalPopped = 0;
let totalTrolled = 0;
let initialPimpleTotal = 24;
let backlogPimples = 0; // Overflow pimples from big troll gifts (+35, +80, +150)!
let backlogBosses = 0;
const MAX_VISIBLE_PIMPLES = 52;
let phase = 'TREATMENT'; // 'TREATMENT' | 'GLOWUP'
let glowTimer = 0;
let autoPopTimer = 1.6;
let lastHeroName = 'Bác Sĩ Spa';
let lastSyncTime = 0;
let giftAlertTimer = null;

// Smooth cinematic macro camera (zooms smoothly right onto the pimple being popped!)
const cam = {
  zoom: 1.0,
  targetZoom: 1.0,
  cx: W * 0.5,
  cy: H * 0.5,
  targetCx: W * 0.5,
  targetCy: H * 0.5,
  shake: 0
};

let spicyFlush = 0;
let goldMaskProgress = 0;
let glowSparkleTimer = 0;
let shiftFadeAmt = 0; // Smooth white spa flash transition when changing customers!

// === NHAN VIEN SPA CHIBI (GOC TRAI) & MAN TAT THANH TROLL ===
const staffState = {
  x: 74,
  y: 298,
  angryTimer: 0,
  angryLine: 'Đừng có phá nữa!! 💢',
  slapQueue: [],
  activeSlap: null // { ev, stage, t, vx, vy, x, y, rot, slapped }
};

const ANGRY_LINES = [
  'Bực ghê!! Phá hoài!! 💢',
  'Cho chừa tội troll nè!! 😤',
  'Bốp!! Hết muốn tan ca!! 💢',
  'Đừng cho ăn mì cay nữa!! 😠',
  'Mỏi tay lắm rồi nha!! 💢'
];

const pimples = [];       // active + recently healed fading pores
const actionQueue = [];   // pending TikTok actions
const sparkles = [];      // soft spa clean sparkles / steam / troll props
let activeAnim = null;    // currently playing extraction / strip / laser / troll animation

// === EXACT SKIN RGB SAMPLING FROM PHOTO ===
function captureSkinPixels(img) {
  sampleCtx.clearRect(0, 0, W, H);
  if (!img) return;
  // Cover-fit image into 720x1280
  const imgAspect = img.width / img.height;
  const canAspect = W / H;
  let dw = W, dh = H, dx = 0, dy = 0;
  if (imgAspect > canAspect) {
    dw = H * imgAspect;
    dx = (W - dw) / 2;
  } else {
    dh = W / imgAspect;
    dy = (H - dh) / 2;
  }
  sampleCtx.drawImage(img, dx, dy, dw, dh);
  skinPixels = sampleCtx.getImageData(0, 0, W, H).data;
}

function sampleSkinRGB(x, y) {
  if (!skinPixels) return { r: 222, g: 175, b: 145 };
  const ix = Math.max(0, Math.min(W - 1, Math.round(x)));
  const iy = Math.max(0, Math.min(H - 1, Math.round(y)));
  const idx = (iy * W + ix) * 4;
  return { r: skinPixels[idx], g: skinPixels[idx + 1], b: skinPixels[idx + 2] };
}

function drawCoverPortrait(context, img, cfg) {
  if (!img) {
    context.fillStyle = '#e8c4a8';
    context.fillRect(0, 0, W, H);
    return;
  }
  const imgAspect = img.width / img.height;
  const canAspect = W / H;
  let dw = W, dh = H, dx = 0, dy = 0;
  if (imgAspect > canAspect) {
    dw = H * imgAspect;
    dx = (W - dw) / 2;
  } else {
    dh = W / imgAspect;
    dy = (H - dh) / 2;
  }
  context.save();
  if (cfg && cfg.filter && cfg.filter !== 'none') context.filter = cfg.filter;
  if (cfg && cfg.mirror) {
    context.translate(W, 0);
    context.scale(-1, 1);
  }
  context.drawImage(img, dx, dy, dw, dh);
  context.restore();

  // Distinct visual styling per shift (tired under-eye circles for 3AM Gamer / luxury sky-blue headband tint for Shift 4)
  if (cfg && cfg.underEyeShadow) {
    context.save();
    context.globalCompositeOperation = 'multiply';
    [0.34, 0.66].forEach((ex) => {
      const g = context.createRadialGradient(W * ex, H * 0.485, 6, W * ex, H * 0.485, 58);
      g.addColorStop(0, 'rgba(135, 118, 158, 0.42)');
      g.addColorStop(1, 'rgba(135, 118, 158, 0)');
      context.fillStyle = g;
      context.beginPath();
      context.ellipse(W * ex, H * 0.485, 58, 22, 0, 0, Math.PI * 2);
      context.fill();
    });
    context.restore();
  }
  if (cfg && cfg.tintHeadband) {
    context.save();
    context.globalCompositeOperation = 'hue';
    context.fillStyle = '#0284c7';
    context.beginPath();
    context.ellipse(W * 0.5, H * 0.34, W * 0.46, H * 0.24, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

// === VUNG ANATOMY CHUAN TUNG KHUON MAT (KHONG DE LEN MAT / MOI / TOC!) ===
function pickPimplePosition(type, cfg) {
  const zones = [];
  if (type === 'blackhead') {
    // Nose tip & wings (dense realistic blackheads!) + nose bridge + inner cheeks
    zones.push(
      () => ({ nx: 0.435 + Math.random() * 0.130, ny: cfg.noseY - 0.012 + Math.random() * 0.044 }), // nose tip & wings
      () => ({ nx: 0.435 + Math.random() * 0.130, ny: cfg.noseY - 0.012 + Math.random() * 0.044 }),
      () => ({ nx: 0.468 + Math.random() * 0.064, ny: cfg.noseY - 0.062 + Math.random() * 0.052 }), // nose bridge
      () => ({ nx: (Math.random() < 0.5 ? 0.34 : 0.59) + Math.random() * 0.065, ny: cfg.noseY - 0.01 + Math.random() * 0.055 }) // inner cheeks
    );
  } else if (type === 'boss') {
    // High-curiosity focal points: cheeks, forehead center, chin, or nose side
    zones.push(
      () => ({ nx: 0.255 + Math.random() * 0.105, ny: cfg.noseY + 0.01 + Math.random() * 0.065 }), // left cheek
      () => ({ nx: 0.640 + Math.random() * 0.105, ny: cfg.noseY + 0.01 + Math.random() * 0.065 }), // right cheek
      () => ({ nx: 0.40 + Math.random() * 0.20, ny: cfg.foreheadY - 0.015 + Math.random() * 0.032 }), // forehead
      () => ({ nx: 0.44 + Math.random() * 0.12, ny: cfg.chinY - 0.012 + Math.random() * 0.025 }) // chin
    );
  } else {
    // Whiteheads: cheeks, forehead, chin
    zones.push(
      () => ({ nx: 0.225 + Math.random() * 0.155, ny: cfg.noseY - 0.005 + Math.random() * 0.095 }), // left cheek
      () => ({ nx: 0.620 + Math.random() * 0.155, ny: cfg.noseY - 0.005 + Math.random() * 0.095 }), // right cheek
      () => ({ nx: 0.31 + Math.random() * 0.38, ny: cfg.foreheadY - 0.024 + Math.random() * 0.044 }), // forehead
      () => ({ nx: 0.40 + Math.random() * 0.20, ny: cfg.chinY - 0.016 + Math.random() * 0.036 }) // chin
    );
  }

  const minDist = type === 'boss' ? 46 : type === 'whitehead' ? 28 : 16;
  for (let tries = 0; tries < 36; tries++) {
    const gen = zones[Math.floor(Math.random() * zones.length)];
    const { nx, ny } = gen();
    const x = nx * W;
    const y = ny * H;
    // Keep safely clear of closed eyes (y ~ 0.45..0.48) and lips (y ~ 0.63..0.68)
    if (ny > 0.42 && ny < 0.495 && (nx < 0.445 || nx > 0.555)) continue;
    if (ny > 0.615 && ny < 0.695 && nx > 0.36 && nx < 0.64) continue;
    if (pimples.some((p) => p.state !== 'GONE' && Math.hypot(p.x - x, p.y - y) < minDist)) continue;
    return { x, y };
  }
  const fb = zones[0]();
  return { x: fb.nx * W, y: fb.ny * H };
}

function createPimple(type, animatedSpawn = false) {
  const cfg = CLIENTS[currentClientId] || CLIENTS.spicy_boy;
  const { x, y } = pickPimplePosition(type, cfg);
  const skin = sampleSkinRGB(x, y);

  const baseRadius =
    type === 'boss' ? 17 + Math.random() * 4 :
    type === 'whitehead' ? 8.5 + Math.random() * 3.5 :
    3.6 + Math.random() * 1.6;

  const p = {
    id: `pm_${Date.now()}_${Math.random()}`,
    type, // 'blackhead' | 'whitehead' | 'boss'
    x,
    y,
    skin,
    radius: baseRadius,
    angle: Math.random() * Math.PI * 2,
    state: 'ACTIVE', // 'ACTIVE' | 'EXTRACTING' | 'HEALING' | 'GONE'
    grow: animatedSpawn ? 0.02 : 1.0,
    squeeze: 0,      // 0..1 skin pinch & pressure
    extrude: 0,      // 0..1 continuous extrusion progress
    wipe: 0,         // 0..1 cotton swab wipe progress
    healAlpha: 1.0,  // fades residual empty pore smoothly to 0
    curlDir: Math.random() < 0.5 ? 1 : -1,
    coilSeed: Math.random() * 10,
    pulseOffset: Math.random() * Math.PI * 2
  };
  pimples.push(p);
  return p;
}

function getActivePimples() {
  return pimples.filter((p) => p.state === 'ACTIVE' || p.state === 'EXTRACTING');
}

// === RENDER HYPER-REALISTIC BLEMISHES & COILING EXTRUSION ===
function drawPimple(p, elapsed) {
  if (p.state === 'GONE') return;
  const { x, y, skin, type } = p;
  const g = p.grow;
  const r = p.radius * g;

  ctx.save();
  ctx.translate(x, y);

  if (p.state === 'HEALING') {
    // Subtle tiny empty pore tightening & calming back into flawless real skin!
    const a = p.healAlpha;
    if (type !== 'blackhead') {
      const calm = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.4);
      calm.addColorStop(0, `rgba(215, 115, 105, ${0.26 * a})`);
      calm.addColorStop(1, 'rgba(215, 115, 105, 0)');
      ctx.fillStyle = calm;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Tiny clean recessed pore closing up
    ctx.fillStyle = `rgba(${Math.max(0, skin.r - 55)}, ${Math.max(0, skin.g - 48)}, ${Math.max(0, skin.b - 42)}, ${0.45 * a})`;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.2, r * 0.22 * a), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const sq = p.squeeze;
  const ext = p.extrude;
  const deflate = 1 - ext * 0.65;

  if (type === 'blackhead') {
    // 1. Subtle skin indentation shadow when tweezers pinch!
    if (sq > 0.05) {
      const indent = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 3.8);
      indent.addColorStop(0, `rgba(${Math.max(0, skin.r - 45)}, ${Math.max(0, skin.g - 42)}, ${Math.max(0, skin.b - 38)}, ${0.42 * sq})`);
      indent.addColorStop(0.55, `rgba(255, 240, 228, ${0.18 * sq})`);
      indent.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = indent;
      ctx.beginPath();
      ctx.arc(0, 0, r * 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Soft dilated pore crater seamlessly blended with real skin color
    const poreOuter = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.75);
    poreOuter.addColorStop(0, `rgba(${Math.max(0, skin.r - 78)}, ${Math.max(0, skin.g - 70)}, ${Math.max(0, skin.b - 60)}, 0.72)`);
    poreOuter.addColorStop(0.65, `rgba(${Math.max(0, skin.r - 35)}, ${Math.max(0, skin.g - 32)}, ${Math.max(0, skin.b - 28)}, 0.28)`);
    poreOuter.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = poreOuter;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.75, 0, Math.PI * 2);
    ctx.fill();

    // 3. Realistic Blackhead Plug — slides cleanly UP out of the pore during extraction!
    if (ext < 0.98) {
      const pullDist = ext * 26;
      const plugLen = 4 + ext * 19;
      ctx.save();
      ctx.translate(0, -pullDist * 0.35);

      // Translucent amber-ivory sebum root tail emerging from pore!
      if (ext > 0.04) {
        const tailGrad = ctx.createLinearGradient(0, 0, 0, -plugLen);
        tailGrad.addColorStop(0, 'rgba(246, 226, 178, 0.92)');
        tailGrad.addColorStop(0.68, 'rgba(225, 192, 134, 0.96)');
        tailGrad.addColorStop(1, 'rgba(72, 52, 38, 0.98)');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = r * 1.15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 1);
        ctx.quadraticCurveTo(p.curlDir * ext * 5, -plugLen * 0.5, p.curlDir * ext * 2, -plugLen);
        ctx.stroke();

        // Glossy wet sheen along the emerging filament
        ctx.strokeStyle = 'rgba(255, 252, 238, 0.52)';
        ctx.lineWidth = Math.max(1, r * 0.32);
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, 0);
        ctx.quadraticCurveTo(p.curlDir * ext * 4 - r * 0.2, -plugLen * 0.5, p.curlDir * ext * 2 - r * 0.15, -plugLen * 0.85);
        ctx.stroke();
      }

      // Oxidized dark keratin tip sitting flush in pore (or lifted at tip!)
      const tipX = p.curlDir * ext * 2;
      const tipY = -plugLen * (ext > 0.04 ? 1 : 0);
      const capGrad = ctx.createRadialGradient(tipX - r * 0.25, tipY - r * 0.25, 0.4, tipX, tipY, r * 0.92);
      capGrad.addColorStop(0, '#6b5344');
      capGrad.addColorStop(0.55, '#3b2b22');
      capGrad.addColorStop(1, '#1f1612');
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.arc(tipX, tipY, r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // === REALISTIC WHITEHEAD OR BOSS PIMPLE (SOFT SUBSURFACE ERYTHEMA + TAUT GLOSSY DOME) ===
    const isBoss = type === 'boss';
    const pulse = isBoss && ext === 0 ? (1 + Math.sin(elapsed * 5.2 + p.pulseOffset) * 0.045) : 1;
    const swell = (1 + sq * 0.18) * deflate * pulse;
    const curR = r * swell;

    // 1. Wide organic dermal redness blended naturally with real skin tone (NO harsh plastic circle!)
    const inflameR = curR * (isBoss ? 2.55 : 2.35);
    const ery = ctx.createRadialGradient(0, 0, curR * 0.2, 0, 0, inflameR);
    ery.addColorStop(0, `rgba(195, 58, 52, ${isBoss ? 0.62 : 0.48})`);
    ery.addColorStop(0.42, `rgba(205, 78, 68, ${isBoss ? 0.36 : 0.25})`);
    ery.addColorStop(0.75, 'rgba(210, 105, 92, 0.09)');
    ery.addColorStop(1, 'rgba(210, 105, 92, 0)');
    ctx.fillStyle = ery;
    ctx.beginPath();
    ctx.arc(0, 0, inflameR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Pressure blanching ring when stainless extractor presses down!
    if (sq > 0.05) {
      ctx.strokeStyle = `rgba(255, 240, 230, ${0.42 * sq})`;
      ctx.lineWidth = isBoss ? 4.5 : 3;
      ctx.beginPath();
      ctx.arc(0, 0, curR * 1.25, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. Soft 3D raised skin mound shaded from real local skin RGB + studio top-left light
    const mound = ctx.createRadialGradient(-curR * 0.28, -curR * 0.32, curR * 0.08, 0, 0, curR * 1.15);
    mound.addColorStop(0, `rgba(${Math.min(255, skin.r + 18)}, ${Math.max(0, skin.g - 24)}, ${Math.max(0, skin.b - 28)}, 0.85)`);
    mound.addColorStop(0.55, `rgba(${Math.max(0, skin.r - 12)}, ${Math.max(0, skin.g - 58)}, ${Math.max(0, skin.b - 60)}, 0.72)`);
    mound.addColorStop(0.88, `rgba(${Math.max(0, skin.r - 36)}, ${Math.max(0, skin.g - 68)}, ${Math.max(0, skin.b - 68)}, 0.25)`);
    mound.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mound;
    ctx.beginPath();
    ctx.arc(0, 0, curR * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // 4. Translucent creamy-ivory taut pustule head (shrinks cleanly as contents extrude!)
    const headAlpha = Math.max(0, 1 - ext * 1.35);
    if (headAlpha > 0.02) {
      const headR = curR * (isBoss ? 0.50 : 0.44) * (1 + sq * 0.22);
      const hGrad = ctx.createRadialGradient(-headR * 0.25, -headR * 0.28, headR * 0.1, 0, 0, headR);
      hGrad.addColorStop(0, `rgba(255, 253, 240, ${0.96 * headAlpha})`);
      hGrad.addColorStop(0.65, `rgba(245, 232, 188, ${0.90 * headAlpha})`);
      hGrad.addColorStop(1, `rgba(225, 165, 130, 0)`);
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(0, 0, headR, 0, Math.PI * 2);
      ctx.fill();

      // Studio ring-light glossy specular highlight on skin tension!
      ctx.fillStyle = `rgba(255, 255, 255, ${0.65 * headAlpha})`;
      ctx.beginPath();
      ctx.ellipse(-headR * 0.3, -headR * 0.32, headR * 0.28, headR * 0.16, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. CONTINUOUS COILING EXTRUSION RIBBON (THE ULTRA-REALISTIC ASMR POP!)
    if (ext > 0.02 && p.wipe < 0.95) {
      const remain = 1 - p.wipe;
      const maxSegs = isBoss ? 34 : 20;
      const segs = Math.max(2, Math.floor(ext * maxSegs));
      const baseThick = (isBoss ? 6.2 : 3.8) * remain;
      const pts = [];

      // Organic curling spiral path emerging straight from pore center (0,0)
      for (let i = 0; i <= segs; i++) {
        const u = i / maxSegs;
        const spiralAng = p.coilSeed + u * (isBoss ? 7.2 : 4.5) * p.curlDir;
        const spread = u * (isBoss ? 24 : 13);
        const liftY = -u * (isBoss ? 22 : 12);
        const px = Math.cos(spiralAng) * spread;
        const py = Math.sin(spiralAng) * spread * 0.65 + liftY;
        pts.push({ x: px, y: py, u });
      }

      // Soft cast shadow onto the skin underneath the extruded curl!
      ctx.save();
      ctx.translate(2.5, 3.5);
      ctx.strokeStyle = `rgba(85, 35, 25, ${0.32 * remain})`;
      ctx.lineWidth = baseThick * 1.15;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
      ctx.restore();

      // Main 3D creamy-ivory ribbon body
      ctx.strokeStyle = `rgba(246, 236, 198, ${0.98 * remain})`;
      ctx.lineWidth = baseThick;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();

      // Subtle shaded lower contour for round 3D volume
      ctx.strokeStyle = `rgba(218, 198, 146, ${0.55 * remain})`;
      ctx.lineWidth = baseThick * 0.45;
      ctx.beginPath();
      pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x + 1, pt.y + 1.4) : ctx.lineTo(pt.x + 1, pt.y + 1.4));
      ctx.stroke();

      // Glossy specular wet highlight along the crest of the ribbon!
      ctx.strokeStyle = `rgba(255, 255, 250, ${0.82 * remain})`;
      ctx.lineWidth = Math.max(1.1, baseThick * 0.28);
      ctx.beginPath();
      pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x - 1, pt.y - 1.2) : ctx.lineTo(pt.x - 1, pt.y - 1.2));
      ctx.stroke();
    }

    // Subtle pulsing curiosity halo on Boss Pimple only when idle
    if (isBoss && p.state === 'ACTIVE') {
      const ringA = 0.28 + Math.sin(elapsed * 5.5) * 0.18;
      ctx.strokeStyle = `rgba(253, 224, 71, ${ringA})`;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, curR * 1.65, elapsed * 0.8, elapsed * 0.8 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  ctx.restore();
}

// === RENDER REALISTIC DERMATOLOGY INSTRUMENTS (WITH CAST SHADOWS & VIEWER BADGE!) ===
function drawExtractorLoop(tx, ty, pressAmt, viewerName, avatarUrl) {
  ctx.save();
  ctx.translate(tx, ty);
  const loopR = 19 - pressAmt * 1.5;

  // Soft cast shadow on skin
  ctx.save();
  ctx.translate(7 - pressAmt * 4, 12 - pressAmt * 6);
  ctx.strokeStyle = 'rgba(40, 18, 12, 0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, loopR, 0, Math.PI * 2);
  ctx.moveTo(loopR * 0.72, loopR * 0.72);
  ctx.lineTo(220, 230);
  ctx.stroke();
  ctx.restore();

  // Stainless steel chrome handle going down-right
  const handleGrad = ctx.createLinearGradient(0, 0, 220, 220);
  handleGrad.addColorStop(0, '#f8fafc');
  handleGrad.addColorStop(0.3, '#94a3b8');
  handleGrad.addColorStop(0.55, '#ffffff');
  handleGrad.addColorStop(0.85, '#64748b');
  handleGrad.addColorStop(1, '#e2e8f0');

  ctx.strokeStyle = handleGrad;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(loopR * 0.72, loopR * 0.72);
  ctx.lineTo(250, 260);
  ctx.stroke();

  // Metallic specular center highlight on handle
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(loopR * 0.72 - 1, loopR * 0.72 - 2);
  ctx.lineTo(248, 258);
  ctx.stroke();

  // Chrome extractor loop ring
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.arc(0, 0, loopR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-0.8, -0.8, loopR, -Math.PI * 0.85, Math.PI * 0.15);
  ctx.stroke();

  ctx.restore();

  if (viewerName) drawFloatingToolBadge(tx + 55, ty + 78, viewerName, avatarUrl, '#2dd4bf');
}

function drawPrecisionTweezers(tx, ty, pinchAmt, viewerName, avatarUrl) {
  ctx.save();
  ctx.translate(tx, ty);
  const spread = 11 * (1 - pinchAmt * 0.78);

  // Soft shadow on skin
  ctx.save();
  ctx.translate(6, 10);
  ctx.strokeStyle = 'rgba(40, 18, 12, 0.25)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-spread, 0); ctx.quadraticCurveTo(55, 50, 220, 210);
  ctx.moveTo(spread, 0);  ctx.quadraticCurveTo(70, 35, 220, 210);
  ctx.stroke();
  ctx.restore();

  const steel = ctx.createLinearGradient(0, 0, 210, 210);
  steel.addColorStop(0, '#f1f5f9');
  steel.addColorStop(0.35, '#94a3b8');
  steel.addColorStop(0.6, '#ffffff');
  steel.addColorStop(1, '#475569');

  ctx.strokeStyle = steel;
  ctx.lineWidth = 4.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-spread, 0); ctx.quadraticCurveTo(45, 55, 225, 215);
  ctx.moveTo(spread, 0);  ctx.quadraticCurveTo(65, 38, 225, 215);
  ctx.stroke();

  // Sharp metallic highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-spread, -1); ctx.quadraticCurveTo(45, 54, 220, 210);
  ctx.stroke();

  ctx.restore();
  if (viewerName) drawFloatingToolBadge(tx + 58, ty + 74, viewerName, avatarUrl, '#38bdf8');
}

function drawCottonSwab(tx, ty) {
  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(-0.65);

  // Shadow
  ctx.fillStyle = 'rgba(40, 18, 12, 0.2)';
  ctx.beginPath();
  ctx.ellipse(5, 8, 15, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wooden/paper spa stick
  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, 210);
  ctx.stroke();

  // Fluffy soft cotton tip
  const cotGrad = ctx.createRadialGradient(-4, -5, 2, 0, 0, 20);
  cotGrad.addColorStop(0, '#ffffff');
  cotGrad.addColorStop(0.7, '#f1f5f9');
  cotGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = cotGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFloatingToolBadge(x, y, name, avatarUrl, accentColor) {
  // Draw compact clean viewer badge in world coordinates
  const bx = Math.max(95, Math.min(W - 95, x));
  const by = Math.max(120, Math.min(H - 120, y));
  const label = String(name || 'Spa').slice(0, 13);

  ctx.save();
  ctx.font = '800 18px "Segoe UI", sans-serif';
  const tw = ctx.measureText(label).width;
  const bw = Math.max(116, tw + 56);
  const bh = 38;

  ctx.fillStyle = 'rgba(10, 20, 28, 0.88)';
  ctx.beginPath();
  ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, 19);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  // Avatar circle
  const avX = bx - bw / 2 + 20;
  const avY = by;
  const img = getAvatarImage(avatarUrl);
  ctx.save();
  ctx.beginPath();
  ctx.arc(avX, avY, 14, 0, Math.PI * 2);
  ctx.clip();
  if (img) {
    ctx.drawImage(img, avX - 14, avY - 14, 28, 28);
  } else {
    ctx.fillStyle = accentColor;
    ctx.fillRect(avX - 14, avY - 14, 28, 28);
    ctx.fillStyle = '#081218';
    ctx.font = '900 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label.slice(0, 2).toUpperCase(), avX, avY + 1);
  }
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, avX + 20, by + 1);
  ctx.restore();
}

// === CHARCOAL NOSE STRIP PEEL-BACK RENDERER (SHOWS PULLED SEBUM FOREST!) ===
function drawNoseStripAnim(a) {
  const cfg = CLIENTS[currentClientId] || CLIENTS.spicy_boy;
  const cx = W * 0.5;
  const cy = H * (cfg.noseY + 0.005);
  const sw = 215;
  const sh = 74;
  const left = cx - sw / 2;

  ctx.save();
  if (a.t < 0.65) {
    // Applying strip smoothly onto nose
    const ap = Math.min(1, a.t / 0.45);
    ctx.globalAlpha = ap * 0.92;
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.roundRect(left, cy - sh / 2, sw, sh, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    // Peeling smoothly from LEFT to RIGHT with lifted curling flap & pulled plugs!
    const peel = Math.min(1, (a.t - 0.65) / 1.15);
    const foldX = left + sw * peel;

    // Remaining adhered charcoal strip on right
    if (peel < 0.96) {
      ctx.fillStyle = 'rgba(20, 20, 24, 0.92)';
      ctx.beginPath();
      ctx.roundRect(foldX, cy - sh / 2, sw * (1 - peel), sh, 20);
      ctx.fill();
    }

    // Lifted peeling back flap curling upward-right!
    const flapW = Math.min(sw * 0.85, sw * peel * 1.1);
    ctx.save();
    ctx.translate(foldX, cy - sh / 2);
    ctx.rotate(-0.22 - peel * 0.35);

    // Shadow under lifted flap
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.roundRect(4, 12, flapW, sh, 18);
    ctx.fill();

    // Underside of charcoal strip (matte dark grey)
    const underGrad = ctx.createLinearGradient(0, 0, flapW, 0);
    underGrad.addColorStop(0, '#27272a');
    underGrad.addColorStop(1, '#3f3f46');
    ctx.fillStyle = underGrad;
    ctx.beginPath();
    ctx.roundRect(0, 0, flapW, sh, 18);
    ctx.fill();

    // Tiny pulled-out sebum plugs standing upright on the peeled strip!! (Peak ASMR detail!)
    ctx.strokeStyle = '#f5e6be';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const px = 12 + (i * 17) % Math.max(20, flapW - 16);
      const py = 14 + ((i * 29) % (sh - 24));
      if (px < flapW - 6) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + 3, py - 9 - (i % 4) * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

// === GLASS VACUUM SUCTION WAND RENDERER ===
function drawLaserVacuumWand(tx, ty, viewerName, avatarUrl) {
  ctx.save();
  ctx.translate(tx, ty);

  // Glowing cyan sterilizing suction ring on skin!
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 36);
  glow.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
  glow.addColorStop(0.6, 'rgba(56, 189, 248, 0.25)');
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 36, 0, Math.PI * 2);
  ctx.fill();

  // Frosted glass vacuum cylinder nozzle
  ctx.rotate(-0.62);
  const glassGrad = ctx.createLinearGradient(-16, 0, 16, 0);
  glassGrad.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
  glassGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.32)');
  glassGrad.addColorStop(0.7, 'rgba(125, 211, 252, 0.58)');
  glassGrad.addColorStop(1, 'rgba(224, 242, 254, 0.85)');

  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-16, -6, 32, 240, 14);
  ctx.fill();
  ctx.stroke();

  // LED ring collar
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(-17, 62, 34, 14);
  ctx.restore();

  if (viewerName) drawFloatingToolBadge(tx + 65, ty + 78, viewerName, avatarUrl, '#a855f7');
}

// === PARTICLES: CLEAN SPARKLES, STEAM WISPS, GLOW-UP SHIMMER ===
function spawnCleanSparkles(x, y, count = 8, color = '#5eead4') {
  for (let i = 0; i < count; i++) {
    sparkles.push({
      type: 'spark',
      x: x + (Math.random() - 0.5) * 26,
      y: y + (Math.random() - 0.5) * 26,
      vx: (Math.random() - 0.5) * 55,
      vy: -25 - Math.random() * 55,
      size: 4 + Math.random() * 6,
      color,
      life: 0.75 + Math.random() * 0.4,
      maxLife: 1.15
    });
  }
}

function spawnSpicySteam() {
  for (let i = 0; i < 18; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    sparkles.push({
      type: 'steam',
      x: W * (0.5 + side * (0.31 + Math.random() * 0.06)),
      y: H * (0.48 + (Math.random() - 0.5) * 0.12),
      vx: side * (35 + Math.random() * 55),
      vy: -55 - Math.random() * 65,
      size: 16 + Math.random() * 20,
      color: '#ffffff',
      life: 1.0 + Math.random() * 0.5,
      maxLife: 1.5
    });
  }
}

function drawSparkles(dt) {
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const s = sparkles[i];
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const a = Math.max(0, s.life / s.maxLife);
    if (s.life <= 0) {
      sparkles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = a * (s.type === 'steam' ? 0.52 : 0.9);
    if (s.type === 'steam') {
      const g = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.size * (1.8 - a * 0.6));
      g.addColorStop(0, 'rgba(255,255,255,0.85)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (1.8 - a * 0.6), 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 4-point beauty clinic diamond sparkle
      ctx.translate(s.x, s.y);
      ctx.fillStyle = s.color;
      const sz = s.size * a;
      ctx.beginPath();
      ctx.moveTo(0, -sz); ctx.quadraticCurveTo(0, 0, sz, 0);
      ctx.quadraticCurveTo(0, 0, 0, sz); ctx.quadraticCurveTo(0, 0, -sz, 0);
      ctx.quadraticCurveTo(0, 0, 0, -sz);
      ctx.fill();
    }
    ctx.restore();
  }
}

// === UI HELPERS ===
function triggerScreenFlash(color) {
  if (!screenFlash) return;
  screenFlash.style.background = `radial-gradient(circle, transparent 22%, ${color} 100%)`;
  screenFlash.classList.add('show');
  setTimeout(() => screenFlash.classList.remove('show'), 220);
}

function showPopup(text, color = '#5eead4') {
  if (!popupsLayer) return;
  const el = document.createElement('div');
  el.className = 'float-popup';
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${24 + Math.random() * 52}%`;
  el.style.top = `${28 + Math.random() * 18}%`;
  popupsLayer.appendChild(el);
  setTimeout(() => el.remove(), 1650);
}

function pushActionFeed(text, team = 'spa') {
  if (!actionFeedEl) return;
  const item = document.createElement('div');
  item.className = `feed-item ${team}`;
  item.textContent = text;
  actionFeedEl.prepend(item);
  while (actionFeedEl.children.length > 3) actionFeedEl.lastChild.remove();
  setTimeout(() => {
    item.classList.add('fade');
    setTimeout(() => item.remove(), 400);
  }, 4000);
}

function showGiftAlert(icon, title, sub, isTroll = false, isVip = false) {
  if (!giftAlert) return;
  giftAlertIcon.textContent = icon;
  giftAlertTitle.textContent = title;
  giftAlertSub.textContent = sub;
  giftAlert.classList.toggle('troll', isTroll);
  giftAlert.classList.toggle('vip', isVip);
  giftAlert.classList.add('show');
  clearTimeout(giftAlertTimer);
  giftAlertTimer = setTimeout(() => giftAlert.classList.remove('show'), isVip ? 3500 : 2400);
}

// === RENDER BANG QUA TANG TIKTOK TREN MAN HINH (LIVE SYNC, ZERO OVERFLOW!) ===
function renderGiftLegend(rules) {
  if (!giftLegendDock || !giftLegendGrid) return;
  giftLegendDock.classList.toggle('hidden', settings.showGiftLegend === false);
  const list = Array.isArray(rules) && rules.length > 0 ? rules.slice(0, 5) : settings.giftRules;
  giftLegendGrid.innerHTML = list.map((r) => {
    const isSpa = ['pop_pimple', 'nose_strip', 'laser_vac', 'vip_glowup'].includes(r.action);
    const isVip = !isSpa && (Number(r.minCoins) >= 100 || Number(r.amount) >= 80);
    const tierCls = isSpa ? 'spa-tier' : isVip ? 'vip-tier' : '';
    const shortFood = String(r.label || r.giftName || '')
      .replace(/^Tô\s+/i, '')
      .replace(/Thức Khuya 3H/i, 'Thức 3H')
      .replace(/Gà Rán Cay/i, 'Gà Rán')
      .replace(/Đại Tiệc Mụn/i, 'Đại Tiệc')
      .slice(0, 10);
    const deltaText = r.action === 'vip_glowup'
      ? 'SẠCH'
      : `${isSpa ? '-' : '+'}${r.amount} MỤN`;
    return `
      <div class="gift-card ${tierCls}" data-rule-id="${r.id || ''}">
        <div class="gc-icons"><span>${r.giftIcon || '🎁'}</span><span class="gc-eq">=</span><span>${r.foodIcon || ''}</span></div>
        <div class="gc-food">${shortFood}</div>
        <div class="gc-delta">${deltaText}</div>
      </div>
    `;
  }).join('');
}

function flashGiftCard(ruleId) {
  if (!giftLegendGrid || !ruleId) return;
  const card = giftLegendGrid.querySelector(`[data-rule-id="${ruleId}"]`);
  if (!card) return;
  card.classList.remove('hit');
  void card.offsetWidth;
  card.classList.add('hit');
  setTimeout(() => card.classList.remove('hit'), 1100);
}

function getTotalRemainingPimples() {
  return getActivePimples().length + backlogPimples;
}

// === LOAD KHACH HANG SPA MOI ===
async function loadClient(clientId) {
  const id = CLIENTS[clientId] ? clientId : 'spicy_boy';
  currentClientId = id;
  const cfg = CLIENTS[id];

  currentPortraitImg = await loadPortrait(cfg.imgSrc);
  // Render transformed portrait into offscreen sampler so skin RGB matches mirror/filter!
  sampleCtx.clearRect(0, 0, W, H);
  drawCoverPortrait(sampleCtx, currentPortraitImg, cfg);
  skinPixels = sampleCtx.getImageData(0, 0, W, H).data;

  shiftFadeAmt = 1.0; // Smooth fresh spa towel flash transition when new customer arrives!
  pimples.length = 0;
  backlogPimples = 0;
  backlogBosses = 0;
  actionQueue.length = 0;
  activeAnim = null;
  spicyFlush = 0;
  goldMaskProgress = 0;
  cam.targetZoom = 1.0;
  cam.targetCx = W * 0.5;
  cam.targetCy = H * 0.5;

  for (let i = 0; i < cfg.bosses; i++) createPimple('boss', true);
  for (let i = 0; i < Math.min(10, cfg.whiteheads); i++) createPimple('whitehead', true);
  for (let i = 0; i < Math.min(12, cfg.blackheads); i++) createPimple('blackhead', true);

  initialPimpleTotal = pimples.length;
  phase = 'TREATMENT';

  if (glowBanner) glowBanner.classList.remove('show');
  if (hudClientIcon) hudClientIcon.textContent = cfg.icon;
  if (hudClientName) hudClientName.textContent = `Ca #${clientNumber} • ${cfg.name}`;
  showPopup(`💆 CA #${clientNumber}: ${cfg.name}!`, '#5eead4');
  updateHudMetrics();
  syncStateToServer(true);
}

function markPimpleHealed(p, heroName) {
  if (!p || p.state === 'HEALING' || p.state === 'GONE') return;
  p.state = 'HEALING';
  p.healAlpha = 1.0;
  totalPopped += 1;
  lastHeroName = heroName || lastHeroName;
  spawnCleanSparkles(p.x, p.y, p.type === 'boss' ? 18 : 7, p.type === 'boss' ? '#fde047' : '#5eead4');

  // If huge Troll gifts left pimples in backlog, organically sprout the next hidden pimple!
  if (backlogPimples > 0 && getActivePimples().length < MAX_VISIBLE_PIMPLES) {
    backlogPimples -= 1;
    let nextType = Math.random() < 0.48 ? 'whitehead' : 'blackhead';
    if (backlogBosses > 0) {
      backlogBosses -= 1;
      nextType = 'boss';
    }
    createPimple(nextType, true);
  }

  updateHudMetrics();

  if (getTotalRemainingPimples() === 0 && phase === 'TREATMENT') {
    triggerGlowUp(heroName);
  }
}

function triggerGlowUp(heroName) {
  if (phase === 'GLOWUP') return;
  phase = 'GLOWUP';
  glowUpCount += 1;
  glowTimer = Math.max(3.5, Number(settings.glowUpDurationSec) || 5.0);
  actionQueue.length = 0;
  activeAnim = null;
  backlogPimples = 0;
  backlogBosses = 0;
  cam.targetZoom = 1.04;
  cam.targetCx = W * 0.5;
  cam.targetCy = H * 0.49;

  pimples.forEach((p) => { p.state = 'GONE'; });
  spicyFlush = 0;
  audio.playGlowUpSparkle();
  triggerScreenFlash('rgba(94, 234, 212, 0.35)');
  for (let i = 0; i < 4; i++) {
    setTimeout(() => spawnCleanSparkles(W * (0.25 + Math.random() * 0.5), H * (0.3 + Math.random() * 0.4), 12, '#fde047'), i * 320);
  }

  if (glowBanner && glowHeroEl) {
    glowHeroEl.textContent = `✨ Sạch bóng 100%! Chuẩn bị mời vị khách tiếp theo...`;
    glowBanner.classList.add('show');
  }
  updateHudMetrics();
  sendWS({ type: 'client_glowup', clientNumber, hero: heroName || lastHeroName });
}

// === HANG DOI & ANIMATION TRICH XUAT THUC TE ===
function isTrollAction(act) {
  return String(act || '').startsWith('troll_');
}

function enqueueSpaAction(ev) {
  if (!ev) return;
  if (ev.ruleId) flashGiftCard(ev.ruleId);
  if (recentPill) {
    const sign = ev.team === 'troll' ? `+${ev.amount} MỤN!` : `-${ev.amount} mụn`;
    recentPill.textContent = `${ev.giftIcon || ev.icon || '🫧'} ${ev.nickname}: ${ev.label || ev.action} (${sign})`;
  }
  if (phase === 'GLOWUP') return;
  if (actionQueue.length >= 12) actionQueue.shift();
  // Prioritize troll gifts ahead of gentle auto-pops so viewers see immediate reaction!
  if (ev.team === 'troll') {
    const autoIdx = actionQueue.findIndex((q) => q.uniqueId === 'auto_spa');
    if (autoIdx !== -1) actionQueue.splice(autoIdx, 1);
    actionQueue.unshift(ev);
    // Queue comedic SLAP scene on the viewer who trolled!
    if (staffState.slapQueue.length < 8) {
      staffState.slapQueue.push(ev);
    }
  } else {
    actionQueue.push(ev);
  }

  if (ev.isGift) {
    const isTroll = ev.team === 'troll';
    const isVip = ev.isVip || ev.amount >= 35;
    showGiftAlert(
      ev.foodIcon || ev.icon || '🌶️',
      isTroll ? `😈 TROLL: ${ev.nickname}!` : `${ev.nickname} PHỤ SPA!`,
      isTroll
        ? `${ev.giftIcon || '🎁'} ${ev.label} → MỌC THÊM +${ev.amount} MỤN!`
        : `${ev.label || 'Chăm sóc da'} (-${ev.amount} mụn)`,
      isTroll,
      isVip
    );
  }
}

function startNextAnim() {
  if (activeAnim || actionQueue.length === 0 || phase !== 'TREATMENT') return;
  const ev = actionQueue.shift();
  const act = ev.action || 'pop_pimple';

  if (act === 'pop_pimple') {
    const alive = getActivePimples();
    if (alive.length === 0) return;
    const count = Math.min(alive.length, Math.max(1, ev.amount || 1));
    let targets = [];
    if (ev.specificPimple && ev.specificPimple.state === 'ACTIVE') {
      targets = [ev.specificPimple];
    } else {
      const pool = [...alive].sort((a, b) => (b.type === 'boss' ? 1 : 0) - (a.type === 'boss' ? 1 : 0));
      for (let i = 0; i < count; i++) {
        const pickIdx = Math.floor(Math.random() * Math.min(pool.length, 5));
        targets.push(pool.splice(pickIdx, 1)[0]);
      }
    }
    targets[0].state = 'EXTRACTING';
    activeAnim = {
      type: 'extract_seq',
      ev,
      targets,
      idx: 0,
      stage: 'APPROACH',
      t: 0,
      toolX: W * 0.85,
      toolY: H * 0.78,
      poppedSoundPlayed: false
    };
  } else if (act === 'nose_strip') {
    const cfg = CLIENTS[currentClientId] || CLIENTS.spicy_boy;
    cam.targetZoom = 1.55;
    cam.targetCx = W * 0.5;
    cam.targetCy = H * cfg.noseY;
    activeAnim = { type: 'nose_strip', ev, t: 0, peeled: false };
    pushActionFeed(`🧴 ${ev.nickname} dán Miếng Lột Mụn Đầu Đen!`, 'spa');
  } else if (act === 'laser_vac') {
    audio.playLaserVacuum();
    activeAnim = { type: 'laser_vac', ev, t: 0, wandX: W * 0.8, wandY: H * 0.75, popped: 0, maxPops: Math.max(6, ev.amount || 10), nextPopAt: 0.25 };
    pushActionFeed(`🔫 ${ev.nickname} bật MÁY HÚT CHÂN KHÔNG!`, 'vip');
  } else if (act === 'vip_glowup') {
    audio.playGiftChime(true);
    cam.targetZoom = 1.05;
    cam.targetCx = W * 0.5;
    cam.targetCy = H * 0.5;
    activeAnim = { type: 'vip_glowup', ev, t: 0 };
    pushActionFeed(`👑 ĐẠI GIA ${ev.nickname} đắp MẶT NẠ VÀNG 24K!`, 'vip');
  } else if (isTrollAction(act)) {
    cam.targetZoom = 1.08;
    cam.targetCx = W * 0.5;
    cam.targetCy = H * 0.54;
    activeAnim = { type: 'troll_wave', ev, t: 0, sprouted: false };
    pushActionFeed(
      `${ev.foodIcon || '🌶️'} ${ev.nickname}: ${ev.label} (+${ev.amount} MỤN!)`,
      ev.amount >= 35 ? 'vip' : 'troll'
    );
  }
}

function updateAndDrawActiveAnim(dt) {
  if (!activeAnim) {
    if (phase === 'TREATMENT') {
      cam.targetZoom = 1.0;
      cam.targetCx = W * 0.5;
      cam.targetCy = H * 0.5;
    }
    return;
  }

  const a = activeAnim;
  a.t += dt;

  if (a.type === 'extract_seq') {
    const p = a.targets[a.idx];
    if (!p || p.state === 'HEALING' || p.state === 'GONE') {
      a.idx += 1;
      a.stage = 'APPROACH';
      a.t = 0;
      a.poppedSoundPlayed = false;
      if (a.idx >= a.targets.length) {
        activeAnim = null;
      } else {
        a.targets[a.idx].state = 'EXTRACTING';
      }
      return;
    }

    // SMOOTH MACRO ZOOM DIRECTLY ONTO THE PIMPLE BEING POPPED!
    cam.targetZoom = p.type === 'boss' ? 1.85 : p.type === 'blackhead' ? 1.78 : 1.62;
    cam.targetCx = p.x;
    cam.targetCy = p.y;

    const isBH = p.type === 'blackhead';

    if (a.stage === 'APPROACH') {
      a.toolX += (p.x - a.toolX) * Math.min(1, dt * 11);
      a.toolY += (p.y - a.toolY) * Math.min(1, dt * 11);
      if (isBH) drawPrecisionTweezers(a.toolX, a.toolY, 0, a.ev.nickname, a.ev.avatarUrl);
      else drawExtractorLoop(a.toolX, a.toolY, 0, a.ev.nickname, a.ev.avatarUrl);

      if (Math.hypot(a.toolX - p.x, a.toolY - p.y) < 3.5 || a.t > 0.38) {
        a.stage = 'SQUEEZE';
        a.t = 0;
        audio.playSqueezeTension();
      }
    } else if (a.stage === 'SQUEEZE') {
      const dur = p.type === 'boss' ? 0.52 : 0.34;
      const prog = Math.min(1, a.t / dur);
      p.squeeze = prog;
      if (isBH) drawPrecisionTweezers(p.x, p.y, prog, a.ev.nickname, a.ev.avatarUrl);
      else drawExtractorLoop(p.x, p.y, prog, a.ev.nickname, a.ev.avatarUrl);

      if (prog >= 1) {
        a.stage = 'EXTRUDE';
        a.t = 0;
        if (isBH) audio.playBlackheadPull();
        else audio.playPimplePop(p.type === 'boss');
        if (p.type === 'boss') {
          cam.shake = 10;
          triggerScreenFlash('rgba(253, 224, 71, 0.30)');
          showPopup(`💥 NẶN NỔ MỤN CHÚA! (${a.ev.nickname})`, '#fde047');
          pushActionFeed(`💥 ${a.ev.nickname} nặn nổ MỤN CHÚA cực đã!`, 'vip');
        } else {
          cam.shake = 2.5;
        }
      }
    } else if (a.stage === 'EXTRUDE') {
      const dur = p.type === 'boss' ? 0.78 : isBH ? 0.52 : 0.55;
      const prog = Math.min(1, a.t / dur);
      p.extrude = prog;
      p.squeeze = 1 - prog * 0.5;
      if (isBH) {
        // Tweezers smoothly pull upward with the blackhead plug!
        drawPrecisionTweezers(p.x + p.curlDir * prog * 2, p.y - prog * 28, 1, a.ev.nickname, a.ev.avatarUrl);
      } else {
        drawExtractorLoop(p.x, p.y, 1 - prog * 0.35, a.ev.nickname, a.ev.avatarUrl);
      }

      if (prog >= 1) {
        if (isBH) {
          markPimpleHealed(p, a.ev.nickname);
          a.idx += 1;
          a.stage = 'APPROACH';
          a.t = 0;
          if (a.idx >= a.targets.length) activeAnim = null;
          else a.targets[a.idx].state = 'EXTRACTING';
        } else {
          a.stage = 'WIPE';
          a.t = 0;
        }
      }
    } else if (a.stage === 'WIPE') {
      // Realistic Spa Cotton Swab glides across & wipes away the extracted ribbon!
      const prog = Math.min(1, a.t / 0.42);
      p.wipe = prog;
      const swabX = p.x - 45 + prog * 95;
      const swabY = p.y + 12 - prog * 24;
      drawCottonSwab(swabX, swabY);
      if (prog >= 1) {
        markPimpleHealed(p, a.ev.nickname);
        a.idx += 1;
        a.stage = 'APPROACH';
        a.t = 0;
        if (a.idx >= a.targets.length) activeAnim = null;
        else a.targets[a.idx].state = 'EXTRACTING';
      }
    }
  } else if (a.type === 'nose_strip') {
    drawNoseStripAnim(a);
    if (a.t > 0.72 && !a.peeled) {
      a.peeled = true;
      audio.playStripPeel();
      const bhs = getActivePimples()
        .sort((x, y) => (x.type === 'blackhead' ? -1 : 1) - (y.type === 'blackhead' ? -1 : 1))
        .slice(0, Math.max(6, a.ev.amount || 6));
      bhs.forEach((p, idx) => {
        setTimeout(() => {
          if (p.state === 'ACTIVE') {
            audio.playBlackheadPull();
            markPimpleHealed(p, a.ev.nickname);
          }
        }, idx * 140);
      });
      showPopup(`🧴 LỘT SẠCH ${bhs.length} MỤN ĐẦU ĐEN!`, '#38bdf8');
    }
    if (a.t > 1.95) activeAnim = null;
  } else if (a.type === 'laser_vac') {
    const alive = getActivePimples();
    if (alive.length === 0 || a.popped >= a.maxPops || a.t > 3.2) {
      activeAnim = null;
      return;
    }
    const target = alive[0];
    cam.targetZoom = 1.38;
    cam.targetCx = target.x;
    cam.targetCy = target.y;

    a.wandX += (target.x - a.wandX) * Math.min(1, dt * 13);
    a.wandY += (target.y - a.wandY) * Math.min(1, dt * 13);
    drawLaserVacuumWand(a.wandX, a.wandY, a.ev.nickname, a.ev.avatarUrl);

    if (a.t >= a.nextPopAt && Math.hypot(a.wandX - target.x, a.wandY - target.y) < 18) {
      a.nextPopAt = a.t + 0.22;
      a.popped += 1;
      audio.playPimplePop(target.type === 'boss');
      markPimpleHealed(target, a.ev.nickname);
      showPopup(`🔫 HÚT SẠCH #${a.popped}!`, '#c084fc');
    }
  } else if (a.type === 'vip_glowup') {
    goldMaskProgress = Math.min(1, a.t / 1.25);
    if (a.t > 1.55) {
      goldMaskProgress = 0;
      activeAnim = null;
      triggerGlowUp(a.ev.nickname);
    }
  } else if (a.type === 'troll_wave') {
    const cfg = CLIENTS[currentClientId] || CLIENTS.spicy_boy;
    const foodEmoji = a.ev.foodIcon || '🌶️';
    const isMega = (a.ev.amount || 5) >= 35;
    if (a.t < 0.72) {
      // Food flying straight toward the customer's mouth!
      const p = Math.min(1, a.t / 0.66);
      const fy = H * (0.92 - p * (0.92 - cfg.mouthY));
      const fSize = (isMega ? 150 : 118) - p * 45;
      ctx.save();
      ctx.font = `${Math.round(fSize)}px "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(foodEmoji, W * 0.5, fy);
      if (isMega) {
        ctx.font = `${Math.round(fSize * 0.62)}px "Segoe UI Emoji", sans-serif`;
        ctx.fillText('🌶️', W * 0.34, fy + 26);
        ctx.fillText('🧋', W * 0.66, fy + 26);
      }
      ctx.restore();
    } else if (!a.sprouted) {
      a.sprouted = true;
      spicyFlush = 1.0;
      totalTrolled += 1;
      cam.shake = isMega ? 20 : 12;
      audio.playSpicyTroll();
      if (isMega) setTimeout(() => audio.playSpicyTroll(), 240);
      spawnSpicySteam();
      triggerScreenFlash(isMega ? 'rgba(239, 68, 68, 0.58)' : 'rgba(239, 68, 68, 0.42)');

      const totalAdd = Math.max(1, Number(a.ev.amount) || 5);
      const wantBoss = Math.max(0, Number(a.ev.bossCount) || 0);
      let spawnedNow = 0;
      let bossSpawned = 0;

      // Spawn visible Boss Pimples first (up to 4 visible on face at once for realism)
      const currentVisibleBoss = getActivePimples().filter((x) => x.type === 'boss').length;
      const bossCanShow = Math.max(0, 4 - currentVisibleBoss);
      const bossNow = Math.min(wantBoss, bossCanShow);
      for (let i = 0; i < bossNow; i++) {
        if (getActivePimples().length < MAX_VISIBLE_PIMPLES) {
          createPimple('boss', true);
          spawnedNow++;
          bossSpawned++;
        }
      }
      backlogBosses += Math.max(0, wantBoss - bossSpawned);

      // Spawn visible normal pimples up to MAX_VISIBLE_PIMPLES
      const normalToTry = Math.max(0, totalAdd - spawnedNow);
      for (let i = 0; i < normalToTry; i++) {
        if (getActivePimples().length < MAX_VISIBLE_PIMPLES) {
          createPimple(i % 2 === 0 ? 'whitehead' : 'blackhead', true);
          spawnedNow++;
        } else {
          break;
        }
      }

      // Queue any remaining pimples into live backlog so counter truly adds +35 / +80 / +150!
      const overflow = Math.max(0, totalAdd - spawnedNow);
      backlogPimples += overflow;
      initialPimpleTotal = Math.max(initialPimpleTotal, getTotalRemainingPimples());

      showPopup(`${foodEmoji} +${totalAdd} MỤN! (${a.ev.nickname})`, isMega ? '#fde047' : '#fb7185');
      updateHudMetrics();
    } else if (a.t > 1.35) {
      activeAnim = null;
    }
  }
}

function updateHudMetrics() {
  const active = getActivePimples();
  const left = getTotalRemainingPimples();
  const pct = phase === 'GLOWUP'
    ? 100
    : Math.max(0, Math.min(99, Math.round((1 - left / Math.max(1, initialPimpleTotal)) * 100)));

  if (hudGlowCount) hudGlowCount.textContent = String(glowUpCount);
  if (hudPimplesLeft) hudPimplesLeft.textContent = String(left);
  if (hudCleanPct) hudCleanPct.textContent = `${pct}%`;
  if (hudCleanFill) hudCleanFill.style.width = `${pct}%`;

  if (hudStatusLine) {
    if (phase === 'GLOWUP') {
      hudStatusLine.textContent = '🎉 SẠCH 100%! NHÂN VIÊN SPA ĐƯỢC TAN CA RỒI!';
      hudStatusLine.classList.add('glow');
      hudStatusLine.classList.remove('danger');
    } else if (left >= 80) {
      hudStatusLine.textContent = `😭 QUÁ TẢI ${left} MỤN!! TĂNG CA XUYÊN ĐÊM TỚI SÁNG!!`;
      hudStatusLine.classList.add('danger');
      hudStatusLine.classList.remove('glow');
    } else if (spicyFlush > 0.35 || left >= 35) {
      hudStatusLine.textContent = `🥵 Á CAY QUÁ! CÒN ${left} MỤN — ĐỪNG TROLL NỮA MÀ!`;
      hudStatusLine.classList.add('danger');
      hudStatusLine.classList.remove('glow');
    } else if (left <= 6) {
      hudStatusLine.textContent = `🔥 SẮP TAN CA RỒI! CHỈ CÒN ${left} CỤC MỤN NỮA THÔI!`;
      hudStatusLine.classList.add('glow');
      hudStatusLine.classList.remove('danger');
    } else {
      hudStatusLine.textContent = `😊 Nhân viên Spa đang nặn (${left} mụn nữa là tan ca!)`;
      hudStatusLine.classList.remove('danger', 'glow');
    }
  }
}

// === CLICK DIRECTLY ON ANY PIMPLE FOR INSTANT MACRO ZOOM EXTRACTION ===
canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (phase !== 'TREATMENT') return;
  const rect = canvas.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * W;
  const sy = ((e.clientY - rect.top) / rect.height) * H;
  // Convert screen point through current camera zoom
  const wx = cam.cx + (sx - W * 0.5) / cam.zoom;
  const wy = cam.cy + (sy - H * 0.5) / cam.zoom;

  const active = getActivePimples().filter((p) => p.state === 'ACTIVE');
  let nearest = null, bestD = 42;
  for (const p of active) {
    const d = Math.hypot(p.x - wx, p.y - wy);
    if (d < bestD) { bestD = d; nearest = p; }
  }
  if (nearest) {
    enqueueSpaAction({
      uniqueId: 'streamer_click',
      nickname: 'Chủ Tiệm Spa',
      avatarUrl: '',
      action: 'pop_pimple',
      amount: 1,
      icon: '🫧',
      label: 'Nặn cận cảnh',
      team: 'spa',
      isGift: false,
      specificPimple: nearest
    });
  }
});

// === WEBSOCKET KET NOI SERVER ===
let ws = null;
function sendWS(obj) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
}

function syncStateToServer(force = false) {
  const now = performance.now();
  if (!force && now - lastSyncTime < 900) return;
  lastSyncTime = now;
  const active = getActivePimples();
  const left = getTotalRemainingPimples();
  const pct = phase === 'GLOWUP' ? 100 : Math.max(0, Math.min(99, Math.round((1 - left / Math.max(1, initialPimpleTotal)) * 100)));
  sendWS({
    type: 'game_state_sync',
    state: {
      clientId: currentClientId,
      clientNumber,
      pimplesLeft: left,
      bossLeft: active.filter((p) => p.type === 'boss').length + backlogBosses,
      cleanPercent: pct,
      totalPopped,
      totalTrolled,
      phase
    }
  });
}

function connectWS() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${proto}//${location.host}`);

  ws.addEventListener('message', (evt) => {
    try {
      const msg = JSON.parse(evt.data);
      if (msg.type === 'init') {
        if (msg.settings) {
          settings = { ...settings, ...msg.settings };
          audio.updateSettings(settings);
          renderGiftLegend(settings.giftRules);
        }
        if (msg.settings?.currentClient && msg.settings.currentClient !== currentClientId) {
          loadClient(msg.settings.currentClient);
        }
      } else if (msg.type === 'settings' && msg.settings) {
        settings = { ...settings, ...msg.settings };
        audio.updateSettings(settings);
        renderGiftLegend(settings.giftRules);
      } else if (msg.type === 'spa_action' && msg.event) {
        enqueueSpaAction(msg.event);
      } else if (msg.type === 'switch_client' && msg.clientId) {
        clientNumber += 1;
        loadClient(msg.clientId);
      } else if (msg.type === 'force_glowup') {
        triggerGlowUp('Chủ Tiệm Spa');
      } else if (msg.type === 'force_reset') {
        clientNumber += 1;
        const nextIdx = (CLIENT_ORDER.indexOf(currentClientId) + 1) % CLIENT_ORDER.length;
        loadClient(CLIENT_ORDER[nextIdx]);
      } else if (msg.type === 'voice_announce' && msg.text) {
        audio.enqueueVoice(msg.text, msg.priority || 'normal');
      }
    } catch (err) {
      console.warn('WS parse error:', err);
    }
  });
  ws.addEventListener('close', () => setTimeout(connectWS, 1500));
}

window.addEventListener('keydown', () => audio.unlock());
audio.unlock();
renderGiftLegend(settings.giftRules);
connectWS();
loadClient(settings.currentClient);

// === VE NHAN VIEN SPA CHIBI (GOC TRAI) + MAN TAT VIEWER TROLL ===
function drawComicBubble(bx, by, text, borderColor = '#2dd4bf', bgColor = 'rgba(255,255,255,0.95)', textColor = '#0f172a') {
  ctx.save();
  ctx.font = '800 13.5px "Segoe UI", sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = Math.min(210, Math.max(88, tw + 20));
  const bh = 28;
  const x = Math.max(12, Math.min(W - bw - 12, bx - bw / 2));
  const y = by - bh;

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(x, y, bw, bh, 12);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  // Little speech tail pointing down
  const tx = Math.max(x + 16, Math.min(x + bw - 16, bx));
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.moveTo(tx - 6, y + bh - 1);
  ctx.lineTo(tx, y + bh + 8);
  ctx.lineTo(tx + 6, y + bh - 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + bw / 2, y + bh / 2 + 0.5, bw - 12);
  ctx.restore();
}

function drawTrollVictim(slap, elapsed) {
  const { x, y, rot, stage, ev } = slap;
  const isHit = stage === 'SLAP' || stage === 'FLYOUT';
  const nick = String(ev.nickname || 'Thánh Troll').slice(0, 12);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.86, 0.86);
  ctx.rotate(rot);

  // Drop shadow on floor when grounded
  if (!isHit) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 44, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute cheeky body (red-orange hoodie)
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-20, 8, 40, 34, 14);
  ctx.fill();
  ctx.stroke();

  // Little legs
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-14, 38, 10, 12, 5);
  ctx.roundRect(4, 38, 10, 12, 5);
  ctx.fill();

  // Head circle (shows TikTok Avatar if available, else cheeky cartoon face!)
  const avImg = getAvatarImage(ev.avatarUrl);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -14, 27, 0, Math.PI * 2);
  ctx.fillStyle = '#fde2c4';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isHit ? '#ef4444' : '#f59e0b';
  ctx.stroke();

  if (avImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -14, 25, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(avImg, -25, -39, 50, 50);
    ctx.restore();
  } else {
    // Cheeky face expression
    ctx.fillStyle = '#1e293b';
    if (isHit) {
      // Dizzy X / spiral eyes after slap!
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      [-9, 9].forEach((ex) => {
        ctx.beginPath();
        ctx.moveTo(ex - 4, -20); ctx.lineTo(ex + 4, -12);
        ctx.moveTo(ex + 4, -20); ctx.lineTo(ex - 4, -12);
        ctx.stroke();
      });
      // Ouch mouth
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(0, -3, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Smug troll grin
      ctx.beginPath();
      ctx.arc(-9, -16, 3.2, 0, Math.PI * 2);
      ctx.arc(9, -16, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -8, 8, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  }

  // Red slap mark on cheek when hit!
  if (isHit) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.62)';
    ctx.beginPath();
    ctx.ellipse(-10, -8, 10, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Holding troll food emoji before slap!
  if (!isHit) {
    ctx.font = '24px "Segoe UI Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ev.foodIcon || '🌶️', -26, 18);
  } else {
    // Spinning dizzy stars around head when flying!
    ctx.font = '16px "Segoe UI Emoji", sans-serif';
    ctx.fillText('💫', Math.cos(elapsed * 16) * 28, -42 + Math.sin(elapsed * 16) * 6);
  }

  // Crisp Nameplate of the Gift-Sender right above Troll's head!
  ctx.font = '900 13px "Segoe UI", sans-serif';
  const nw = Math.min(130, Math.max(66, ctx.measureText(nick).width + 16));
  ctx.fillStyle = isHit ? 'rgba(220, 38, 38, 0.94)' : 'rgba(15, 23, 42, 0.92)';
  ctx.beginPath();
  ctx.roundRect(-nw / 2, -62, nw, 21, 10);
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#fde047';
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(nick, 0, -51.5, nw - 8);

  ctx.restore();
}

function updateAndDrawSpaStaff(dt, elapsed) {
  // 1. Update slap state machine
  if (staffState.angryTimer > 0) staffState.angryTimer = Math.max(0, staffState.angryTimer - dt);

  if (!staffState.activeSlap && staffState.slapQueue.length > 0) {
    const ev = staffState.slapQueue.shift();
    staffState.activeSlap = {
      ev,
      stage: 'ENTER', // ENTER -> WINDUP -> SLAP -> FLYOUT
      t: 0,
      x: 265,
      y: staffState.y + 4,
      vx: 0,
      vy: 0,
      rot: 0,
      slapped: false
    };
  }

  let slapArmAngle = 0;
  let staffLeanX = 0;
  let showBoom = false;
  let boomX = 0, boomY = 0;

  if (staffState.activeSlap) {
    const s = staffState.activeSlap;
    s.t += dt;
    staffState.angryTimer = Math.max(staffState.angryTimer, 4.2);

    if (s.stage === 'ENTER') {
      const p = Math.min(1, s.t / 0.34);
      s.x = 260 - p * 96;
      s.y = staffState.y + 4 - Math.sin(p * Math.PI) * 22;
      if (p >= 1) { s.stage = 'WINDUP'; s.t = 0; }
    } else if (s.stage === 'WINDUP') {
      const p = Math.min(1, s.t / 0.18);
      slapArmAngle = -1.9 * p; // Pull slapping hand WAY back!
      staffLeanX = -8 * p;
      if (p >= 1) {
        s.stage = 'SLAP';
        s.t = 0;
        s.slapped = true;
        audio.playComedicSlap();
        staffState.angryLine = ANGRY_LINES[Math.floor(Math.random() * ANGRY_LINES.length)];
        cam.shake = Math.max(cam.shake, 9);
      }
    } else if (s.stage === 'SLAP') {
      const p = Math.min(1, s.t / 0.16);
      slapArmAngle = -1.9 + p * 3.1; // Fast swing across Troll's face!
      staffLeanX = 14 * Math.sin(p * Math.PI);
      showBoom = true;
      boomX = s.x - 12;
      boomY = s.y - 16;
      s.rot = p * 0.45;
      if (p >= 1) {
        s.stage = 'FLYOUT';
        s.t = 0;
        s.vx = 540;
        s.vy = -370;
      }
    } else if (s.stage === 'FLYOUT') {
      slapArmAngle = 1.15 * Math.max(0, 1 - s.t * 2.5);
      s.vy += 980 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += 15 * dt;
      if (s.t < 0.22) {
        showBoom = true;
        boomX = 158;
        boomY = staffState.y - 16;
      }
      if (s.x > W + 90 || s.y > H + 90 || s.t > 1.1) {
        staffState.activeSlap = null;
      }
    }
  }

  // 2. Determine Spa Staff Mood strictly from pimple count / glow-up / anger!
  const left = getTotalRemainingPimples();
  let mood = 'NORMAL';
  if (staffState.angryTimer > 0) mood = 'ANGRY';
  else if (phase === 'GLOWUP') mood = 'CELEBRATE';
  else if (left <= 8) mood = 'HAPPY';
  else if (left > 65) mood = 'EXHAUSTED';
  else if (left >= 30) mood = 'TIRED';

  // 3. Draw Cute Chibi Spa Staff Character on Bottom-Left!
  const bob =
    mood === 'CELEBRATE' ? -Math.abs(Math.sin(elapsed * 9)) * 14 :
    mood === 'HAPPY' ? -Math.abs(Math.sin(elapsed * 6.5)) * 7 :
    mood === 'ANGRY' ? (Math.sin(elapsed * 32) * 1.8) :
    mood === 'EXHAUSTED' ? (6 + Math.sin(elapsed * 2.4) * 2.5) :
    mood === 'TIRED' ? (3 + Math.sin(elapsed * 2.8) * 2) :
    Math.sin(elapsed * 4) * 2.5;

  const sx = staffState.x + staffLeanX;
  const sy = staffState.y + bob;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(0.88, 0.88);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 48 - bob * 0.5, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back hair bun
  ctx.fillStyle = '#271c19';
  ctx.beginPath();
  ctx.arc(0, -45, 14, 0, Math.PI * 2);
  ctx.fill();

  // Mint Spa Uniform Body
  ctx.fillStyle = '#14b8a6';
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-24, 10, 48, 38, 16);
  ctx.fill();
  ctx.stroke();

  // White Spa V-collar + tiny gold name pin
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-12, 11); ctx.lineTo(0, 26); ctx.lineTo(12, 11); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(6, 22, 11, 5);

  // Left arm (holds tweezers or raises on celebrate)
  ctx.save();
  ctx.translate(-22, 18);
  ctx.rotate(mood === 'CELEBRATE' ? -2.3 : mood === 'ANGRY' ? 0.35 : Math.sin(elapsed * 4) * 0.12);
  ctx.fillStyle = '#14b8a6';
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-7, 0, 14, 24, 7);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fde2c4';
  ctx.beginPath(); ctx.arc(0, 24, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Right arm (THE SLAPPING HAND!! Swings dynamically!)
  ctx.save();
  ctx.translate(22, 18);
  const rightRot = staffState.activeSlap
    ? slapArmAngle
    : mood === 'CELEBRATE' ? 2.3 : mood === 'ANGRY' ? -0.45 : -Math.sin(elapsed * 4) * 0.12;
  ctx.rotate(rightRot);
  ctx.fillStyle = '#14b8a6';
  ctx.strokeStyle = '#0f766e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-7, 0, 14, 25, 7);
  ctx.fill(); ctx.stroke();
  // Hand grows big during comedic slap impact!
  const handR = (staffState.activeSlap && staffState.activeSlap.stage === 'SLAP') ? 13 : 7;
  ctx.fillStyle = '#fde2c4';
  ctx.strokeStyle = '#c28862';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, 26, handR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Head
  ctx.fillStyle = mood === 'ANGRY' ? '#fca5a5' : '#fde2c4';
  ctx.strokeStyle = mood === 'ANGRY' ? '#b91c1c' : '#8c5a3c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -14, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair bangs
  ctx.fillStyle = '#271c19';
  ctx.beginPath();
  ctx.arc(0, -18, 30, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(8, -26, -2, -32);
  ctx.quadraticCurveTo(-14, -24, -29, -20);
  ctx.closePath();
  ctx.fill();

  // Cute White Spa Nurse Cap with mint cross
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#14b8a6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-18, -50, 36, 15, 6);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(-2, -47, 4, 9);
  ctx.fillRect(-4.5, -44.5, 9, 4);

  // Rosy cheeks
  ctx.fillStyle = mood === 'ANGRY' ? 'rgba(239, 68, 68, 0.45)' : 'rgba(244, 114, 182, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-16, -6, 6.5, 3.8, 0, 0, Math.PI * 2);
  ctx.ellipse(16, -6, 6.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // === EXPRESSIVE FACE BY MOOD ===
  ctx.strokeStyle = '#1e293b';
  ctx.fillStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';

  if (mood === 'ANGRY') {
    // Sharp angry eyebrows + fierce eyes + shouting mouth + red anger vein 💢!
    ctx.beginPath();
    ctx.moveTo(-18, -24); ctx.lineTo(-5, -18);
    ctx.moveTo(18, -24);  ctx.lineTo(5, -18);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-11, -14, 3.5, 0, Math.PI * 2);
    ctx.arc(11, -14, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Annoyed shouting mouth
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.ellipse(0, -1, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pulsing anime anger vein 💢!
    ctx.font = `${18 + Math.round(Math.sin(elapsed * 20) * 2)}px "Segoe UI Emoji", sans-serif`;
    ctx.fillText('💢', 17, -30);
  } else if (mood === 'CELEBRATE' || mood === 'HAPPY') {
    // Joyful ^ ^ curved smiling eyes!
    ctx.beginPath();
    ctx.arc(-11, -14, 5.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, -14, 5.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    // Big happy smile
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, -4, 7.5, 0, Math.PI);
    ctx.fill();
    if (mood === 'CELEBRATE') {
      ctx.font = '16px "Segoe UI Emoji", sans-serif';
      ctx.fillText('✨', -34, -36 - Math.sin(elapsed * 8) * 5);
      ctx.fillText('💖', 24, -36 + Math.cos(elapsed * 8) * 5);
    }
  } else if (mood === 'EXHAUSTED') {
    // Heavy eye bags + crying waterfall tears + dizzy stars!
    ctx.fillStyle = 'rgba(100, 116, 139, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-11, -9, 6, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -9, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Closed crying >< eyes
    ctx.beginPath();
    ctx.moveTo(-15, -18); ctx.lineTo(-8, -14); ctx.lineTo(-15, -10);
    ctx.moveTo(15, -18);  ctx.lineTo(8, -14);  ctx.lineTo(15, -10);
    ctx.stroke();
    // Streaming cyan cartoon tears
    ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
    const tearH = 10 + Math.sin(elapsed * 12) * 3;
    ctx.fillRect(-14, -10, 4, tearH);
    ctx.fillRect(10, -10, 4, tearH);
    // Wavy crying mouth
    ctx.beginPath();
    ctx.arc(0, 3, 6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.font = '15px "Segoe UI Emoji", sans-serif';
    ctx.fillText('💫', Math.cos(elapsed * 6) * 20 - 8, -56);
  } else if (mood === 'TIRED') {
    // Droopy half-closed tired eyes + sliding sweat drop!
    ctx.fillStyle = 'rgba(100, 116, 139, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-11, -9, 5.5, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -9, 5.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, -15); ctx.lineTo(-6, -13);
    ctx.moveTo(6, -13); ctx.lineTo(16, -15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-11, -12, 2.5, 0, Math.PI * 2);
    ctx.arc(11, -12, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Tired sigh mouth
    ctx.beginPath();
    ctx.ellipse(0, -1, 4, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Animated blue sweat drop
    const swY = -26 + ((elapsed * 18) % 14);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(21, swY, 4.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Focused cute normal eyes + gentle smile
    ctx.beginPath();
    ctx.arc(-11, -15, 3.6, 0, Math.PI * 2);
    ctx.arc(11, -15, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-12, -16.5, 1.3, 0, Math.PI * 2);
    ctx.arc(10, -16.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -5, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Little label pill under staff feet
  ctx.font = '900 11.5px "Segoe UI", sans-serif';
  ctx.fillStyle = mood === 'ANGRY' ? 'rgba(185, 28, 28, 0.92)' : 'rgba(13, 148, 136, 0.92)';
  ctx.beginPath();
  ctx.roundRect(-42, 46, 84, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(mood === 'ANGRY' ? 'NV SPA 💢' : 'NV SPA 🫧', 0, 55.5);

  ctx.restore();

  // 4. Speech Bubble above Spa Staff showing attitude!
  const bubbleText =
    mood === 'ANGRY' ? staffState.angryLine :
    mood === 'CELEBRATE' ? 'Yeah! Tan ca rồi!! 🎉' :
    mood === 'HAPPY' ? 'Sắp tan ca rồi!! 😄' :
    mood === 'EXHAUSTED' ? 'Mệt xỉu! Tăng ca tới sáng 😭' :
    mood === 'TIRED' ? 'Mỏi tay quá trời... 😓' :
    'Cố nặn cho sạch nào! 💪';
  const bubbleBorder = mood === 'ANGRY' ? '#ef4444' : mood === 'EXHAUSTED' ? '#f59e0b' : '#14b8a6';
  drawComicBubble(sx + 28, sy - 54, bubbleText, bubbleBorder);

  // 5. Draw Troll Victim Chibi & Comic "💥 BỐP!!" Slap Impact!
  if (staffState.activeSlap) {
    drawTrollVictim(staffState.activeSlap, elapsed);
    if (showBoom) {
      ctx.save();
      ctx.translate(boomX, boomY);
      ctx.rotate(-0.14);
      ctx.font = '900 32px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#7f1d1d';
      ctx.strokeText('💥 BỐP!!', 0, 0);
      ctx.fillStyle = '#fde047';
      ctx.fillText('💥 BỐP!!', 0, 0);
      ctx.restore();
    }
  }
}

// === MAIN 60FPS RENDER LOOP ===
let lastFrame = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const elapsed = now / 1000;

  // 1. Spa Staff actively pops pimples trying to finish shift!
  if (phase === 'TREATMENT') {
    if (settings.autoPopEnabled && !activeAnim && actionQueue.length === 0 && getTotalRemainingPimples() > 0) {
      autoPopTimer -= dt;
      if (autoPopTimer <= 0) {
        autoPopTimer = Math.max(0.8, Number(settings.autoPopIntervalSec) || 1.9);
        enqueueSpaAction({
          uniqueId: 'auto_spa',
          nickname: 'Nhân Viên Spa',
          avatarUrl: '',
          action: 'pop_pimple',
          amount: 1,
          icon: '🫧',
          label: 'Đang cố nặn cho tan ca',
          team: 'spa',
          isGift: false
        });
      }
    }
    startNextAnim();
  } else if (phase === 'GLOWUP') {
    glowTimer -= dt;
    glowSparkleTimer -= dt;
    if (glowSparkleTimer <= 0) {
      glowSparkleTimer = 0.42;
      spawnCleanSparkles(W * (0.24 + Math.random() * 0.52), H * (0.3 + Math.random() * 0.42), 5, '#fef08a');
    }
    if (glowTimer <= 0) {
      clientNumber += 1;
      const nextIdx = (CLIENT_ORDER.indexOf(currentClientId) + 1) % CLIENT_ORDER.length;
      loadClient(CLIENT_ORDER[nextIdx]);
    }
  }

  // 2. Update pimple growth & healing fade
  for (let i = pimples.length - 1; i >= 0; i--) {
    const p = pimples[i];
    if (p.grow < 1) p.grow = Math.min(1, p.grow + dt * 3.2);
    if (p.state === 'HEALING') {
      p.healAlpha = Math.max(0, p.healAlpha - dt * 0.42);
      if (p.healAlpha <= 0) {
        p.state = 'GONE';
        pimples.splice(i, 1);
      }
    }
  }

  // 3. Smooth cinematic macro camera zoom & gentle breathing!
  cam.zoom += (cam.targetZoom - cam.zoom) * Math.min(1, dt * 4.5);
  cam.cx += (cam.targetCx - cam.cx) * Math.min(1, dt * 4.5);
  cam.cy += (cam.targetCy - cam.cy) * Math.min(1, dt * 4.5);
  if (cam.shake > 0.1) cam.shake *= Math.pow(0.015, dt);
  else cam.shake = 0;

  const breathY = Math.sin(elapsed * 1.65) * 2.2;
  const breathScale = 1 + Math.sin(elapsed * 1.65) * 0.003;
  const shakeX = (Math.random() - 0.5) * cam.shake;
  const shakeY = (Math.random() - 0.5) * cam.shake;

  // === DRAW SCENE ===
  ctx.save();
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(0, 0, W, H);

  // Apply smooth macro camera transform centered on target pimple!
  ctx.translate(W * 0.5 + shakeX, H * 0.5 + breathY + shakeY);
  ctx.scale(cam.zoom * breathScale, cam.zoom * breathScale);
  ctx.translate(-cam.cx, -cam.cy);

  // Layer 1: Photorealistic Spa Face Portrait (with per-shift styling!)
  const activeCfg = CLIENTS[currentClientId] || CLIENTS.spicy_boy;
  drawCoverPortrait(ctx, currentPortraitImg, activeCfg);

  // Layer 2: Soft Spicy Heat Blush Overlay (when trolled with Mì Cay / Trà Sữa!)
  if (spicyFlush > 0.01) {
    spicyFlush = Math.max(0, spicyFlush - dt * 0.24);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const flushGrad = ctx.createRadialGradient(W * 0.5, H * 0.53, 40, W * 0.5, H * 0.53, 280);
    flushGrad.addColorStop(0, `rgba(255, 110, 95, ${0.52 * spicyFlush})`);
    flushGrad.addColorStop(1, 'rgba(255, 110, 95, 0)');
    ctx.fillStyle = flushGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    if (spicyFlush < 0.02) updateHudMetrics();
  }

  // Layer 3: Realistic Skin-Sampled Blemishes & Coiling Extrusion
  for (const p of pimples) drawPimple(p, elapsed);

  // Layer 4: 24K Liquid Gold Mask Sweep (VIP Glow-Up)
  if (goldMaskProgress > 0.01) {
    ctx.save();
    const gGrad = ctx.createRadialGradient(W * 0.5, H * 0.52, 20, W * 0.5, H * 0.52, 290 * goldMaskProgress);
    gGrad.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
    gGrad.addColorStop(0.65, 'rgba(245, 158, 11, 0.55)');
    gGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = gGrad;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.52, 290 * goldMaskProgress, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Layer 5: Active Realistic Dermatology Instrument (Extractor / Tweezers / Cotton Swab / Nose Strip / Vacuum)
  updateAndDrawActiveAnim(dt);

  // Layer 6: Clean Spa Sparkles & Spicy Steam
  drawSparkles(dt);

  ctx.restore();

  // Smooth white flash transition when switching to a brand-new customer!
  if (shiftFadeAmt > 0.01) {
    shiftFadeAmt = Math.max(0, shiftFadeAmt - dt * 1.9);
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${shiftFadeAmt * 0.72})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Screen-space Expressive Spa Staff Chibi (bottom-left) + Troll Victim Slap Comedy!
  updateAndDrawSpaStaff(dt, elapsed);

  syncStateToServer(false);
}
requestAnimationFrame(loop);

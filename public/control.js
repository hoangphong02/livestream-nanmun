// === BANG DIEU KHIEN STREAMER - TROLL NHAN VIEN SPA NAN MUN ===

const safeHost = location.hostname === 'localhost'
  ? `127.0.0.1${location.port ? `:${location.port}` : ''}`
  : location.host;
const gameUrl = `${location.protocol}//${safeHost}/index.html`;
document.getElementById('game-url-text').textContent = gameUrl;

const statusBanner = document.getElementById('status-banner');
const inputUsername = document.getElementById('input-username');
const inputApiKey = document.getElementById('input-apikey');
const chkShowKey = document.getElementById('chk-show-key');
const giftRulesContainer = document.getElementById('gift-rules-container');
const spaList = document.getElementById('spa-list');
const trollList = document.getElementById('troll-list');
const logBox = document.getElementById('log-box');
const toastEl = document.getElementById('toast');

let ws = null;
let toastTimer = null;
let currentGiftRules = [];

function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sendWS(obj) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
}

chkShowKey.addEventListener('change', () => {
  inputApiKey.type = chkShowKey.checked ? 'text' : 'password';
});

document.getElementById('btn-copy-url').addEventListener('click', () => {
  navigator.clipboard.writeText(gameUrl)
    .then(() => showToast('📋 Đã copy link nhúng OBS / LIVE Studio!'))
    .catch(() => showToast('Copy link: ' + gameUrl));
});

['bgmVolume', 'sfxVolume', 'voiceVolume'].forEach((key) => {
  const input = document.getElementById(`set-${key}`);
  const lblId = key === 'bgmVolume' ? 'bgm-vol-label' : key === 'sfxVolume' ? 'sfx-vol-label' : 'voice-vol-label';
  input.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    document.getElementById(lblId).textContent = `${Math.round(val * 100)}%`;
    sendWS({ type: 'update_settings', settings: { [key]: val } });
  });
});

document.getElementById('set-bgmTrack').addEventListener('change', (e) => {
  sendWS({ type: 'update_settings', settings: { bgmTrack: e.target.value } });
  showToast('🎵 Đã đổi nhạc nền Spa!');
});

document.getElementById('set-voiceStyle').addEventListener('change', (e) => {
  sendWS({ type: 'update_settings', settings: { voiceStyle: e.target.value } });
  showToast('🗣️ Đã đổi giọng đọc MC!');
});

document.getElementById('btn-preview-voice').addEventListener('click', () => {
  sendWS({ type: 'update_settings', settings: { voiceStyle: document.getElementById('set-voiceStyle').value } });
  setTimeout(() => sendWS({ type: 'simulate_event', mode: 'test_voice' }), 120);
});

document.getElementById('btn-connect').addEventListener('click', () => {
  sendWS({ type: 'connect_tiktok', username: inputUsername.value.trim(), apiKey: inputApiKey.value.trim() });
});
document.getElementById('btn-disconnect').addEventListener('click', () => sendWS({ type: 'disconnect_tiktok' }));

// Quick Troll & Spa test buttons
document.getElementById('btn-sim-rose').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'rose' }));
document.getElementById('btn-sim-heart').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'finger_heart' }));
document.getElementById('btn-sim-donut').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'donut' }));
document.getElementById('btn-sim-hat').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'hat' }));
document.getElementById('btn-sim-vip').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'vip_troll' }));

document.getElementById('btn-sim-cmt').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'comment' }));
document.getElementById('btn-sim-like').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'like_tap', count: 15 }));
document.getElementById('btn-sim-strip').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'nose_strip' }));
document.getElementById('btn-sim-laser').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'laser_vac' }));
document.getElementById('btn-sim-voice').addEventListener('click', () => sendWS({ type: 'simulate_event', mode: 'test_voice' }));

document.getElementById('btn-force-glow').addEventListener('click', () => sendWS({ type: 'force_glowup' }));
document.getElementById('btn-force-reset').addEventListener('click', () => sendWS({ type: 'force_reset' }));
document.getElementById('btn-clear-donors').addEventListener('click', () => sendWS({ type: 'clear_donors' }));

document.querySelectorAll('.client-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const clientId = btn.getAttribute('data-client');
    sendWS({ type: 'switch_client', clientId });
    showToast('💆 Đã mời khách hàng mới vào Spa!');
  });
});

['showGiftLegend', 'allowComment', 'allowGift', 'allowFollow', 'allowLike', 'autoPopEnabled', 'bgmEnabled', 'sfxEnabled', 'voiceEnabled'].forEach((k) => {
  const el = document.getElementById(`set-${k}`);
  if (el) el.addEventListener('change', () => {
    sendWS({ type: 'update_settings', settings: { [k]: el.checked } });
  });
});

let giftSaveTimer = null;
function scheduleSaveGiftRules() {
  clearTimeout(giftSaveTimer);
  giftSaveTimer = setTimeout(() => {
    const rules = collectGiftRules();
    currentGiftRules = rules;
    sendWS({ type: 'update_settings', settings: { giftRules: rules } });
    showToast('✅ Đã cập nhật Bảng Quà trên màn hình Game!');
  }, 240);
}

function renderGiftRules(rules) {
  if (giftRulesContainer.contains(document.activeElement)) return;
  currentGiftRules = (rules || []).map((r) => ({ action: 'troll_noodle', amount: 5, giftIcon: '🌹', foodIcon: '🌶️', ...r }));
  giftRulesContainer.innerHTML = '';
  currentGiftRules.forEach((rule, idx) => {
    const row = document.createElement('div');
    row.className = 'rule-row';
    row.innerHTML = `
      <input type="text" data-idx="${idx}" data-field="giftIcon" value="${escapeHtml(rule.giftIcon || '🎁')}" style="text-align:center;" title="Icon Quà TikTok" />
      <input type="text" data-idx="${idx}" data-field="foodIcon" value="${escapeHtml(rule.foodIcon || '🌶️')}" style="text-align:center;" title="Icon Đồ Troll" />
      <input type="text" data-idx="${idx}" data-field="label" value="${escapeHtml(rule.label || '')}" />
      <input type="number" data-idx="${idx}" data-field="minCoins" value="${Number(rule.minCoins) || 0}" />
      <input type="number" data-idx="${idx}" data-field="maxCoins" value="${Number(rule.maxCoins) || 0}" />
      <select data-idx="${idx}" data-field="action">
        <option value="troll_noodle" ${rule.action === 'troll_noodle' ? 'selected' : ''}>🌶️ Troll Mì Cay</option>
        <option value="troll_boba" ${rule.action === 'troll_boba' ? 'selected' : ''}>🧋 Troll Trà Sữa (+1 Boss)</option>
        <option value="troll_fried" ${rule.action === 'troll_fried' ? 'selected' : ''}>🍟 Troll Gà Rán (+2 Boss)</option>
        <option value="troll_night" ${rule.action === 'troll_night' ? 'selected' : ''}>🌙 Thức 3H (+4 Boss)</option>
        <option value="troll_feast" ${rule.action === 'troll_feast' ? 'selected' : ''}>💀 Đại Tiệc (+6 Boss!)</option>
        <option value="pop_pimple" ${rule.action === 'pop_pimple' ? 'selected' : ''}>🫧 Phụ Spa Nặn (-)</option>
        <option value="nose_strip" ${rule.action === 'nose_strip' ? 'selected' : ''}>🧴 Lột Mụn (-)</option>
        <option value="laser_vac" ${rule.action === 'laser_vac' ? 'selected' : ''}>🔫 Laser Spa (-)</option>
        <option value="vip_glowup" ${rule.action === 'vip_glowup' ? 'selected' : ''}>👑 Lột Xác 100%</option>
      </select>
      <input type="number" data-idx="${idx}" data-field="amount" value="${Number(rule.amount) || 5}" min="1" max="500" />
    `;
    row.querySelectorAll('input, select').forEach((el) => {
      el.addEventListener('change', scheduleSaveGiftRules);
      if (el.tagName === 'INPUT') el.addEventListener('input', scheduleSaveGiftRules);
    });
    giftRulesContainer.appendChild(row);
  });
}

function collectGiftRules() {
  const result = currentGiftRules.map((r) => ({ ...r }));
  giftRulesContainer.querySelectorAll('input, select').forEach((inp) => {
    const idx = Number(inp.getAttribute('data-idx'));
    const field = inp.getAttribute('data-field');
    if (!result[idx] || !field) return;
    if (field === 'minCoins' || field === 'maxCoins' || field === 'amount') {
      result[idx][field] = Number(inp.value) || 1;
    } else {
      result[idx][field] = inp.value;
    }
  });
  return result;
}

document.getElementById('btn-save-settings').addEventListener('click', () => {
  const payload = {
    showGiftLegend: document.getElementById('set-showGiftLegend').checked,
    allowComment: document.getElementById('set-allowComment').checked,
    allowGift: document.getElementById('set-allowGift').checked,
    allowFollow: document.getElementById('set-allowFollow').checked,
    allowLike: document.getElementById('set-allowLike').checked,
    autoPopEnabled: document.getElementById('set-autoPopEnabled').checked,
    likesPerTrigger: Math.max(5, Number(document.getElementById('set-likesPerTrigger').value) || 25),
    autoPopIntervalSec: Math.max(0.8, Number(document.getElementById('set-autoPopIntervalSec').value) || 1.9),
    glowUpDurationSec: Math.max(3, Number(document.getElementById('set-glowUpDurationSec').value) || 5.0),
    bgmTrack: document.getElementById('set-bgmTrack').value,
    voiceStyle: document.getElementById('set-voiceStyle').value,
    bgmEnabled: document.getElementById('set-bgmEnabled').checked,
    sfxEnabled: document.getElementById('set-sfxEnabled').checked,
    voiceEnabled: document.getElementById('set-voiceEnabled').checked,
    bgmVolume: Number(document.getElementById('set-bgmVolume').value),
    sfxVolume: Number(document.getElementById('set-sfxVolume').value),
    voiceVolume: Number(document.getElementById('set-voiceVolume').value),
    giftRules: collectGiftRules()
  };
  sendWS({ type: 'update_settings', settings: payload });
  showToast('💾 Đã lưu toàn bộ cài đặt & cập nhật Bảng Quà!');
});

function applySettingsToUI(s) {
  if (!s) return;
  if (document.activeElement !== inputUsername && s.username !== undefined) inputUsername.value = s.username;
  if (document.activeElement !== inputApiKey && s.apiKey !== undefined) inputApiKey.value = s.apiKey;
  ['showGiftLegend', 'allowComment', 'allowGift', 'allowFollow', 'allowLike', 'autoPopEnabled', 'bgmEnabled', 'sfxEnabled', 'voiceEnabled'].forEach((k) => {
    const el = document.getElementById(`set-${k}`);
    if (el && s[k] !== undefined) el.checked = Boolean(s[k]);
  });
  ['likesPerTrigger', 'autoPopIntervalSec', 'glowUpDurationSec', 'bgmTrack', 'voiceStyle'].forEach((k) => {
    const el = document.getElementById(`set-${k}`);
    if (el && s[k] !== undefined && document.activeElement !== el) el.value = s[k];
  });
  ['bgmVolume', 'sfxVolume', 'voiceVolume'].forEach((k) => {
    const el = document.getElementById(`set-${k}`);
    const lblId = k === 'bgmVolume' ? 'bgm-vol-label' : k === 'sfxVolume' ? 'sfx-vol-label' : 'voice-vol-label';
    if (el && s[k] !== undefined) {
      el.value = s[k];
      document.getElementById(lblId).textContent = `${Math.round(Number(s[k]) * 100)}%`;
    }
  });
  if (s.giftRules) renderGiftRules(s.giftRules);
  if (s.currentClient) highlightClient(s.currentClient);
}

function highlightClient(cid) {
  document.querySelectorAll('.client-btn').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-client') === cid);
  });
}

function renderStatus(st) {
  if (!st) return;
  statusBanner.classList.remove('online', 'error');
  if (st.connected) {
    statusBanner.classList.add('online');
    statusBanner.textContent = `🟢 ĐANG LIVE @${st.username} | Room: ${st.roomId || '—'} | 👁️ ${st.viewerCount || 0} người xem`;
  } else if (st.connecting) {
    statusBanner.textContent = `🟡 Đang kết nối tới @${st.username}...`;
  } else if (st.error) {
    statusBanner.classList.add('error');
    statusBanner.textContent = `🔴 ${st.error}`;
  } else {
    statusBanner.textContent = `⚪ Chưa kết nối TikTok Live (bấm Test các nút quà Troll ngay bên dưới!)`;
  }
}

function renderGameState(gs) {
  if (!gs) return;
  document.getElementById('stat-pimples').textContent = gs.pimplesLeft ?? 0;
  document.getElementById('stat-clean').textContent = `${gs.cleanPercent ?? 0}%`;
  document.getElementById('stat-popped').textContent = gs.totalPopped ?? 0;
  document.getElementById('stat-glows').textContent = gs.glowUpCount ?? 0;
  if (gs.clientId) highlightClient(gs.clientId);
}

function renderLikeProgress(lp) {
  const el = document.getElementById('like-progress-badge');
  if (!el || !lp) return;
  el.textContent = `🫰 Tiến độ thả tim: ${lp.likeAccumulator || 0} / ${lp.likesPerTrigger || 25} → Phụ Spa nặn ${lp.likePopCount || 2} mụn!`;
}

function renderRankings(heroes, trolls) {
  if (trollList) {
    if (!trolls || trolls.length === 0) {
      trollList.innerHTML = '<div class="hint">Chưa có ai troll mọc mụn...</div>';
    } else {
      trollList.innerHTML = trolls.map((t, idx) => `
        <div class="donor-item ${idx === 0 ? 'top1' : ''}">
          <span>${idx === 0 ? '😈' : `#${idx + 1}`} <strong>${escapeHtml(t.nickname)}</strong></span>
          <span style="color:#fb7185; font-weight:800;">+${t.score} mụn (${t.coins} xu)</span>
        </div>
      `).join('');
    }
  }
  if (spaList) {
    if (!heroes || heroes.length === 0) {
      spaList.innerHTML = '<div class="hint">Chưa có ai phụ nặn mụn...</div>';
    } else {
      spaList.innerHTML = heroes.map((h, idx) => `
        <div class="donor-item ${idx === 0 ? 'top1' : ''}">
          <span>${idx === 0 ? '🫧' : `#${idx + 1}`} <strong>${escapeHtml(h.nickname)}</strong></span>
          <span style="color:#5eead4; font-weight:800;">Phụ nặn ${h.score} mụn</span>
        </div>
      `).join('');
    }
  }
}

function appendLog(entry) {
  const div = document.createElement('div');
  div.className = `log-entry ${entry.level || ''}`;
  div.textContent = `[${entry.time}] ${entry.text}`;
  logBox.prepend(div);
  while (logBox.children.length > 90) logBox.lastChild.remove();
}

function connectWS() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${proto}//${location.host}`);

  ws.addEventListener('message', (evt) => {
    try {
      const msg = JSON.parse(evt.data);
      if (msg.type === 'init') {
        renderStatus(msg.status);
        applySettingsToUI(msg.settings);
        renderGameState(msg.gameState);
        renderRankings(msg.topSpaHeroes, msg.topTrolls);
        renderLikeProgress(msg.likeProgress);
        logBox.innerHTML = '';
        (msg.logs || []).slice().reverse().forEach(appendLog);
      } else if (msg.type === 'status') {
        renderStatus(msg.status);
      } else if (msg.type === 'settings') {
        applySettingsToUI(msg.settings);
      } else if (msg.type === 'game_state') {
        renderGameState(msg.gameState);
      } else if (msg.type === 'feed_update') {
        renderRankings(msg.topSpaHeroes, msg.topTrolls);
      } else if (msg.type === 'like_progress') {
        renderLikeProgress(msg);
      } else if (msg.type === 'log' && msg.entry) {
        appendLog(msg.entry);
      }
    } catch (e) {
      console.warn('Control WS parse error:', e);
    }
  });

  ws.addEventListener('close', () => {
    statusBanner.classList.remove('online');
    statusBanner.classList.add('error');
    statusBanner.textContent = '🔴 Mất kết nối tới server local — đang tự nối lại...';
    setTimeout(connectWS, 1500);
  });
}

connectWS();

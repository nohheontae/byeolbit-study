/* 별빛 학습지 — 앱 업데이트 (라이브 업데이트 + APK 업데이트 알림) */
'use strict';

/* =====================================================================
   21. 앱 업데이트 (APK 로 설치한 앱에서만)
   - 앱을 켜면 GitHub Pages 의 update/latest.json 을 확인합니다 (자동 설치는 하지 않음, 버튼을 눌러야 적용)
   - 라이브 업데이트: 화면·문제·게임 등 웹 부분만 바뀐 새 버전을 내려받아 바로 적용 (학습 기록은 그대로)
   - APK 업데이트 알림: 앱 뼈대(플러그인 등)가 바뀌어 새 APK 가 필요하면 내려받기 링크와 설치 안내
   - latest.json = { version, notes, bundle: { url, minNativeBuild }, native: { build, version, apkUrl, notes } }
   - 업데이트가 깨져 앱이 시작되지 않으면 플러그인이 직전 버전으로 자동 복구 (notifyAppReady 를 못 받으면)
   ===================================================================== */
const APP_VERSION = '1.8.4';               // 이 웹 버전 (tools/release.js 가 배포할 때 올림)
const UPDATE_FEED = 'https://nohheontae.github.io/byeolbit-study/update/latest.json';
const UPDATE_CHECK_DELAY_MS = 3000;        // 앱을 켠 뒤 확인까지 기다리는 시간
const UPDATE_TIMEOUT_MS = 8000;            // 인터넷이 느리거나 없을 때 포기하는 시간

// ① 업데이트 플러그인에 "정상 시작" 알림 — 다른 무엇보다 먼저 (못 받으면 직전 버전으로 되돌아감)
(() => { const u = nativePlugin('CapacitorUpdater'); if (u) u.notifyAppReady().catch((e) => console.warn('[update] notifyAppReady', e)); })();

const verParts = (v) => String(v || '0').split('.').map((n) => parseInt(n, 10) || 0);
function versionGreater(a, b) {
  const x = verParts(a), y = verParts(b);
  for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); }
  return false;
}
/* 어떤 업데이트를 보여 줄지 결정 → { kind: 'apk' | 'live', ... } 또는 null
   - 새 APK(설치 번호가 더 큼)가 있으면 APK 업데이트 우선 (새 웹 버전이 새 앱 뼈대를 요구할 때도)
   - 아니면 지금보다 새 웹 버전이 있고, 지금 앱 뼈대로 돌릴 수 있으면 라이브 업데이트 */
function decideUpdate(feed, { appVersion, nativeBuild }) {
  if (!feed || typeof feed !== 'object') return null;
  const native = feed.native || {}, bundle = feed.bundle || {};
  if (Number(native.build) > nativeBuild && native.apkUrl) return { kind: 'apk', version: native.version || feed.version, notes: native.notes || feed.notes || '', url: native.apkUrl };
  // 라이브 업데이트는 체크섬(zip 의 SHA-256)이 있어야만 — 받은 파일이 올린 파일과 똑같은지 플러그인이 확인
  if (versionGreater(feed.version, appVersion) && bundle.url && /^[0-9a-f]{64}$/i.test(bundle.checksum || '') && Number(bundle.minNativeBuild || 0) <= nativeBuild) {
    return { kind: 'live', version: feed.version, notes: feed.notes || '', url: bundle.url, checksum: bundle.checksum };
  }
  return null;
}
async function fetchUpdateFeed() {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), UPDATE_TIMEOUT_MS);
  try {
    const res = await fetch(`${UPDATE_FEED}?t=${Date.now()}`, { cache: 'no-store', signal: ctl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally { clearTimeout(timer); }
}
async function nativeBuildNumber() {
  const app = nativePlugin('App');
  if (!app) return 0;
  try { return Number((await app.getInfo()).build) || 0; } catch (e) { return 0; }
}

/* ---------- 화면: 아래쪽 업데이트 알림줄 ---------- */
const dismissKey = (u) => `byeolbit-update-later-${u.kind}-${u.version}`;
function hideUpdateBar() { const el = $('#updBar'); if (el) el.remove(); }
function showUpdateBar(u) {
  hideUpdateBar();
  const bar = document.createElement('div');
  bar.id = 'updBar'; bar.className = 'upd-bar'; bar.setAttribute('role', 'status');
  const title = u.kind === 'apk' ? `📲 새 앱 ${esc(u.version)}이 나왔어요` : `✨ 새 버전 ${esc(u.version)}이 있어요`;
  bar.innerHTML = `<div class="upd-text"><b>${title}</b>${u.notes ? `<small>${esc(u.notes)}</small>` : ''}<small>학습 기록과 저금통은 그대로 남아요.</small></div>
    <div class="upd-btns"><button class="bigbtn sm" data-upd="go">${u.kind === 'apk' ? '새 앱 받기' : '지금 업데이트'}</button><button class="ibtn soft" data-upd="later">나중에</button></div>`;
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-upd]'); if (!b) return;
    if (b.dataset.upd === 'later') { try { sessionStorage.setItem(dismissKey(u), '1'); } catch (err) { /* 저장 못 해도 닫기는 됨 */ } hideUpdateBar(); return; }
    if (u.kind === 'live') applyLiveUpdate(u, b); else openApkUpdate(u);
  });
  document.body.appendChild(bar);
}
async function applyLiveUpdate(u, btn) {
  const updater = nativePlugin('CapacitorUpdater');
  if (!updater) return;
  btn.disabled = true; btn.textContent = '⏳ 내려받는 중… (와이파이 권장)';
  try {
    const bundle = await updater.download({ url: u.url, version: u.version, checksum: u.checksum });
    btn.textContent = '✅ 적용하는 중…';
    await updater.set({ id: bundle.id }); // 새 버전으로 앱이 다시 시작됨
  } catch (e) {
    console.warn('[update] live update failed', e);
    btn.disabled = false; btn.textContent = '다시 시도';
    toast('업데이트를 내려받지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');
  }
}
function openApkUpdate(u) {
  // 앱 밖의 주소는 Capacitor 가 기기 브라우저로 넘겨 줌 (앱 화면은 그대로) → 브라우저가 APK 를 내려받음
  window.location.href = u.url;
  showAlert({
    icon: '📲', title: '새 앱 설치 방법',
    msg: '1. 내려받기가 끝나면 알림(또는 내 파일 → 다운로드)에서 APK 파일을 눌러요.\n2. "업데이트"를 누르면 끝! 앱을 지우지 마세요.\n3. 처음이라면 "이 출처 허용"을 켜 달라는 화면이 나올 수 있어요.',
    detail: '덮어서 업데이트하면 학습 기록과 저금통은 그대로 남아요. 걱정되면 먼저 저금통 → 기록 백업·복원으로 백업해 두세요.',
  });
}

/* ---------- 확인하기 (앱 시작 시 자동 · 홈의 '업데이트 확인' 버튼) ---------- */
async function checkForUpdates({ manual = false } = {}) {
  if (!nativePlugin('CapacitorUpdater')) {
    if (manual) toast('웹으로 열었을 때는 열 때마다 자동으로 최신 버전이 돼요.');
    return null;
  }
  let feed;
  try { feed = await fetchUpdateFeed(); } catch (e) {
    if (manual) toast('업데이트를 확인하지 못했어요. 인터넷에 연결된 뒤 다시 눌러 주세요.');
    return null;
  }
  const u = decideUpdate(feed, { appVersion: APP_VERSION, nativeBuild: await nativeBuildNumber() });
  if (!u) { if (manual) toast(`✅ 지금이 최신 버전이에요 (버전 ${APP_VERSION})`); return null; }
  let later = false;
  try { later = !manual && sessionStorage.getItem(dismissKey(u)) === '1'; } catch (e) { later = false; }
  if (!later) showUpdateBar(u);
  return u;
}
const versionLineHTML = () => `<p class="foot ver-line">버전 ${esc(APP_VERSION)} · <button class="linkbtn" id="updCheck">🔄 업데이트 확인</button> · <button class="linkbtn" data-act="guide">📖 사용법</button></p>`;
if (nativePlugin('CapacitorUpdater')) setTimeout(() => { checkForUpdates(); }, UPDATE_CHECK_DELAY_MS);

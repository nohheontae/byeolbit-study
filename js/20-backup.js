/* 별빛 학습지 — 기록 백업 · 복원 (저금통의 부모님 비밀번호로 보호) */
'use strict';

/* =====================================================================
   20. 기록 백업 · 복원
   - 백업: 전체 기록(S.save: 학습 기록·도감·진도·오답노트·저금통)을 JSON 파일 하나로 저장
       · 앱(APK): 내 파일 → 문서(Documents) 폴더에 저장 + 공유 창(카카오톡 나에게·드라이브 등)
       · 웹: 파일 다운로드
   - 복원: 백업 파일을 골라 내용 요약을 확인한 뒤 바꿈. 바꾸기 직전 기록은 자동 보관 → 한 번 되돌리기 가능
   - 파일 형식: { app, format, exportedAt, summary, data, check }  (check = data 의 해시, 손상·수정 확인용)
   ===================================================================== */
const BACKUP_APP = 'byeolbit-study';
const BACKUP_FORMAT = 1;
const BACKUP_UNDO_KEY = `${STORE_KEY}-before-restore`;
const nativePlugin = (name) => {
  const C = window.Capacitor;
  return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins[name] ? C.Plugins[name] : null;
};

// 사람이 알아보기 쉬운 기록 요약 (복원 전에 보여 줌)
function backupSummary(data) {
  const dex = data.dex && typeof data.dex === 'object' ? Object.keys(data.dex).length : 0;
  const piggy = data.piggy || {};
  const days = Object.keys(data.log || {}).sort();
  const passed = Object.values(data.course || {}).reduce((n, c) => n + Object.keys((c && c.done) || {}).length, 0);
  return {
    stars: Number(data.stars) || 0, dex, passed,
    balance: Number(piggy.balance) || 0, totalEarned: Number(piggy.totalEarned) || 0,
    lastStudy: days.length ? days[days.length - 1] : null,
    wrongs: Array.isArray(data.wrongs) ? data.wrongs.filter((w) => w && !w.done).length : 0,
  };
}
const summaryText = (s) => [
  `💰 저금통 ${won(s.balance)} (누적 ${won(s.totalEarned)})`,
  `⭐ 별 ${s.stars}개 · 📒 도감 ${s.dex}/${MONSTERS.length}마리`,
  `🗺️ 통과한 단원 ${s.passed}개 · 📕 다시 풀 오답 ${s.wrongs}개`,
  `📅 마지막 학습일 ${s.lastStudy || '기록 없음'}`,
].join('\n');

function buildBackup() {
  const data = S.save, text = JSON.stringify(data);
  return { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: new Date().toISOString(), summary: backupSummary(data), data, check: hashStr(text) };
}
const backupFileName = () => {
  const d = new Date(), p = (n) => String(n).padStart(2, '0');
  return `byeolbit-backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`;
};

/* 백업 파일 만들기 → { where } 또는 예외 */
async function saveBackupFile() {
  const json = JSON.stringify(buildBackup(), null, 1), name = backupFileName();
  const fs = nativePlugin('Filesystem'), share = nativePlugin('Share');
  if (fs) {
    let where = '';
    try { // 내 파일 → 문서 폴더 (태블릿에 남는 사본)
      await fs.writeFile({ path: `별빛학습지/${name}`, data: json, directory: 'DOCUMENTS', encoding: 'utf8', recursive: true });
      where = `내 파일 → 문서 → 별빛학습지 → ${name}`;
    } catch (e) { console.warn('[backup] 문서 폴더 저장 실패', e); }
    // 공유 창: 카카오톡 나에게 보내기·구글 드라이브 등으로 다른 곳에도 보관
    const tmp = await fs.writeFile({ path: name, data: json, directory: 'CACHE', encoding: 'utf8' });
    if (share) {
      try { await share.share({ title: '별빛 학습지 기록 백업', text: '별빛 학습지 기록 백업 파일이에요. 안전한 곳에 보관해 주세요.', url: tmp.uri, dialogTitle: '백업 파일 보관하기' }); }
      catch (e) { if (!where) throw e; } // 공유 창을 닫은 경우는 문서 폴더 저장만으로 충분
    } else if (!where) throw new Error('파일을 저장할 수 없어요');
    return { where: where || '공유 창에서 고른 곳' };
  }
  const blob = new Blob([json], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return { where: `다운로드 폴더 → ${name}` };
}

/* 백업 파일 내용 확인 → { ok, backup, error } */
function parseBackup(text) {
  let b;
  try { b = JSON.parse(text); } catch (e) { return { ok: false, error: '백업 파일을 읽을 수 없어요. 별빛 학습지에서 만든 .json 파일인지 확인해 주세요.' }; }
  if (!b || b.app !== BACKUP_APP || !b.data || typeof b.data !== 'object') return { ok: false, error: '별빛 학습지 백업 파일이 아니에요.' };
  if (b.format > BACKUP_FORMAT) return { ok: false, error: '더 새 버전의 앱에서 만든 백업이에요. 앱을 먼저 업데이트해 주세요.' };
  if (hashStr(JSON.stringify(b.data)) !== b.check) return { ok: false, error: '백업 파일이 손상되었거나 바뀌었어요. 다른 백업 파일을 골라 주세요.' };
  return { ok: true, backup: b };
}
// 기록 바꾸기: 지금 기록은 되돌리기용으로 보관한 뒤, 백업 데이터를 저장하고 앱을 다시 시작
function applyBackupData(data) {
  try { localStorage.setItem(BACKUP_UNDO_KEY, JSON.stringify({ savedAt: new Date().toISOString(), data: S.save })); } catch (e) { /* 보관 실패해도 복원은 진행 */ }
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
  location.reload();
}
const undoBackupInfo = () => { try { const u = JSON.parse(localStorage.getItem(BACKUP_UNDO_KEY) || 'null'); return u && u.data ? u : null; } catch (e) { return null; } };
function undoRestore() {
  const u = undoBackupInfo(); if (!u) return;
  localStorage.setItem(STORE_KEY, JSON.stringify(u.data));
  localStorage.removeItem(BACKUP_UNDO_KEY);
  location.reload();
}

// 파일 고르기 → 확인 창 → 복원
function pickBackupFile() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json,text/plain';
  input.addEventListener('change', () => {
    const file = input.files && input.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = parseBackup(String(reader.result || ''));
      if (!res.ok) { showAlert({ icon: '⚠️', title: '복원할 수 없어요', msg: res.error }); return; }
      const b = res.backup, made = new Date(b.exportedAt);
      showAlert({
        icon: '📥', title: '이 백업으로 바꿀까요?',
        msg: `백업한 날: ${isNaN(made) ? '알 수 없음' : made.toLocaleString('ko-KR')}\n${summaryText(backupSummary(b.data))}`,
        detail: `지금 기록 → ${summaryText(backupSummary(S.save)).split('\n')[0]}\n지금 기록은 자동으로 보관돼서, 바꾼 뒤에도 한 번 되돌릴 수 있어요.`,
        buttons: [{ label: '네, 이 백업으로 바꾸기', primary: true, onClick: () => applyBackupData(b.data) }, { label: '취소' }],
      });
    };
    reader.onerror = () => showAlert({ icon: '⚠️', title: '파일을 열 수 없어요', msg: '다른 백업 파일을 골라 주세요.' });
    reader.readAsText(file);
  });
  input.click();
}

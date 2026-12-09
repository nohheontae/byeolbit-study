/* 별빛 학습지 — 저장(localStorage) & 상태 */
'use strict';

/* =====================================================================
   3. 저장 & 상태
   ===================================================================== */
const STORE_KEY = 'byeolbit-study-v1';
// 도감 기록: dex = { [몬스터id]: { count: 포획 횟수, first: 'YYYY-MM-DD' | null, stage: 1~3 } }
function parseDex(d) {
  const dex = {};
  if (d.dex && typeof d.dex === 'object') {
    MONSTERS.forEach((m) => {
      const v = d.dex[m.id];
      if (v && typeof v === 'object') dex[m.id] = { count: Math.max(1, Number(v.count) || 1), first: typeof v.first === 'string' ? v.first : null, stage: Number.isInteger(v.stage) && v.stage >= 1 && v.stage <= MAX_STAGE ? v.stage : 1 };
    });
  }
  // 1단계 저장 형식(caught 배열) 이전
  if (Array.isArray(d.caught)) d.caught.forEach((id) => { if (!dex[id] && MONSTERS.some((m) => m.id === id)) dex[id] = { count: 1, first: null, stage: 1 }; });
  return dex;
}
/* 예전에 저장된 오답을 지금 문제 형식으로 바꿔 줌
   - 영어 '소리로 그림 찾기': 그림만 있던 보기 → '그림 + 영어 단어' (그림 이름이 여러 가지로 읽혀 헷갈리던 문제) */
const OLD_SOUND_PICTURE = /^'(.+?)' 소리로 시작하는 그림은 무엇일까요\?$/;
function upgradeWrongNote(w) {
  const m = String(w.q.q).match(OLD_SOUND_PICTURE);
  if (!m || typeof E1_W === 'undefined') return w;
  const wordOf = Object.fromEntries(Object.values(E1_W).flat().map(([e, word]) => [e, word]));
  const label = (e) => (wordOf[e] ? `${e} ${wordOf[e]}` : e);
  if (!w.q.ch.every((c) => wordOf[c])) return w;
  return { ...w, picked: label(w.picked), q: { ...w.q, q: `영어 이름이 '${m[1]}' 소리로 시작하는 그림은 무엇일까요?`, ch: w.q.ch.map(label), a: label(w.q.a) } };
}
function loadSave() {
  const empty = { stars: 0, balls: 0, dex: {}, best: {}, muted: false, grade: 1, log: {}, wrongs: [], prefs: {}, gold: 0, badges: {}, missionDays: [], focusBest: {}, perfects: 0, mastery: {}, piggy: emptyPiggy(), course: {}, typeCaps: {}, cardLog: {} };
  try {
    const d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (!d || typeof d !== 'object') return empty;
    return migrateCourseFromSem1(migrateKor1Course({
      stars: Math.max(0, Number(d.stars) || 0), balls: Math.max(0, Number(d.balls) || 0),
      dex: parseDex(d),
      best: d.best && typeof d.best === 'object' ? d.best : {},
      muted: !!d.muted, grade: [1, 2, 3, 4, 5, 6].includes(d.grade) ? d.grade : 1,
      log: d.log && typeof d.log === 'object' ? d.log : {},
      wrongs: Array.isArray(d.wrongs) ? d.wrongs.filter((w) => w && w.id && w.q && w.q.q && Array.isArray(w.q.ch) && w.q.a != null).map(upgradeWrongNote) : [],
      prefs: d.prefs && typeof d.prefs === 'object' ? d.prefs : {},
      gold: Math.max(0, Number(d.gold) || 0),
      badges: d.badges && typeof d.badges === 'object' ? d.badges : {},
      missionDays: Array.isArray(d.missionDays) ? d.missionDays.filter((x) => typeof x === 'string') : [],
      focusBest: d.focusBest && typeof d.focusBest === 'object' ? d.focusBest : {},
      perfects: Math.max(0, Number(d.perfects) || 0),
      mastery: d.mastery && typeof d.mastery === 'object' ? d.mastery : {},
      piggy: parsePiggy(d.piggy),
      course: parseCourse(d.course),
      typeCaps: parseTypeCaps(d.typeCaps),
      cardLog: parseCardLog(d.cardLog),
    }));
  } catch (e) { return empty; }
}
/* ---------- 1학기 1단원부터 공부하도록 되돌리기 (2026-12) ----------
   예전에는 과목을 처음 열면 '지금 학기'의 첫 단원부터 시작하고, 그 앞 학기 단원은 모두
   '배운 단원'으로 인정했습니다. 그래서 겨울에 처음 연 과목은 1학기 전체가 복습용으로 잠겼어요.
   이제는 1학기 1단원부터 공부하게 바꾸면서, 이미 저장된 진도도 다음 규칙으로 풀어 줍니다.
   - 통과(done) 기록은 그대로 둡니다
   - '배운 단원'(assumed)은 마지막 통과 단원보다 앞인 것과 '핵심 개념 모음'(sem 0)만 남깁니다
     (아이가 직접 '여기부터 시작'으로 건너뛴 앞 단원은 그대로 인정)
   - 지금 단원(cur)은 아직 통과하지도, 인정받지도 않은 첫 단원으로 옮깁니다
   - 한 번만 적용하고 prefs.courseFromSem1 에 표시합니다 */
function migrateCourseFromSem1(save) {
  if (save.prefs.courseFromSem1) return save;
  const prefs = { ...save.prefs, courseFromSem1: true };
  const course = Object.fromEntries(Object.entries(save.course).map(([ck, st]) => {
    const list = (COURSE[ck] || []).filter((u) => isUnitReady(u.key));
    if (!list.length) return [ck, st];
    const lastDone = list.reduce((at, u, i) => (st.done[u.key] ? i : at), -1);
    const assumed = Object.fromEntries(list.filter((u, i) => st.assumed[u.key] && (i < lastDone || u.sem === 0)).map((u) => [u.key, true]));
    const open = list.find((u) => !st.done[u.key] && !assumed[u.key]);
    return [ck, { cur: open ? open.key : st.cur, done: st.done, assumed }];
  }));
  return { ...save, prefs, course };
}
/* ---------- 1학년 국어 2022 개정 교과서 단원 교체 (2026-12) ----------
   단원이 19개에서 16개로 줄고 번호도 달라져, 예전 번호로 저장된 진도를 새 번호로 옮겨 줍니다.
   - 통과(done): 새 단원에 들어간 예전 단원을 모두 통과했을 때만 통과로 인정 (날짜는 가장 나중 날짜)
   - 지금 단원(cur): 아이가 가 있던 자리와 가장 가까운 새 단원
   - 그 앞 단원은 '배운 단원'으로 두어 복습 문제로만 나옵니다
   - 한 번만 적용하고 prefs.kor1Ed2022 에 표시합니다 */
const KOR1_OLD_ORDER = [...Array(9)].map((_, i) => `1-kor-1-${i + 1}`).concat([...Array(10)].map((_, i) => `1-kor-2-${i + 1}`));
const KOR1_NEW_ORDER = [...Array(8)].map((_, i) => `1-kor-1-${i + 1}`).concat([...Array(8)].map((_, i) => `1-kor-2-${i + 1}`));
// 예전 단원 → 그 내용이 들어간 새 단원
const KOR1_MOVED = {
  '1-kor-1-1': '1-kor-1-1', '1-kor-1-2': '1-kor-1-1', '1-kor-1-3': '1-kor-1-1', '1-kor-1-4': '1-kor-1-2',
  '1-kor-1-5': '1-kor-1-6', '1-kor-1-6': '1-kor-1-3', '1-kor-1-7': '1-kor-1-8', '1-kor-1-8': '1-kor-1-7', '1-kor-1-9': '1-kor-2-3',
  '1-kor-2-1': '1-kor-2-1', '1-kor-2-2': '1-kor-2-2', '1-kor-2-3': '1-kor-2-3', '1-kor-2-4': '1-kor-2-4', '1-kor-2-5': '1-kor-2-5',
  '1-kor-2-6': '1-kor-2-1', '1-kor-2-7': '1-kor-2-7', '1-kor-2-8': '1-kor-2-6', '1-kor-2-9': '1-kor-2-3', '1-kor-2-10': '1-kor-2-8',
};
// 진도 위치는 교과서 순서를 따라감 (그림일기·겪은 일은 내용이 뒤 학기로 옮겨 갔지만 공부한 자리는 그대로 두기)
const KOR1_PLACE = { ...KOR1_MOVED, '1-kor-1-9': '1-kor-1-8', '1-kor-2-9': '1-kor-2-7' };
function migrateKor1Course(save) {
  if (save.prefs.kor1Ed2022) return save;
  const prefs = { ...save.prefs, kor1Ed2022: true };
  const st = save.course['1-kor'];
  if (!st) return { ...save, prefs };
  // 새 단원마다, 그 안에 들어간 예전 단원을 모두 통과했으면 통과로 인정
  const done = {};
  KOR1_NEW_ORDER.forEach((nk) => {
    const from = KOR1_OLD_ORDER.filter((ok) => KOR1_MOVED[ok] === nk);
    if (from.length && from.every((ok) => st.done[ok])) done[nk] = from.map((ok) => st.done[ok]).sort().pop();
  });
  // 아이가 가 있던 가장 뒤 자리 → 새 단원 목록에서의 자리
  const reached = KOR1_OLD_ORDER.filter((ok) => st.done[ok] || st.assumed[ok] || st.cur === ok).pop();
  const curIdx = reached ? KOR1_NEW_ORDER.indexOf(KOR1_PLACE[reached]) : -1;
  // 앞 단원은 '배운 단원'으로. 다만 예전에 없던 새 단원은 한 번도 본 적이 없으니 그대로 공부하게 둡니다
  const isNew = (nk) => !KOR1_OLD_ORDER.some((ok) => KOR1_MOVED[ok] === nk);
  const assumed = {};
  KOR1_NEW_ORDER.slice(0, Math.max(0, curIdx)).forEach((nk) => { if (!done[nk] && !isNew(nk)) assumed[nk] = true; });
  // 지금 단원: 가 있던 자리까지 중에서 아직 공부하지 않은 첫 단원 (새로 생긴 앞 단원부터 공부하게)
  const upto = KOR1_NEW_ORDER.slice(0, Math.max(0, curIdx) + 1);
  const cur = upto.find((nk) => !done[nk] && !assumed[nk]) || KOR1_NEW_ORDER[curIdx];
  return { ...save, prefs, course: { ...save.course, '1-kor': { cur: curIdx >= 0 ? cur : null, done, assumed } } };
}
/* ---------- 🐷 용돈 저금통 저장 형식 (loadSave보다 먼저 쓰이므로 함수 선언으로 둡니다) ----------
   piggy = { balance, totalEarned, totalPaid, goalName, goalAmount, pinHash,
             ledger: [{ id, ts(밀리초), date:'YYYY-MM-DD', type:'earn'|'payout', amount, missionId?, title, memo? }] } */
// 타입 캡슐: typeCaps = { '불꽃 타입': 개수, ... } (몬스터 타입 이름이 열쇠)
function parseTypeCaps(t) {
  if (!t || typeof t !== 'object') return {};
  return Object.fromEntries(Object.entries(t).filter(([type, n]) => MONSTER_TYPES.includes(type) && Number.isInteger(n) && n > 0));
}
/* ---------- 🔎 궁금해요 카드 열람 기록 ----------
   cardLog = { '2026-12-09': { v: 열어 본 횟수, o: 알겠어요, x: 아직 몰라요 } }
   시범 기간에 이 기능이 실제로 쓰였는지 보려고만 셉니다. 아이에게는 보이지 않아요. */
function parseCardLog(c) {
  if (!c || typeof c !== 'object') return {};
  const day = /^\d{4}-\d{2}-\d{2}$/;
  const num = (n) => (Number.isInteger(n) && n > 0 ? n : 0);
  return Object.fromEntries(Object.entries(c)
    .filter(([d, v]) => day.test(d) && v && typeof v === 'object')
    .map(([d, v]) => [d, { v: num(v.v), o: num(v.o), x: num(v.x) }]));
}
/* ---------- 🗺️ 진도 기록 ----------
   course = { '1-math': { cur: 지금 공부할 단원 키, done: { 단원키: 통과한 날 }, assumed: { 단원키: true(이전 학기라 배운 것으로 인정) } } } */
function parseCourse(c) {
  if (!c || typeof c !== 'object') return {};
  const day = /^\d{4}-\d{2}-\d{2}$/;
  return Object.fromEntries(Object.entries(c).filter(([, v]) => v && typeof v === 'object').map(([ck, v]) => [ck, {
    cur: typeof v.cur === 'string' ? v.cur : null,
    done: Object.fromEntries(Object.entries(v.done || {}).filter(([, d]) => day.test(String(d)))),
    assumed: Object.fromEntries(Object.entries(v.assumed || {}).filter(([, a]) => a === true)),
  }]));
}
function piggyPinHash(pin) { return hashStr(`byeolbit-piggy:${pin}`); }
/* ---------- 🔑 비밀번호를 잊었을 때 되찾기 ----------
   recovery = { q: 부모님이 쓴 질문(그대로 보여 줘야 해서 평문), aHash: 답, codeHash: 복구 코드,
                codeMadeAt: 코드 만든 날, fails: 연속 실패 횟수, lockUntil: 잠금 풀리는 시각(밀리초) }
   ※ 답과 코드는 되돌릴 수 없게 바꿔 저장하지만, 비밀번호와 마찬가지로 '아이의 실수를 막는 잠금'
     수준입니다. 이 기기에만 저장되고 금융 수준의 보안 장치는 아닙니다. */
const RECOVERY_CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 헷갈리는 0·O·1·I·L 은 뺐어요
const RECOVERY_MAX_FAILS = 5;         // 이 횟수만큼 연속으로 틀리면
const RECOVERY_LOCK_MS = 10 * 60000;  // 10분 동안 되찾기를 쉬게 합니다
const normalizeAnswer = (a) => String(a == null ? '' : a).trim().toLowerCase().replace(/\s+/g, '');
const normalizeCode = (c) => String(c == null ? '' : c).toUpperCase().replace(/[^A-Z0-9]/g, '');
function piggyAnswerHash(a) { return hashStr(`byeolbit-recovery-answer:${normalizeAnswer(a)}`); }
function piggyCodeHash(c) { return hashStr(`byeolbit-recovery-code:${normalizeCode(c)}`); }
function makeRecoveryCode() {
  const n = 8;
  let v = new Uint32Array(n);
  if (self.crypto && self.crypto.getRandomValues) self.crypto.getRandomValues(v);
  else v = Uint32Array.from({ length: n }, () => Math.floor(Math.random() * 4294967296));
  const s = Array.from(v, (x) => RECOVERY_CODE_CHARS[x % RECOVERY_CODE_CHARS.length]).join('');
  return `${s.slice(0, 4)}-${s.slice(4)}`;
}
function emptyRecovery() { return { q: '', aHash: '', codeHash: '', codeMadeAt: '', fails: 0, lockUntil: 0 }; }
function parseRecovery(r) {
  const e = emptyRecovery();
  if (!r || typeof r !== 'object') return e;
  const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
  const num = (v) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.round(Number(v)) : 0);
  return {
    q: str(r.q, 40).trim(), aHash: str(r.aHash, 24), codeHash: str(r.codeHash, 24),
    codeMadeAt: /^\d{4}-\d{2}-\d{2}$/.test(String(r.codeMadeAt)) ? r.codeMadeAt : '',
    fails: Math.min(num(r.fails), RECOVERY_MAX_FAILS), lockUntil: num(r.lockUntil),
  };
}
// 되찾을 방법을 하나라도 마련해 두었는지
const hasRecovery = (p) => !!(p.recovery && (p.recovery.aHash || p.recovery.codeHash));
function emptyPiggy() { return { balance: 0, totalEarned: 0, totalPaid: 0, goalName: '갖고 싶은 선물', goalAmount: 5000, pinHash: piggyPinHash('0000'), ledger: [], recovery: emptyRecovery() }; }
function parsePiggy(p) {
  const e = emptyPiggy();
  if (!p || typeof p !== 'object') return e;
  const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.round(Number(v)) : d);
  return {
    balance: num(p.balance, 0), totalEarned: num(p.totalEarned, 0), totalPaid: num(p.totalPaid, 0),
    goalName: typeof p.goalName === 'string' && p.goalName.trim() ? p.goalName.trim().slice(0, 20) : e.goalName,
    goalAmount: num(p.goalAmount, 0) >= 1000 ? num(p.goalAmount, 5000) : e.goalAmount,
    pinHash: typeof p.pinHash === 'string' && p.pinHash ? p.pinHash : e.pinHash,
    ledger: Array.isArray(p.ledger) ? p.ledger.filter((x) => x && ['earn', 'payout'].includes(x.type) && Number(x.amount) > 0 && /^\d{4}-\d{2}-\d{2}$/.test(String(x.date))) : [],
    recovery: parseRecovery(p.recovery),
  };
}
const S = { save: loadSave(), lesson: null, onMute: null };
S.grade = S.save.grade;
function persist() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S.save)); } catch (e) { /* 저장소를 쓸 수 없는 환경: 진행은 계속됨 */ } }
function bump(el) { if (!el) return; el.classList.add('bump'); setTimeout(() => el.classList.remove('bump'), 250); }
function addStars(n) {
  S.save = { ...S.save, stars: S.save.stars + n }; persist();
  if (n > 0) updateLog((l) => ({ ...l, stars: l.stars + n }));
  const el = $('#starCount'); if (el) { el.textContent = S.save.stars; bump(el.parentElement); }
}
function addBalls(n) {
  S.save = { ...S.save, balls: S.save.balls + n }; persist();
  if (n > 0) updateLog((l) => ({ ...l, balls: l.balls + n }));
  const el = $('#ballCount'); if (el) { el.textContent = S.save.balls; bump(el.parentElement); }
}

/* ---------- 날짜별 학습 기록 (리포트용, 최근 30일 보관) ----------
   log = { 'YYYY-MM-DD': { solved, correct, stars, balls, hints, caught:[id], units: { '3-math': { solved, correct, wrong, hints } } } } */
const LOG_KEEP_DAYS = 30;
const emptyDay = () => ({ solved: 0, correct: 0, stars: 0, balls: 0, hints: 0, caught: [], units: {}, huntClears: 0, memClears: 0, tests: 0, challenges: 0, reviewed: 0, missions: null, claimed: [], notified: [] });
const dayLog = (date) => ({ ...emptyDay(), ...(S.save.log[date] || {}) });
function updateLog(fn) {
  const d = todayStr();
  const days = Object.keys({ ...S.save.log, [d]: 1 }).sort().slice(-LOG_KEEP_DAYS);
  const next = Object.fromEntries(days.map((k) => [k, k === d ? fn(dayLog(d)) : S.save.log[k]]));
  S.save = { ...S.save, log: next };
  persist();
  checkMissions(); // 오늘의 미션 달성 · 배지 확인
}
const bumpDay = (field) => updateLog((l) => ({ ...l, [field]: (l[field] || 0) + 1 }));
const unitLog = (l, key) => ({ solved: 0, correct: 0, wrong: 0, hints: 0, ...(l.units[key] || {}) });
// 문제 하나의 결과 기록: 날짜별 리포트 + (문제 레코드가 있으면) 적응형 엔진의 개념별 기록
// 반환값: 적응형 판단 { change(난이도 변화 -1/0/1), needsBasics(기초 문제 필요), slow } 또는 null
function logSolved(key, ok, q = null, { hinted = false, ms = null } = {}) {
  updateLog((l) => {
    const u = unitLog(l, key);
    return { ...l, solved: l.solved + 1, correct: l.correct + (ok ? 1 : 0), units: { ...l.units, [key]: { ...u, solved: u.solved + 1, correct: u.correct + (ok ? 1 : 0), wrong: u.wrong + (ok ? 0 : 1) } } };
  });
  return q ? Adaptive.record(q, { ok, hinted, ms }) : null;
}
// 오답노트에 저장된 문제(평범한 객체)를 개념 정보가 있는 문제로 되살리기 (예전에 저장된 오답도 개념 자동 분류)
function noteQuestion(w) {
  const tag = w.q.tag || inferConcept(w.key, w.q).tag;
  return { ...w.q, conceptTag: tag, difficulty: w.q.diff || 2, unit: w.q.unit || w.key };
}
function logHint(key) {
  updateLog((l) => { const u = unitLog(l, key); return { ...l, hints: l.hints + 1, units: { ...l.units, [key]: { ...u, hints: u.hints + 1 } } }; });
}
function streakDays() {
  let n = 0;
  const d = new Date();
  if (!(dayLog(todayStr()).solved > 0)) d.setDate(d.getDate() - 1); // 오늘 아직 안 했으면 어제부터 셈
  for (;;) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!(dayLog(k).solved > 0)) return n;
    n++; d.setDate(d.getDate() - 1);
  }
}

/* ---------- 오답노트: 틀린 문제를 모아 두고 다시 풀기 ---------- */
const WRONG_MAX = 200;
const pendingWrongs = () => S.save.wrongs.filter((w) => !w.done);
function addWrongNote(key, q, picked) {
  const id = `${key}|${qid(q)}`;
  const prev = S.save.wrongs.find((w) => w.id === id);
  const entry = prev
    ? { ...prev, count: prev.count + 1, picked: String(picked), date: todayStr(), done: false, doneDate: null }
    : { id, key, q: { q: q.q, p: q.p || '', v: q.v || null, ch: q.ch.map(String), a: String(q.a), h: q.h, tag: q.conceptTag || inferConcept(key, q).tag, diff: q.difficulty || 2, unit: q.unit || key }, picked: String(picked), count: 1, date: todayStr(), done: false, doneDate: null };
  S.save = { ...S.save, wrongs: [...S.save.wrongs.filter((w) => w.id !== id), entry].slice(-WRONG_MAX) };
  persist(); refreshNoteBadge();
}
function markWrongDone(id) {
  S.save = { ...S.save, wrongs: S.save.wrongs.map((w) => (w.id === id ? { ...w, done: true, doneDate: todayStr() } : w)) };
  persist(); refreshNoteBadge();
}
function bumpWrongCount(id, picked) {
  S.save = { ...S.save, wrongs: S.save.wrongs.map((w) => (w.id === id ? { ...w, count: w.count + 1, picked: String(picked) } : w)) };
  persist();
}
function refreshNoteBadge() {
  const n = pendingWrongs().length;
  document.querySelectorAll('.note-badge').forEach((b) => { b.textContent = n; b.hidden = n === 0; });
}
function earnBalls(n) { addBalls(n); if (S.lesson) S.lesson.balls += n; }
function todayStr() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
const caughtIds = () => MONSTERS.filter((m) => S.save.dex[m.id]).map((m) => m.id);
function addCaught(id) {
  const prev = S.save.dex[id];
  const next = { count: (prev ? prev.count : 0) + 1, first: prev && prev.first ? prev.first : todayStr(), stage: prev ? prev.stage : 1 };
  S.save = { ...S.save, dex: { ...S.save.dex, [id]: next } };
  persist();
  updateLog((l) => ({ ...l, caught: l.caught.includes(id) ? l.caught : [...l.caught, id] }));
  // 상단 📒 도감 버튼의 모은 수를 바로 갱신 (수업 중에는 머리글을 다시 그리지 않으므로)
  document.querySelectorAll('.dexcnt').forEach((el) => { el.textContent = `${caughtIds().length}/${MONSTERS.length}`; });
  // 이미 도감에 있는 몬스터를 또 잡으면 그 타입의 타입 캡슐 1개
  const m = MONSTERS.find((x) => x.id === id);
  if (prev && m) {
    const have = addTypeCap(m.type, 1);
    toast(`🎁 ${m.name}${josaEulReul(m.name)} 또 만났어요! ${typeCapName(m.type)} +1 (모두 ${have}개)`);
  }
}
const typeCapCount = (type) => S.save.typeCaps[type] || 0;
function addTypeCap(type, n) {
  const have = Math.max(0, typeCapCount(type) + n);
  S.save = { ...S.save, typeCaps: { ...S.save.typeCaps, [type]: have } };
  persist();
  return have;
}
// 진화 가능 여부: { ok, cost, have, next } — 최종 진화를 마쳤으면 next = null
function evolveInfo(id) {
  const info = S.save.dex[id], m = MONSTERS.find((x) => x.id === id);
  if (!info || !m) return { ok: false, cost: 0, have: 0, next: null };
  const next = info.stage < MAX_STAGE ? info.stage + 1 : null, cost = next ? EVOLVE_COST[info.stage] : 0, have = typeCapCount(m.type);
  return { ok: !!next && have >= cost, cost, have, next };
}
// 타입 캡슐을 내고 한 단계 진화 → 새 단계 (진화 못 하면 null)
function evolveMonster(id) {
  const ev = evolveInfo(id), m = MONSTERS.find((x) => x.id === id);
  if (!ev.ok) return null;
  addTypeCap(m.type, -ev.cost);
  setDexStage(id, ev.next);
  return ev.next;
}
function setDexStage(id, stage) {
  const prev = S.save.dex[id];
  if (!prev || prev.stage >= stage) return;
  S.save = { ...S.save, dex: { ...S.save.dex, [id]: { ...prev, stage } } };
  persist();
}

/* 별빛 학습지 — 처음 실행 안내 · 화면별 ❓ 도움말 */
'use strict';

/* =====================================================================
   22. 사용법 안내
   - 처음 실행 안내: 앱을 처음 켜면 한 번만 보여 주는 8장짜리 안내 (홈 맨 아래 '사용법'으로 다시 보기)
   - ❓ 도움말: 위쪽 버튼 줄의 ❓ 는 지금 화면의 사용법을, 팝업(도감·오답노트·리포트·저금통)의 ❓ 는 그 팝업의 사용법을 보여 줌
   - 문구는 사용자 매뉴얼과 같은 내용. **굵게** 표시만 지원 (나머지는 그대로 글자로 보여 줌)
   ===================================================================== */
const GUIDE_VERSION = 1; // 안내 내용을 크게 바꾸면 올려서 한 번 더 보여 줌

const HELP_TOPICS = {
  home: { icon: '🏠', title: '홈 화면', items: [
    '**학년**을 고르고 과목 카드의 **이어서 공부하기**를 누르면 공부가 시작돼요.',
    '**진도표** 버튼으로 어디까지 배웠는지 볼 수 있어요.',
    '**오늘의 미션**을 끝내면 홈에서 **보상 받기**를 눌러야 보상이 들어와요.',
    '틀린 문제는 **오답 다시 풀기**로 복습해요.',
    '시험 공부는 **집중 모드**에서 원하는 유형만 연습해요.',
  ], parent: [
    '📊 **학습 리포트**에서 날짜별 공부 기록을 볼 수 있어요.',
    '저금통 비밀번호는 처음에 **0000**이에요. 저금통에서 꼭 바꿔 주세요.',
  ] },
  course: { icon: '🗺️', title: '진도표', items: [
    '**지금 공부** 표시가 있는 단원이 오늘 배울 단원이에요.',
    '종합 테스트에서 **70점** 이상이면 통과하고 다음 단원이 열려요.',
    '통과한 단원은 **복습하기**로 다시 공부할 수 있어요. 진도는 그대로예요.',
    '지난 단원 문제도 학습지에 조금씩 섞여 나와요.',
  ], parent: [
    '학교 진도와 다르면 맞는 단원의 **여기부터 시작**을 눌러 주세요. 그 앞 단원은 배운 단원이 돼요.',
  ] },
  video: { icon: '🎬', title: '1단계 · 개념 영상', items: [
    '단원의 핵심을 짧은 영상으로 봐요.',
    '다 보면 **학습지 풀러 가기**를 눌러요. 한 번 더 보고 싶으면 **다시 보기**!',
  ] },
  worksheet: { icon: '✏️', title: '2단계 · 학습지', items: [
    '문제를 읽고 답을 골라요. **문제 다시 듣기**로 다시 들을 수 있어요.',
    '한 번에 맞히면 ⭐ 별 1개!',
    '틀려도 괜찮아요. 선생님 코칭을 읽고 다시 골라 봐요. 막히면 **선생님 힌트**를 눌러요.',
    '처음 틀린 문제는 📕 오답노트에 저장돼요.',
  ] },
  games: { icon: '🎮', title: '3단계 · 몬스터 미니게임', items: [
    '게임을 시작하기 전에 난이도를 골라요.',
    '**숨은 몬스터 찾기**: 정답이 숨은 곳을 찾아 몬스터를 잡아요. 한 마리마다 캡슐 1개와 별 1개!',
    '**몬스터 퀴즈 배틀**: 정답을 맞혀 야생 몬스터를 공격해요. 이기면 그 몬스터를 잡고 캡슐을 받아요.',
  ] },
  test: { icon: '📝', title: '4단계 · 종합 테스트', items: [
    '20문제를 다 풀고 **채점하기**를 눌러요.',
    '숫자 답은 빈칸을 누르고 **숫자 입력판**으로 넣어요.',
    '**70점** 이상이면 단원 통과! 80점부터는 몬스터 캡슐도 받아요.',
    '보상은 처음 채점할 때만 받아요. **새 학습지로 다시 도전**하면 연습 기록이 돼요.',
  ] },
  result: { icon: '🏆', title: '5단계 · 결과와 보상', items: [
    '오늘 수업에서 받은 별과 캡슐을 확인해요.',
    '단원을 통과했으면 **다음 단원 공부하기**, 아니면 **다시 도전**해요.',
    '다른 과목 버튼으로 바로 이어서 공부할 수 있어요.',
  ] },
  focus: { icon: '🎯', title: '시험 대비 집중 모드', items: [
    '학년, 과목, 단원, 연습할 유형, 연습 방식을 차례로 골라요.',
    '**차분히 연습**: 시간 제한 없이! 5문제를 한 번에 맞힐 때마다 별 1개.',
    '**10문제 연속 도전**: 문제마다 기회는 한 번. 최고 기록에 도전해요.',
    '틀린 문제는 📕 오답노트에 담겨요.',
  ] },
  dex: { icon: '📒', title: '몬스터 도감', items: [
    '**아직 못 만난 몬스터**는 몬스터 캡슐로 데려올 수 있어요. 귀한 몬스터일수록 캡슐이 더 많이 필요해요.',
    '✨ **황금 캡슐**이 있으면 어떤 몬스터든 바로 데려와요.',
    '잡은 몬스터를 또 잡으면 그 **타입 캡슐**이 생겨요. 10개, 30개, 50개를 모을 때마다 진화할 수 있어요.',
    '잡은 몬스터를 누르고 🔊 **인사 듣기**를 눌러 봐요.',
  ] },
  note: { icon: '📕', title: '오답노트', items: [
    '틀렸던 문제가 여기에 모여 있어요.',
    '**다시 풀기**를 눌러 맞히면 ⭐ 별 1개와 **복습 완료** 도장을 받아요.',
    '어려우면 **선생님 힌트 듣기**를 눌러요.',
  ] },
  report: { icon: '📊', title: '학습 리포트', items: [
    '날짜를 골라 그날 공부한 기록을 볼 수 있어요.',
    '**이런 곳에서 막혔어요**에 틀린 문제와 고른 답이 나와요.',
    '**개념별 진단**에서 약한 개념을 확인하고 바로 훈련할 수 있어요.',
    '**학습 요약 인쇄하기**로 인쇄하거나 PDF로 저장해요.',
  ] },
  piggy: { icon: '🐷', title: '용돈 저금통', items: [
    '오늘의 미션 3개를 모두 끝내면 1,000원이 저금통에 쌓여요. 하루에 한 번이에요.',
    '**목표 바꾸기**로 갖고 싶은 것과 목표 금액을 정해요.',
  ], parent: [
    '실제로 용돈을 준 뒤 **용돈 지급(정산)하기**를 눌러요. 비밀번호가 필요해요.',
    '비밀번호는 처음에 **0000**이에요. **비밀번호 · 되찾기 설정**에서 바꾸고 따로 적어 두세요.',
    '같은 화면에서 **되찾기 질문**과 **복구 코드**를 등록해 두세요. 비밀번호를 잊으면 둘 중 하나로 새 비밀번호를 정할 수 있어요. 복구 코드는 만들 때 한 번만 보여 드리니 사진을 찍어 두세요.',
    '둘 다 등록하지 않으면 비밀번호를 잊었을 때 되찾을 방법이 없어요. 되찾기 질문은 아이가 답을 모를 만한 것으로 정해 주세요.',
    '**기록 백업·복원**으로 공부 기록을 파일로 보관해요. 새 앱을 설치하기 전에 꼭 백업해 주세요.',
  ] },
};
const LESSON_HELP = ['video', 'worksheet', 'games', 'test', 'result'];

const helpRich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const helpPlain = (s) => String(s).replace(/\*\*/g, '');
const helpBtnHTML = (topic) => `<button class="ibtn soft helpq" data-help="${topic}" aria-label="${esc(HELP_TOPICS[topic].title)} 도움말">❓</button>`;

// 위쪽 ❓ 버튼: 지금 보고 있는 화면에 맞는 도움말
function currentHelpTopic() {
  if (S.view === 'home') return 'home';
  if (S.view === 'course') return 'course';
  if ($('#fsetup') || $('#fq')) return 'focus';
  if (S.lesson && LESSON_HELP[S.lessonStep]) return LESSON_HELP[S.lessonStep];
  return 'home';
}

/* ---------- 공통: 안내 팝업 열고 닫기 (다른 팝업 위에 겹쳐 뜸) ---------- */
function openGuideLayer(id, labelledBy, onClose) {
  closeGuideLayer(id);
  Voice.stop();
  const el = document.createElement('div');
  el.id = id; el.className = 'modal guide-layer';
  el.innerHTML = `<div class="mbox" role="dialog" aria-modal="true" aria-labelledby="${labelledBy}"></div>`;
  el.lastFocus = document.activeElement; el.onCloseFn = onClose;
  el.addEventListener('click', (e) => { if (e.target === el) closeGuideLayer(id); });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeGuideLayer(id); } else if (e.key === 'Tab') trapTab(e, el);
  });
  document.body.appendChild(el);
  return el;
}
function closeGuideLayer(id) {
  const el = document.getElementById(id); if (!el) return;
  el.remove(); Voice.stop();
  if (el.onCloseFn) el.onCloseFn();
  if (el.lastFocus && document.contains(el.lastFocus)) el.lastFocus.focus();
}

/* ---------- ❓ 화면별 도움말 ---------- */
function openHelp(topic) {
  const t = HELP_TOPICS[topic] || HELP_TOPICS.home;
  const el = openGuideLayer('helpModal', 'helpTitle');
  const box = el.querySelector('.mbox');
  const list = (arr) => `<ul class="help-list">${arr.map((s) => `<li>${helpRich(s)}</li>`).join('')}</ul>`;
  box.classList.add('helpbox');
  box.innerHTML = `
    <div class="dhead"><h2 id="helpTitle">${t.icon} ${esc(t.title)} 사용법</h2><button class="ibtn" data-hp="close" aria-label="도움말 닫기">✕</button></div>
    ${list(t.items)}
    ${t.parent ? `<div class="help-parent"><b>👨‍👩‍👧 부모님께</b>${list(t.parent)}</div>` : ''}
    <div class="help-btns"><button class="bigbtn sm" data-hp="read">🔊 읽어 주기</button>
      ${topic === 'home' ? '<button class="ibtn soft" data-hp="tour">📖 처음 안내 다시 보기</button>' : ''}
      <button class="ibtn soft" data-hp="close">알겠어요</button></div>`;
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hp]'); if (!b) return;
    if (b.dataset.hp === 'close') closeGuideLayer('helpModal');
    if (b.dataset.hp === 'read') Voice.say(`${t.title} 사용법이야. ${t.items.map(helpPlain).join(' ')}`);
    if (b.dataset.hp === 'tour') { closeGuideLayer('helpModal'); openGuide(); }
  });
  box.querySelector('[data-hp="read"]').focus();
}

/* ---------- 📖 처음 실행 안내 (여러 장) ---------- */
const GUIDE_STEPS = [
  { art: () => teacherSVG(), title: '반가워! 나는 별빛 선생님이야',
    text: '국어, 수학, 영어를 같이 재미있게 공부하자! 처음이니까 사용법을 알려 줄게.' },
  { art: () => '<span class="gd-emo">📚</span>', title: '공부는 이렇게 시작해요',
    text: '학년을 고르고, 과목 카드의 **이어서 공부하기**를 눌러요. **진도표**에서 어디까지 배웠는지 볼 수 있어요.' },
  { art: () => `<ol class="gd-steps">${['개념 영상', '학습지', '미니게임', '종합 테스트', '결과와 보상'].map((s, i) => `<li><span>${i + 1}</span>${s}</li>`).join('')}</ol>`,
    title: '공부는 5단계예요', text: '영상을 보고, 학습지를 풀고, 몬스터 게임을 하고, 종합 테스트를 봐요. 테스트에서 **70점** 이상이면 다음 단원으로 가요.' },
  { art: () => '<span class="gd-emo">💡</span>', title: '틀려도 괜찮아요',
    text: '틀리면 선생님이 힌트를 줘요. 틀린 문제는 **오답노트**에 모이고, 다시 풀어 맞히면 별을 받아요.' },
  { art: () => '<span class="gd-emo">🎯</span>', title: '오늘의 미션',
    text: '매일 미션이 3개 있어요. 하나 끝낼 때마다 **황금 캡슐**, 3개를 모두 끝내면 저금통에 **1,000원**과 별 3개! 홈에서 **보상 받기**를 꼭 눌러요.' },
  { art: () => capsuleSVG(72), title: '몬스터를 모아요',
    text: '게임에서 몬스터를 잡고, 캡슐로 새 몬스터를 데려와요. 같은 몬스터를 또 잡으면 **타입 캡슐**이 생겨서 진화시킬 수 있어요.' },
  { art: () => '<span class="gd-emo">❓</span>', title: '모르면 물음표를 눌러요',
    text: '화면 위의 **❓ 도움말**을 누르면 그 화면 사용법을 알려 줘요. 소리가 안 들리면 **소리 켬**인지 확인해요.' },
  { art: () => '<span class="gd-emo">👨‍👩‍👧</span>', title: '부모님께', parent: true,
    text: '저금통 비밀번호는 처음에 **0000**이에요. **저금통 → 비밀번호 · 되찾기 설정**에서 꼭 바꾸고, 잊었을 때를 대비해 되찾기 질문과 복구 코드도 함께 등록해 주세요. 공부 기록은 **저금통 → 기록 백업·복원**으로 파일에 보관할 수 있어요.' },
];
let guideIdx = 0;
function markGuideSeen() {
  if (S.save.prefs.guideSeen === GUIDE_VERSION) return;
  S.save = { ...S.save, prefs: { ...S.save.prefs, guideSeen: GUIDE_VERSION } };
  persist();
}
function openGuide() {
  guideIdx = 0;
  const el = openGuideLayer('guideModal', 'guideTitle', markGuideSeen);
  el.querySelector('.mbox').classList.add('guidebox');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gd]'); if (!b) return;
    const act = b.dataset.gd;
    if (act === 'skip' || act === 'done') { closeGuideLayer('guideModal'); return; }
    if (act === 'say') { sayGuideStep(); return; }
    if (act === 'dot') guideIdx = Number(b.dataset.i);
    if (act === 'next') guideIdx = Math.min(guideIdx + 1, GUIDE_STEPS.length - 1);
    if (act === 'prev') guideIdx = Math.max(guideIdx - 1, 0);
    renderGuide(true);
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' && guideIdx < GUIDE_STEPS.length - 1) { guideIdx++; renderGuide(true); }
    if (e.key === 'ArrowLeft' && guideIdx > 0) { guideIdx--; renderGuide(true); }
  });
  renderGuide(true);
}
function sayGuideStep() { const s = GUIDE_STEPS[guideIdx]; Voice.say(`${s.title}. ${helpPlain(s.text)}`); }
function renderGuide(speak) {
  const box = $('#guideModal .mbox'); if (!box) return;
  const s = GUIDE_STEPS[guideIdx], last = guideIdx === GUIDE_STEPS.length - 1, n = GUIDE_STEPS.length;
  box.innerHTML = `
    <div class="gd-top"><span class="pill">${guideIdx + 1} / ${n}</span><button class="linkbtn" data-gd="skip">${last ? '닫기' : '건너뛰기'}</button></div>
    <div class="gd-art ${s.parent ? 'parent' : ''}">${s.art()}</div>
    <h2 id="guideTitle">${esc(s.title)}</h2>
    <p class="gd-text">${helpRich(s.text)}</p>
    <button class="ibtn soft gd-say" data-gd="say">🔊 다시 듣기</button>
    <div class="gd-dots" role="group" aria-label="안내 장 고르기">${GUIDE_STEPS.map((x, i) => `<button class="gd-dot ${i === guideIdx ? 'on' : ''}" data-gd="dot" data-i="${i}" aria-label="${i + 1}번째 안내${i === guideIdx ? ' (지금)' : ''}"></button>`).join('')}</div>
    <div class="gd-nav">${guideIdx ? '<button class="ibtn soft" data-gd="prev">‹ 이전</button>' : '<span></span>'}
      ${last ? '<button class="bigbtn" data-gd="done">🚀 시작하기!</button>' : '<button class="bigbtn" data-gd="next">다음 ›</button>'}</div>`;
  const main = box.querySelector(last ? '[data-gd="done"]' : '[data-gd="next"]');
  if (main) main.focus();
  if (speak) sayGuideStep();
}

/* ---------- 버튼 연결 · 처음 실행 시 자동으로 열기 ---------- */
document.addEventListener('click', (e) => {
  const hb = e.target.closest('[data-help]');
  if (hb) { openHelp(hb.dataset.help); return; }
  const b = e.target.closest('[data-act="help"], [data-act="guide"]');
  if (!b) return;
  if (b.dataset.act === 'help') openHelp(currentHelpTopic());
  else openGuide();
});
const GUIDE_AUTO_DELAY_MS = 600; // 홈 화면이 그려진 뒤 열기
if (S.save.prefs.guideSeen !== GUIDE_VERSION) setTimeout(() => { if (!$('#guideModal')) openGuide(); }, GUIDE_AUTO_DELAY_MS);

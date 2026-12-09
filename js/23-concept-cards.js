/* 별빛 학습지 — 궁금해요 카드 (개념 다시 보기) */
'use strict';

/* =====================================================================
   23. 🔎 궁금해요 카드
   - 새 설명을 만들지 않습니다. 수업 1단계 개념 영상(08-video.js)에서 이미 본
     설명 장면(UNITS[key].sc)을 '필요할 때 골라서 다시 보는' 길을 하나 더 냅니다.
   - 영상은 처음부터 끝까지 한 번 흘러가서 "지금 모르는 그 말"을 찾기 어렵습니다.
     카드는 제목만 보고 궁금한 것 하나만 골라 볼 수 있습니다.
   - 카드 데이터는 제목과 sc 장면 번호만 가집니다. 설명 문장은 sc에서 그대로
     가져오므로 같은 문장이 두 벌로 갈라지지 않습니다.
   - 1차 시범 범위: 1학년 국어·수학·영어 1·2학기 (단원 37개 · 카드 129장)
   ===================================================================== */
// 단원키: [[sc 장면 번호, 카드 제목(10자 이내)], ...]  — 단원 소개 장면은 넣지 않습니다
const CONCEPT_CARDS = {
  '1-math-1-1': [[1, '묶어 세기'], [2, '수 읽는 법'], [3, '0은 뭘까']],
  '1-math-1-2': [[1, '상자 모양'], [2, '둥근기둥 모양'], [3, '공 모양']],
  '1-math-1-3': [[0, '덧셈이 뭘까'], [1, '가르기'], [2, '식 읽는 법'], [3, '0을 더하면']],
  '1-math-1-4': [[0, '길다 짧다'], [1, '무겁다 가볍다'], [2, '넓다 좁다'], [3, '많다 적다']],
  '1-math-1-5': [[0, '10은 열'], [1, '10개씩 묶음'], [2, '십의 자리'], [3, '열 스물 서른']],
  '1-math-2-1': [[0, '60은 예순'], [1, '큰 수 읽기'], [2, '100은 백'], [3, '짝수 홀수']],
  '1-math-2-2': [[0, '자리끼리 더하기'], [1, '묶음끼리 더하기'], [2, '자리끼리 빼기'], [3, '세 수 더하기']],
  '1-math-2-3': [[1, '네모 모양'], [2, '세모 모양'], [3, '동그라미 모양']],
  '1-math-2-4': [[0, '10이 되는 짝꿍'], [1, '10에서 빼기'], [2, '10 먼저 만들기']],
  '1-math-2-5': [[0, '몇 시 보기'], [1, '몇 시 30분'], [2, '규칙이 뭘까'], [3, '수의 규칙']],
  '1-math-2-6': [[0, '10 만들어 더하기'], [1, '10 더하기 몇'], [2, '앞의 수 가르기'], [3, '뒤의 수 가르기']],
  '1-kor-1-1': [[0, '자음자'], [1, '자음자 열넷'], [2, '모음자'], [3, 'ㄱ으로 시작']],
  '1-kor-1-2': [[0, '글자 만들기'], [1, '모음자 바꾸기'], [2, '글자 나누기'], [3, '낱말 만들기']],
  '1-kor-1-3': [[0, '받침이 뭘까'], [1, '받침이 바뀌면'], [2, '받침 찾기']],
  '1-kor-1-4': [[0, '낱말이 뭘까'], [1, '낱말의 뜻'], [2, '몇 글자일까'], [3, '받침 바르게']],
  '1-kor-1-5': [[0, '낱말 무리'], [1, '동물'], [2, '탈것'], [3, '꾸며 주는 말']],
  '1-kor-1-6': [[0, '인사하는 말'], [1, '다녀오겠습니다'], [2, '안녕히 가세요'], [3, '듣는 사람에 맞게']],
  '1-kor-1-7': [[0, '문장 부호'], [1, '물음표'], [2, '느낌표']],
  '1-kor-1-8': [[0, '빈칸 채우기'], [1, '움직임 말'], [2, '장소 낱말'], [3, '세는 말']],
  '1-kor-2-1': [[0, '여러 가지 기분'], [1, '기분과 까닭'], [2, '고운 말'], [3, '거친 말 바꾸기']],
  '1-kor-2-2': [[0, '소리와 다른 낱말'], [1, '받침이 넘어가요'], [2, '바르게 쓰기']],
  '1-kor-2-3': [[1, '그림일기에 넣을 것'], [2, '언제 어디에서'], [3, '생각과 느낌']],
  '1-kor-2-4': [[0, '감동이 뭘까'], [1, '흉내 내는 말']],
  '1-kor-2-5': [[0, '또렷한 문장'], [1, '누가 어찌하다'], [2, '생각과 까닭'], [3, '본 것과 생각']],
  '1-kor-2-6': [[0, '누가 무엇을'], [1, '띄어쓰기'], [2, '쉼표와 마침표']],
  '1-kor-2-7': [[0, '무엇에 대한 글'], [1, '중요한 내용'], [2, '알림장 보기']],
  '1-kor-2-8': [[0, '인물의 마음'], [1, '내가 인물이라면'], [2, '실감 나게 읽기']],
  '1-eng-1-1': [[0, '알파벳이 뭘까'], [1, 'A 에이'], [2, 'B 비']],
  '1-eng-1-2': [[0, 'J부터 R까지'], [1, 'K 케이'], [2, 'M 엠']],
  '1-eng-1-3': [[0, 'S부터 Z까지'], [1, 'S 에스'], [2, 'Z 지']],
  '1-eng-1-4': [[0, '큰 글자 작은 글자'], [1, 'G와 g'], [2, 'b와 d'], [3, 'CAT과 cat']],
  '1-eng-1-5': [[0, '글자의 소리'], [1, 'b c 소리'], [2, 'd f m 소리']],
  '1-eng-2-1': [[0, 'n p 소리'], [1, 's t 소리'], [2, 'w z 소리']],
  '1-eng-2-2': [[0, 'One부터 Five'], [1, 'Six부터 Ten'], [2, '사과 세 개']],
  '1-eng-2-3': [[0, '빨강 파랑 초록'], [1, '노랑 보라 주황'], [2, '검정 하양 갈색'], [3, '색깔 말하기']],
  '1-eng-2-4': [[0, '강아지 고양이'], [1, '돼지 소 오리'], [2, '사자 호랑이'], [3, '토끼 원숭이']],
  '1-eng-2-5': [[0, 'Hello 인사'], [1, '고마울 때'], [2, '기분 묻기'], [3, 'Good night']],
};

// 그 단원에 준비된 카드 (sc 장면이 실제로 있는 것만)
function conceptCardsOf(unitKey) {
  const sc = (UNITS[unitKey] || {}).sc || [];
  return (CONCEPT_CARDS[unitKey] || [])
    .filter(([i]) => sc[i])
    .map(([i, title]) => ({ i, title, say: sc[i][0], v: sc[i][1] }));
}
const hasConceptCards = (unitKey) => conceptCardsOf(unitKey).length > 0;

/* ---------- 열람 기록 (시범이 쓸모 있었는지 보려고 날짜별로 셉니다) ---------- */
function logCard(kind) {
  const day = todayStr();
  const log = S.save.cardLog;
  const prev = log[day] || { v: 0, o: 0, x: 0 };
  const next = { ...prev, [kind]: (prev[kind] || 0) + 1 };
  S.save = { ...S.save, cardLog: { ...log, [day]: next } };
  persist();
}

// 최근 n일 동안의 열람·반응 합계 (완료 조건 확인용)
function cardLogSummary(days = 14) {
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  const fromKey = dateKey(from);
  return Object.entries(S.save.cardLog)
    .filter(([d]) => d >= fromKey)
    .reduce(
      (s, [, c]) => ({
        열람: s.열람 + (c.v || 0),
        알겠어요: s.알겠어요 + (c.o || 0),
        아직몰라요: s.아직몰라요 + (c.x || 0),
      }),
      { 열람: 0, 알겠어요: 0, 아직몰라요: 0 }
    );
}

/* ---------- 카드 화면 ---------- */
let cardUI = { unit: null, pick: null };

function openConceptCards(unitKey) {
  if (!hasConceptCards(unitKey)) return;
  cardUI = { unit: unitKey, pick: null };
  openOverlay('cardModal', 'cardTitle');
  $('#cardModal').addEventListener('click', onCardClick);
  renderCards();
  focusIn('cardModal', '[data-cc="close"]');
}

function renderCards() {
  const box = $('#cardModal .mbox');
  if (!box) return;
  const list = conceptCardsOf(cardUI.unit);
  const n = unitName(cardUI.unit);
  const head = `<div class="dhead"><h2 id="cardTitle">🔎 궁금해요 카드</h2><span class="pill">${n.label} · ${esc(n.title)}</span><button class="ibtn" data-cc="close" aria-label="궁금해요 카드 닫기">✕</button></div>`;
  if (cardUI.pick == null) {
    box.innerHTML = `${head}<p class="dtip">궁금한 말을 하나 골라 봐. 수업에서 배운 설명을 다시 보여 줄게!</p>
      <div class="cc-list">${list.map((c) => `<button class="cc-pick" data-cc="pick" data-i="${c.i}">${esc(c.title)}</button>`).join('')}</div>`;
    return;
  }
  const c = list.find((x) => x.i === cardUI.pick);
  if (!c) {
    cardUI = { ...cardUI, pick: null };
    renderCards();
    return;
  }
  box.innerHTML = `${head}<div class="cc-card"><h3 class="cc-title">${esc(c.title)}</h3>
      <p class="cc-say">${esc(c.say)}</p><canvas class="cc-cv" id="ccCanvas" width="${VW}" height="${VH}" role="img" aria-label="개념 그림"></canvas></div>
    <div class="cc-actions"><button class="bigbtn" data-cc="got">😀 알겠어요</button><button class="ibtn soft" data-cc="notyet">🤔 아직 몰라요</button>
      <button class="ibtn soft" data-cc="back">‹ 다른 말 보기</button></div>`;
  drawCardVisual(c.v);
}

// 개념 영상(08-video.js)과 같은 그림을, 애니메이션이 끝난 상태로 한 장 그립니다
function drawCardVisual(v) {
  const cv = $('#ccCanvas');
  if (!cv || !v) return;
  const ctx = cv.getContext('2d');
  drawRoom(ctx, 0);
  drawVisual(ctx, v, 1, 3);
}

function onCardClick(e) {
  const b = e.target.closest('[data-cc]');
  if (!b) return;
  const act = b.dataset.cc;
  if (act === 'close') {
    closeOverlay('cardModal');
    return;
  }
  if (act === 'back') {
    cardUI = { ...cardUI, pick: null };
    renderCards();
    focusIn('cardModal', '.cc-pick');
    return;
  }
  if (act === 'pick') {
    cardUI = { ...cardUI, pick: Number(b.dataset.i) };
    logCard('v');
    renderCards();
    focusIn('cardModal', '[data-cc="got"]');
    const c = conceptCardsOf(cardUI.unit).find((x) => x.i === cardUI.pick);
    if (c) Voice.say(c.say);
    return;
  }
  if (act === 'got' || act === 'notyet') {
    logCard(act === 'got' ? 'o' : 'x');
    toast(act === 'got' ? '😀 좋아! 잘 알고 있구나' : '🤔 괜찮아. 다음에 또 보면 돼!');
    cardUI = { ...cardUI, pick: null };
    renderCards();
    focusIn('cardModal', '.cc-pick');
  }
}

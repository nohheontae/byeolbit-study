/* 별빛 학습지 — 2학년 영어 진도 단원 (별빛 기초 영어 · 1학기 5단원 · 2학기 5단원) */
'use strict';
/* 학교 영어는 3학년부터라 1·2학년은 앱 자체 '별빛 기초 영어' 과정입니다.
   1학년(알파벳·첫소리·숫자·색깔·동물·인사)에 이어 단모음 파닉스(CVC 단어)와 아주 짧은 문형
   (This is my ~. / Touch your ~. / I like ~. / What's this? / How's the weather? / I can ~. / in·on·under)을 다룹니다.
   2022 개정 교육과정 3학년 영어로 자연스럽게 이어지도록 짰고, 문장·대화·힌트는 모두 자체 집필.
   전역 이름을 만들지 않도록 파일 전체를 즉시 실행 함수 안에 둡니다. */
(() => {
  /* ---------- 공통 도우미 ---------- */
  const big = (text) => ({ v: { t: 'big', text } });
  const one = (e) => (Array.isArray(e) ? pick(e) : e);
  const G = (key, name, label, make, diff = 1) => ({ tag: `${key}.${name}`, label, diff, make });
  // 영어 ↔ 우리말 뜻 (방향은 무작위)
  const meanGen = (key, items, label, hEK, hKE, name = 'meaning') => G(key, name, label, () => {
    const it = pick(items);
    return R(0, 1)
      ? Q(`영어 '${it.en}', 우리말로 무엇일까요?`, withOthers(it.ko, items.map((x) => x.ko)), it.ko, hEK)
      : Q(`'${it.ko}', 영어로 무엇일까요?`, withOthers(it.en, items.map((x) => x.en)), it.en, hKE);
  });
  // 그림 보고 영어 낱말 고르기 (그림이 없는 낱말은 오답 보기로만 쓰임)
  const picGen = (key, items, label, q, h, name = 'pic-to-word') => G(key, name, label, () => {
    const it = pick(items.filter((x) => x.e));
    return Q(q, withOthers(it.en, items.map((x) => x.en)), it.en, h, big(one(it.e)));
  });
  // 바른 철자 고르기 (bad: 흔히 틀리는 철자 3개 이상)
  const spellGen = (key, items, label, h, name = 'spelling') => G(key, name, label, () => {
    const it = pick(items);
    return Q(`'${it.ko}', 영어로 바르게 쓴 것은 무엇일까요?`, [it.en, ...shuffle(it.bad)], it.en, h, it.e ? big(one(it.e)) : {});
  }, 2);

  /* =====================================================================
     단모음 파닉스 (CVC 단어)
     - 모음 짧은 소리: a 애 · e 에 · i 이 · o 아 · u 어 (미국식 발음 기준)
     ===================================================================== */
  const VOWELS = ['a', 'e', 'i', 'o', 'u'];
  const CVC = {
    a: [['🐱', 'cat'], ['🎩', 'hat'], ['🦇', 'bat'], ['🐀', 'rat'], ['🥫', 'can'], ['🚐', 'van'], ['👨', 'man'], ['🗺️', 'map'], ['🧢', 'cap'], ['👜', 'bag']],
    e: [['🛏️', 'bed'], ['🔴', 'red'], ['🖊️', 'pen'], ['🐔', 'hen'], ['🔟', 'ten'], ['🥅', 'net'], ['✈️', 'jet'], ['🦵', 'leg'], ['🕸️', 'web']],
    i: [['🐷', 'pig'], ['📌', 'pin'], ['6️⃣', 'six'], ['🧒', 'kid'], ['🐟', 'fish'], ['🥛', 'milk'], ['🚢', 'ship']],
    o: [['🐶', 'dog'], ['🪵', 'log'], ['🐸', 'frog'], ['🦊', 'fox'], ['📦', 'box'], ['🍲', 'pot'], ['🥵', 'hot'], ['🧦', 'sock'], ['🪨', 'rock']],
    u: [['☀️', 'sun'], ['🚌', 'bus'], ['☕', 'cup'], ['🐛', 'bug'], ['🤗', 'hug'], ['🥜', 'nut'], ['🛁', 'tub'], ['🦆', 'duck'], ['🚚', 'truck'], ['🥁', 'drum']],
  };
  // 모음을 바꿔 만든 오답 철자 중 아이에게 보이면 안 되는 낱말
  const CVC_BLOCK = ['sex', 'sux', 'fux', 'cun', 'dick', 'suck'];
  const vIdx = (w) => w.search(/[aeiou]/);
  const vowelOf = (w) => w[vIdx(w)];
  const rimeOf = (w) => w.slice(vIdx(w));
  const withVowel = (w, v) => w.slice(0, vIdx(w)) + v + w.slice(vIdx(w) + 1);
  const vowelSwaps = (w) => VOWELS.filter((v) => v !== vowelOf(w)).map((v) => withVowel(w, v)).filter((x) => !CVC_BLOCK.includes(x));

  function cvcGens(key, focus) {
    const words = focus.flatMap((v) => CVC[v].map(([e, w]) => ({ e, w, v })));
    const other = (v) => words.filter((x) => x.v !== v);
    const rhymers = words.filter((x) => words.some((y) => y.w !== x.w && rimeOf(y.w) === rimeOf(x.w)));
    return [
      G(key, 'blank-vowel', '가운데 모음 찾기', () => {
        const { e, w, v } = pick(words);
        return Q(`그림을 보고 빈칸에 들어갈 글자를 골라요. ${withVowel(w, '_')}`, withOthers(v, VOWELS), v, '그림 이름을 천천히 소리 내어 말해 봐. 첫소리와 끝소리 사이에서 나는 짧은 소리를 잘 들어 보자!', big(e));
      }),
      G(key, 'pic-to-word', '그림에 맞는 단어', () => {
        const { e, w } = pick(words);
        return Q('그림에 맞는 단어는 무엇일까요?', [w, ...shuffle(vowelSwaps(w)), ...shuffle(words.map((x) => x.w))], w, '보기 단어를 하나씩 소리 내어 읽어 봐. 가운데 글자가 바뀌면 소리도 뜻도 달라져!', big(e));
      }),
      G(key, 'word-to-pic', '단어 읽고 그림 찾기', () => {
        const { e, w } = pick(words);
        return Q(`단어 '${w}', 알맞은 그림은 무엇일까요?`, withOthers(e, words.map((x) => x.e)), e, '한 글자씩 소리를 내고, 그 소리를 빠르게 이어 붙여 읽어 봐. 어떤 낱말이 들리니?');
      }),
      G(key, 'vowel-sort', '가운데 모음 찾기', () => {
        const { w, v } = pick(words);
        return Q(`가운데 모음이 ${v}인 단어는 무엇일까요?`, withOthers(w, other(v).map((x) => x.w)), w, '보기 단어마다 앞뒤 자음 사이에 있는 모음 글자를 손가락으로 짚어 봐!');
      }),
      G(key, 'same-vowel', '가운데 소리가 같은 단어', () => {
        const v = pick(focus), [a, b] = shuffle(words.filter((x) => x.v === v));
        return Q(`'${a.w}', 이 단어와 가운데 소리가 같은 단어는 무엇일까요?`, withOthers(b.w, other(v).map((x) => x.w)), b.w, '두 단어를 천천히 소리 내어 읽고 가운데에서 나는 짧은 소리를 비교해 봐!');
      }, 2),
      G(key, 'rhyme', '끝소리가 같은 단어', () => {
        const a = pick(rhymers), r = rimeOf(a.w), b = pick(words.filter((x) => x.w !== a.w && rimeOf(x.w) === r));
        return Q(`'${a.w}', 이 단어와 끝소리가 같은 단어는 무엇일까요?`, withOthers(b.w, words.filter((x) => rimeOf(x.w) !== r).map((x) => x.w)), b.w, '두 단어를 노래하듯 읽어 봐. 첫소리만 다르고 뒷부분이 똑같이 들리는 단어를 찾아보자!');
      }, 2),
    ];
  }

  /* =====================================================================
     1학기
     ===================================================================== */
  defineUnit('2-eng-1-1', {
    title: '단모음 a·e',
    sc: [
      ['a, e, i, o, u를 모음이라고 해. 오늘은 a와 e가 단어 가운데에서 내는 짧은 소리를 배워 보자!', { t: 'title', text: 'a e i o u' }],
      ['a는 입을 크게 벌리고 짧게 애! c, a, t 소리를 이어 읽으면 cat, 고양이야.', { t: 'word', text: 'c · a · t', sub: '🐱 cat' }],
      ['e는 입을 조금만 벌리고 짧게 에! b, e, d 소리를 이어 읽으면 bed, 침대야.', { t: 'word', text: 'b · e · d', sub: '🛏️ bed' }],
      ['가운데 글자 하나만 바뀌어도 다른 단어가 돼. pan은 프라이팬, pen은 펜! 가운데 소리를 잘 들어 봐.', { t: 'pair', l: '🍳 pan', r: '🖊️ pen' }],
      ['cat, hat, bat처럼 뒷부분 소리가 같은 단어는 노래처럼 운율이 맞아!', { t: 'list', items: ['🐱 cat', '🎩 hat', '🦇 bat'] }],
    ],
    gens: cvcGens('2-eng-1-1', ['a', 'e']),
    qs: [
      { q: '그림을 보고 빈칸에 들어갈 글자를 골라요. h_t', v: { t: 'big', text: '🎩' }, ch: ['a', 'e', 'i', 'o'], a: 'a', h: '그림 이름을 천천히 말해 봐. 입을 크게 벌리는 짧은 소리가 가운데에서 들리지?' },
      { q: '그림에 맞는 단어는 무엇일까요?', v: { t: 'big', text: '🖊️' }, ch: ['pen', 'pan', 'pin', 'pun'], a: 'pen', h: '보기를 하나씩 소리 내어 읽어 봐. 입을 조금만 벌리는 짧은 소리가 가운데에 있는 단어를 찾아보자!', tag: '2-eng-1-1.pic-to-word' },
      { q: "'bat', 이 단어와 끝소리가 같은 단어는 무엇일까요?", ch: ['rat', 'bed', 'bag', 'ten'], a: 'rat', h: '두 단어를 노래하듯 읽어 봐. 뒷부분이 똑같이 들리는지 비교해 보자!', tag: '2-eng-1-1.rhyme' },
    ],
    hunt: [
      ['가운데 모음이 a인 단어를 든 몬스터를 찾아라!', 'cat', ['pen', 'bed', 'hen', 'net']],
      ['고양이 그림 단어 c_t의 빈칸 글자를 든 몬스터를 찾아라!', 'a', ['e', 'i', 'o', 'u']],
      ['침대 그림에 맞는 단어를 든 몬스터를 찾아라!', 'bed', ['bad', 'bud', 'bid', 'bod']],
    ],
    pairs: [['🐱', 'cat'], ['🎩', 'hat'], ['🗺️', 'map'], ['🚐', 'van'], ['🛏️', 'bed'], ['🖊️', 'pen'], ['🐔', 'hen'], ['🔟', 'ten']], pairRel: '그림과 단어',
  });

  defineUnit('2-eng-1-2', {
    title: '단모음 i·o·u',
    sc: [
      ['이번에는 i의 짧은 소리야. 짧게 이! p, i, g 소리를 이어 읽으면 pig, 돼지.', { t: 'word', text: 'p · i · g', sub: '🐷 pig' }],
      ['o는 입을 동그랗게 크게 벌리고 짧게 아! b, o, x, box는 상자야.', { t: 'word', text: 'b · o · x', sub: '📦 box' }],
      ['u는 힘을 빼고 짧게 어! s, u, n, sun은 해님이야.', { t: 'word', text: 's · u · n', sub: '☀️ sun' }],
      ['가운데 모음만 바꿔 볼까? bag은 가방, big은 크다, bug는 벌레! 소리도 뜻도 달라져.', { t: 'list', items: ['👜 bag', '🐘 big', '🐛 bug'] }],
      ['dog, log, frog! 뒷부분 소리가 같으면 운율이 맞는 단어야.', { t: 'list', items: ['🐶 dog', '🪵 log', '🐸 frog'] }],
    ],
    gens: cvcGens('2-eng-1-2', ['i', 'o', 'u']),
    qs: [
      { q: '그림을 보고 빈칸에 들어갈 글자를 골라요. c_p', v: { t: 'big', text: '☕' }, ch: ['u', 'a', 'i', 'o'], a: 'u', h: '그림 이름을 천천히 말해 봐. 힘을 빼고 짧게 내는 소리가 가운데에서 들리지?' },
      { q: '가운데 모음이 o인 단어는 무엇일까요?', ch: ['fox', 'six', 'bus', 'pig'], a: 'fox', h: '보기 단어마다 앞뒤 자음 사이에 있는 글자를 손가락으로 짚어 봐!', tag: '2-eng-1-2.vowel-sort' },
      { q: "'sun', 이 단어와 가운데 소리가 같은 단어는 무엇일까요?", ch: ['bug', 'pin', 'hot', 'six'], a: 'bug', h: '두 단어를 천천히 읽고 가운데에서 나는 짧은 소리를 비교해 봐!', tag: '2-eng-1-2.same-vowel' },
    ],
    hunt: [
      ['돼지 그림에 맞는 단어를 든 몬스터를 찾아라!', 'pig', ['peg', 'pug', 'pag', 'bug']],
      ['가운데 모음이 u인 단어를 든 몬스터를 찾아라!', 'sun', ['dog', 'pin', 'box', 'six']],
      ["'dog'와 끝소리가 같은 단어를 든 몬스터를 찾아라!", 'log', ['dig', 'fox', 'pot', 'cup']],
    ],
    pairs: [['🐷', 'pig'], ['📌', 'pin'], ['🐶', 'dog'], ['🦊', 'fox'], ['📦', 'box'], ['☀️', 'sun'], ['🚌', 'bus'], ['☕', 'cup']], pairRel: '그림과 단어',
  });

  /* ---------- 가족 ---------- */
  const FAMILY = [
    { en: 'mom', ko: '엄마', e: '👩', who: ['엄마'], bad: ['mam', 'mon', 'nom'] },
    { en: 'dad', ko: '아빠', e: '👨', who: ['아빠'], bad: ['bab', 'dab', 'dda'] },
    { en: 'sister', ko: '언니·누나·여동생', e: '👧', who: ['언니', '누나', '여동생'], bad: ['sistor', 'sisder', 'sester'] },
    { en: 'brother', ko: '형·오빠·남동생', e: '👦', who: ['형', '오빠', '남동생'], bad: ['brather', 'bruther', 'brotehr'] },
    { en: 'grandma', ko: '할머니', e: '👵', who: ['할머니'], bad: ['grendma', 'grondma', 'grandmo'] },
    { en: 'grandpa', ko: '할아버지', e: '👴', who: ['할아버지'], bad: ['grendpa', 'grondpa', 'grandpo'] },
    { en: 'baby', ko: '아기', e: '👶', who: ['아기'], bad: ['bady', 'beby', 'babi'] },
  ];
  // 'This is my baby.'는 아이가 가족을 소개하는 말로 어색해서 소개 문장에서는 뺌
  const FAM_SAY = FAMILY.filter((x) => x.en !== 'baby');
  const FAM_REL = [['엄마의 엄마', 'grandma'], ['아빠의 엄마', 'grandma'], ['엄마의 아빠', 'grandpa'], ['아빠의 아빠', 'grandpa']];
  const famKo = (x) => { const w = pick(x.who); return `이 사람은 우리 ${w}${kj(w, '이야', '야')}.`; };
  const K3 = '2-eng-1-3';
  defineUnit(K3, {
    title: '가족',
    sc: [
      ['우리 가족을 영어로 불러 볼까? 엄마는 mom, 아빠는 dad야.', { t: 'list', items: ['👩 mom', '👨 dad'] }],
      ['할머니는 grandma, 할아버지는 grandpa! 둘 다 앞에 grand가 붙어.', { t: 'list', items: ['👵 grandma', '👴 grandpa'] }],
      ['언니, 누나, 여동생은 모두 sister, 형, 오빠, 남동생은 모두 brother야. 아기는 baby!', { t: 'list', items: ['👧 sister', '👦 brother', '👶 baby'] }],
      ['가족을 소개할 때는 This is my 다음에 가족 이름을 말해. This is my mom! 이 사람은 우리 엄마야.', { t: 'word', text: 'This is my mom.', sub: '👩 이 사람은 우리 엄마야.' }],
    ],
    gens: [
      picGen(K3, FAMILY, '가족 이름', '그림 속 가족을 영어로 하면 무엇일까요?', '그림 속 사람이 어른인지 아이인지, 할머니 할아버지인지 먼저 살펴봐!'),
      meanGen(K3, FAMILY, '가족 이름', '영상에서 본 가족 그림을 떠올려 봐. 우리 가족 중 누구를 부르는 말일까?', '영상에서 가족 그림 옆에 있던 영어 이름을 떠올려 봐!'),
      G(K3, 'introduce', '가족 소개하기', () => {
        const it = pick(FAM_SAY), who = pick(it.who), say = (x) => `This is my ${x.en}.`;
        return Q(`그림 속 사람은 우리 ${who}${kj(who, '이에요', '예요')}. 소개하는 말로 알맞은 것은 무엇일까요?`, withOthers(say(it), FAM_SAY.map(say)), say(it), '소개할 때는 This is my 다음에 가족 이름을 넣어. 그림 속 사람의 영어 이름을 먼저 떠올려 봐!', big(it.e));
      }),
      G(K3, 'intro-meaning', '가족 소개하기', () => {
        const it = pick(FAM_SAY), ans = famKo(it);
        return Q(`'This is my ${it.en}.', 우리말 뜻은 무엇일까요?`, withOthers(ans, FAM_SAY.filter((x) => x !== it).map(famKo)), ans, '문장 맨 끝 낱말이 가족 중 누구인지 먼저 떠올려 봐!');
      }),
      G(K3, 'relation', '가족 이름', () => {
        const [rel, ans] = pick(FAM_REL);
        return Q(`${rel}는 누구일까요? 영어로 골라요.`, withOthers(ans, FAMILY.map((x) => x.en)), ans, '우리말로 먼저 누구인지 생각해 봐. 엄마나 아빠보다 한 세대 위 어른이야!');
      }, 2),
      spellGen(K3, FAMILY, '가족 이름 쓰기', '한 글자씩 소리 내어 읽어 보며 영상에서 본 철자와 같은지 확인해 봐!'),
    ],
    qs: [
      { q: '그림 속 사람은 우리 할머니예요. 소개하는 말로 알맞은 것은 무엇일까요?', v: { t: 'big', text: '👵' }, ch: ['This is my grandma.', 'This is my grandpa.', 'This is my mom.', 'This is my sister.'], a: 'This is my grandma.', h: '할머니와 할아버지의 영어 이름은 앞부분이 같아. 뒷부분을 잘 비교해 봐!', tag: `${K3}.introduce` },
      { q: "'아빠', 영어로 무엇일까요?", ch: ['dad', 'mom', 'baby', 'brother'], a: 'dad', h: '영상에서 엄마 옆에 있던 영어 이름을 떠올려 봐. 앞뒤 글자가 똑같은 짧은 단어야!', tag: `${K3}.meaning` },
      { q: "'This is my brother.', 우리말 뜻은 무엇일까요?", ch: ['이 사람은 우리 형이야.', '이 사람은 우리 누나야.', '이 사람은 우리 아빠야.', '이 사람은 우리 할아버지야.'], a: '이 사람은 우리 형이야.', h: 'brother는 남자 형제를 부르는 말이야. 어른이 아니라 형제 중에서 찾아봐!', tag: `${K3}.intro-meaning` },
    ],
    hunt: [
      ['할머니의 영어 팻말을 든 몬스터를 찾아라!', 'grandma', ['grandpa', 'mom', 'sister', 'baby']],
      ["'brother'에 맞는 그림을 든 몬스터를 찾아라!", '👦', ['👧', '👵', '👶', '👩']],
      ['아빠의 아빠를 영어로 쓴 팻말을 든 몬스터를 찾아라!', 'grandpa', ['grandma', 'dad', 'brother', 'baby']],
    ],
    pairs: FAMILY.map((x) => [x.e, x.en]), pairRel: '그림과 가족 이름',
  });

  /* ---------- 몸 ---------- */
  // face: 얼굴에 있는 곳 · limb: 팔다리와 손발 (귀·머리는 얼굴인지 애매해서 두 쪽 모두에서 뺌)
  const BODY = [
    { en: 'head', ko: '머리', e: null, bad: ['hed', 'haed', 'heab'] },
    { en: 'eye', ko: '눈', e: '👁️', face: 1, bad: ['eey', 'iye', 'eya'] },
    { en: 'ear', ko: '귀', e: '👂', bad: ['eer', 'aer', 'eal'] },
    { en: 'nose', ko: '코', e: '👃', face: 1, bad: ['nos', 'noze', 'nase'] },
    { en: 'mouth', ko: '입', e: '👄', face: 1, bad: ['mouse', 'mous', 'mouht'] },
    { en: 'hand', ko: '손', e: '✋', limb: 1, bad: ['hend', 'hant', 'hnad'] },
    { en: 'arm', ko: '팔', e: '💪', limb: 1, bad: ['erm', 'arn', 'alm'] },
    { en: 'leg', ko: '다리', e: '🦵', limb: 1, bad: ['lag', 'reg', 'leq'] },
    { en: 'foot', ko: '발', e: '🦶', limb: 1, bad: ['fut', 'fot', 'food'] },
  ];
  const lab = (x) => `${x.e} ${x.en}`;
  const K4 = '2-eng-1-4';
  defineUnit(K4, {
    title: '몸',
    sc: [
      ['얼굴부터 볼까? 눈은 eye, 귀는 ear, 코는 nose, 입은 mouth야.', { t: 'list', items: ['👁️ eye', '👂 ear', '👃 nose', '👄 mouth'] }],
      ['머리는 head, 손은 hand, 팔은 arm!', { t: 'list', items: ['머리 head', '✋ hand', '💪 arm'] }],
      ['다리는 leg, 발은 foot이야. 입 mouth와 쥐 mouse는 철자가 비슷하니 조심!', { t: 'list', items: ['🦵 leg', '🦶 foot', '👄 mouth · 🐭 mouse'] }],
      ['Touch your nose! 하면 코를 만지라는 뜻이야. 선생님 말을 듣고 몸을 짚어 봐!', { t: 'word', text: 'Touch your nose.', sub: '👃 코를 만져요.' }],
    ],
    gens: [
      picGen(K4, BODY, '몸의 부분 이름', '그림 속 몸의 부분을 영어로 하면 무엇일까요?', '그림이 몸의 어느 부분인지 우리말로 먼저 말해 보고, 내 몸에서도 찾아 짚어 봐!'),
      meanGen(K4, BODY, '몸의 부분 이름', '영상에서 선생님이 짚었던 곳을 떠올려 봐. 내 몸에서 직접 찾아 만져 보자!', '그 부분을 내 몸에서 짚어 보며 영상에서 배운 영어 이름을 떠올려 봐!'),
      G(K4, 'touch', '몸 짚기 (Touch your ~)', () => {
        const it = pick(BODY);
        return Q(`선생님이 'Touch your ${it.en}.' 하고 말했어요. 어디를 만져야 할까요?`, withOthers(it.ko, BODY.map((x) => x.ko)), it.ko, '선생님 말의 맨 끝 낱말을 잘 들어 봐. 그 낱말이 가리키는 몸의 부분을 떠올려 보자!');
      }),
      G(K4, 'say-touch', '몸 짚기 (Touch your ~)', () => {
        const it = pick(BODY.filter((x) => x.e)), say = (x) => `Touch your ${x.en}.`;
        return Q('그림 속 몸의 부분을 만지라고 말하려면 어떻게 말할까요?', withOthers(say(it), BODY.map(say)), say(it), '그림 속 몸의 부분 이름을 영어로 먼저 떠올려 봐. 그 이름을 문장 맨 끝에 넣어 보자!', big(it.e));
      }),
      G(K4, 'face-or-not', '얼굴과 몸', () => {
        const faces = BODY.filter((x) => x.face), limbs = BODY.filter((x) => x.limb);
        if (R(0, 1)) {
          const a = pick(limbs);
          return Q('다음 중 얼굴에 있는 부분이 아닌 것은 무엇일까요?', [lab(a), ...shuffle(faces).map(lab)], lab(a), '거울 앞에 서서 내 얼굴을 본다고 상상해 봐. 얼굴에서 찾을 수 없는 것은 무엇일까?');
        }
        const a = pick(faces);
        return Q('다음 중 얼굴에 있는 부분은 무엇일까요?', [lab(a), ...shuffle(limbs).slice(0, 3).map(lab)], lab(a), '거울 앞에 서서 내 얼굴을 본다고 상상해 봐. 보기 중 얼굴에서 찾을 수 있는 것은 무엇일까?');
      }),
      spellGen(K4, BODY, '몸의 부분 쓰기', '한 글자씩 소리 내어 읽어 봐. 비슷하게 생긴 다른 낱말과 헷갈리지 않게 끝 글자까지 잘 보자!'),
    ],
    qs: [
      { q: "선생님이 'Touch your ear.' 하고 말했어요. 어디를 만져야 할까요?", ch: ['귀', '코', '눈', '입'], a: '귀', h: '맨 끝 낱말을 잘 들어 봐. 소리를 듣는 곳이야!', tag: `${K4}.touch` },
      { q: '그림 속 몸의 부분을 영어로 하면 무엇일까요?', v: { t: 'big', text: '🦶' }, ch: ['foot', 'food', 'hand', 'leg'], a: 'foot', h: '신발을 신는 곳이야. 음식을 뜻하는 낱말과 철자가 비슷하니 끝 글자를 잘 봐!', tag: `${K4}.pic-to-word` },
      { q: "'입', 영어로 바르게 쓴 것은 무엇일까요?", ch: ['mouth', 'mouse', 'mous', 'mouht'], a: 'mouth', h: '쥐를 뜻하는 낱말과 헷갈리지 않게 끝 두 글자를 잘 살펴봐!', tag: `${K4}.spelling` },
    ],
    hunt: [
      ["'Touch your nose.' 하면 만질 곳 그림을 든 몬스터를 찾아라!", '👃', ['👂', '👁️', '👄', '✋']],
      ['발의 영어 팻말을 든 몬스터를 찾아라!', 'foot', ['food', 'hand', 'leg', 'head']],
      ['입을 영어로 바르게 쓴 팻말을 든 몬스터를 찾아라!', 'mouth', ['mouse', 'mous', 'eye', 'ear']],
    ],
    pairs: BODY.map((x) => [x.ko, x.en]), pairRel: '우리말과 영어 이름',
  });

  /* ---------- 과일과 음식 ---------- */
  // pl: 'I like ~.'에 넣을 때 쓰는 꼴 (셀 수 있는 것은 -s를 붙인 여러 개 꼴, 우유·빵 같은 것은 그대로)
  const FOOD = [
    { en: 'apple', ko: '사과', e: '🍎', pl: 'apples', fruit: 1, bad: ['aple', 'appel', 'apply'] },
    { en: 'banana', ko: '바나나', e: '🍌', pl: 'bananas', fruit: 1, bad: ['banena', 'bananna', 'banan'] },
    { en: 'grape', ko: '포도', e: '🍇', pl: 'grapes', fruit: 1, bad: ['grap', 'graep', 'grabe'] },
    { en: 'orange', ko: '오렌지', e: '🍊', pl: 'oranges', fruit: 1, bad: ['orenge', 'oragne', 'orang'] },
    { en: 'strawberry', ko: '딸기', e: '🍓', pl: 'strawberries', fruit: 1, bad: ['strawbery', 'strowberry', 'strawberri'] },
    { en: 'milk', ko: '우유', e: '🥛', pl: 'milk', bad: ['mikl', 'melk', 'milc'] },
    { en: 'bread', ko: '빵', e: '🍞', pl: 'bread', bad: ['bred', 'braed', 'bead'] },
    { en: 'egg', ko: '달걀', e: '🥚', pl: 'eggs', bad: ['eg', 'agg', 'egq'] },
    { en: 'rice', ko: '밥', e: '🍚', pl: 'rice', bad: ['rics', 'lice', 'rise'] },
    { en: 'pizza', ko: '피자', e: '🍕', pl: 'pizza', bad: ['piza', 'pizze', 'pitza'] },
    { en: 'cheese', ko: '치즈', e: '🧀', pl: 'cheese', bad: ['chese', 'cheeze', 'chess'] },
    { en: 'juice', ko: '주스', e: '🧃', pl: 'juice', bad: ['juise', 'jucie', 'joice'] },
    { en: 'cookie', ko: '쿠키', e: '🍪', pl: 'cookies', bad: ['coocie', 'cokie', 'kookie'] },
    { en: 'carrot', ko: '당근', e: '🥕', pl: 'carrots', bad: ['carot', 'carret', 'karrot'] },
  ];
  const K5 = '2-eng-1-5';
  const likeEn = (x) => `I like ${x.pl}.`;
  const likeKo = (x) => `나는 ${x.ko}${kj(x.ko, '을', '를')} 좋아해.`;
  const foodLab = (x) => `${x.e} ${x.en}`;
  defineUnit(K5, {
    title: '과일과 음식',
    sc: [
      ['맛있는 과일! 사과는 apple, 바나나는 banana, 포도는 grape야.', { t: 'list', items: ['🍎 apple', '🍌 banana', '🍇 grape'] }],
      ['우유는 milk, 빵은 bread, 달걀은 egg!', { t: 'list', items: ['🥛 milk', '🍞 bread', '🥚 egg'] }],
      ['좋아하는 음식을 말할 때는 I like! I like milk. 나는 우유를 좋아해.', { t: 'word', text: 'I like milk.', sub: '🥛 나는 우유를 좋아해.' }],
      ['사과처럼 하나, 둘 셀 수 있는 음식은 끝에 s를 붙여 말해. I like apples!', { t: 'word', text: 'I like apples.', sub: '🍎🍎 나는 사과를 좋아해.' }],
    ],
    gens: [
      picGen(K5, FOOD, '과일과 음식 이름', '그림 속 음식을 영어로 하면 무엇일까요?', '그림 속 음식을 우리말로 먼저 말해 봐. 그다음 영상에서 배운 영어 이름을 떠올려 보자!'),
      meanGen(K5, FOOD, '과일과 음식 이름', '그 음식의 모양과 맛을 떠올리며 영상에서 본 그림을 생각해 봐!', '그 음식을 떠올리며 영상에서 배운 영어 이름을 생각해 봐!'),
      G(K5, 'say-like', '좋아하는 음식 (I like ~)', () => {
        const it = pick(FOOD);
        return Q('그림 속 음식을 좋아한다고 말하려면 어떻게 말할까요?', withOthers(likeEn(it), FOOD.map(likeEn)), likeEn(it), '좋아한다고 말할 때는 I like로 시작해. 그 뒤에 그림 속 음식 이름이 오는지 살펴봐!', big(it.e));
      }),
      G(K5, 'like-meaning', '좋아하는 음식 (I like ~)', () => {
        const it = pick(FOOD);
        return Q(`'${likeEn(it)}', 우리말 뜻은 무엇일까요?`, withOthers(likeKo(it), FOOD.map(likeKo)), likeKo(it), '문장 맨 끝의 음식 이름이 무엇인지 먼저 떠올려 봐!');
      }),
      G(K5, 'fruit-or-not', '과일 찾기', () => {
        const fr = FOOD.filter((x) => x.fruit), no = FOOD.filter((x) => !x.fruit);
        if (R(0, 1)) {
          const a = pick(no);
          return Q('다음 중 과일이 아닌 것은 무엇일까요?', [foodLab(a), ...shuffle(fr).slice(0, 3).map(foodLab)], foodLab(a), '나무나 덩굴에 열리는 달콤한 열매가 과일이야. 그렇지 않은 것을 찾아봐!');
        }
        const a = pick(fr);
        return Q('다음 중 과일은 무엇일까요?', [foodLab(a), ...shuffle(no).slice(0, 3).map(foodLab)], foodLab(a), '나무나 덩굴에 열리는 달콤한 열매가 과일이야. 그림을 잘 살펴봐!');
      }),
      spellGen(K5, FOOD, '음식 이름 쓰기', '한 글자씩 소리 내어 읽어 봐. 빠진 글자나 자리가 바뀐 글자가 없는지 살펴보자!'),
    ],
    qs: [
      { q: '그림 속 음식을 좋아한다고 말하려면 어떻게 말할까요?', v: { t: 'big', text: '🍌' }, ch: ['I like bananas.', 'I like apples.', 'I like milk.', 'I like bread.'], a: 'I like bananas.', h: '그림 속 과일의 영어 이름을 먼저 떠올려 봐. 그 이름이 들어간 문장을 찾아보자!', tag: `${K5}.say-like` },
      { q: "'I like bread.', 우리말 뜻은 무엇일까요?", ch: ['나는 빵을 좋아해.', '나는 우유를 좋아해.', '나는 밥을 좋아해.', '나는 달걀을 좋아해.'], a: '나는 빵을 좋아해.', h: '문장 맨 끝 낱말이 어떤 음식인지 떠올려 봐. 아침에 토스트로 구워 먹기도 해!', tag: `${K5}.like-meaning` },
      { q: '다음 중 과일이 아닌 것은 무엇일까요?', ch: ['🥛 milk', '🍎 apple', '🍇 grape', '🍊 orange'], a: '🥛 milk', h: '나무나 덩굴에 열리는 열매가 과일이야. 컵에 따라 마시는 것은 무엇일까?', tag: `${K5}.fruit-or-not` },
    ],
    hunt: [
      ['우유의 영어 팻말을 든 몬스터를 찾아라!', 'milk', ['bread', 'juice', 'egg', 'rice']],
      ['과일이 아닌 음식 그림을 든 몬스터를 찾아라!', '🍞', ['🍎', '🍌', '🍇', '🍓']],
      ["'banana'를 바르게 쓴 팻말을 든 몬스터를 찾아라!", 'banana', ['banena', 'bananna', 'banan']],
    ],
    pairs: FOOD.slice(0, 9).map((x) => [x.e, x.en]), pairRel: '그림과 음식 이름',
  });

  /* =====================================================================
     2학기
     ===================================================================== */
  /* ---------- 학교 물건 ---------- */
  // art: "It's ~ ___." 에 쓰는 관사 (eraser 는 모음 소리로 시작해 an) · 지우개는 알맞은 그림 문자가 없어 글로만 씀
  const SCHOOL = [
    { en: 'pencil', ko: '연필', e: '✏️', art: 'a', bad: ['pensil', 'pencel', 'pancil'] },
    { en: 'eraser', ko: '지우개', e: null, art: 'an', bad: ['erazer', 'ereser', 'iraser'] },
    { en: 'book', ko: '책', e: '📕', art: 'a', bad: ['bok', 'boak', 'dook'] },
    { en: 'bag', ko: '가방', e: '🎒', art: 'a', bad: ['beg', 'bak', 'dag'] },
    { en: 'ruler', ko: '자', e: '📏', art: 'a', bad: ['ruller', 'rular', 'luler'] },
    { en: 'crayon', ko: '크레용', e: '🖍️', art: 'a', bad: ['creyon', 'crayom', 'crayun'] },
    { en: 'pen', ko: '펜', e: '🖊️', art: 'a', bad: ['pan', 'pin', 'pem'] },
    { en: 'chair', ko: '의자', e: '🪑', art: 'a', bad: ['chiar', 'cheir', 'chare'] },
    { en: 'clock', ko: '시계', e: '🕐', art: 'a', bad: ['clok', 'colck', 'crock'] },
  ];
  const itsA = (x) => `It's ${x.art} ${x.en}.`;
  const NOT_ANSWER = ['Yes, I can.', "I'm happy.", 'Hello!', 'Thank you.', 'I like milk.', 'Good night.'];
  const S1 = '2-eng-2-1';
  defineUnit(S1, {
    title: '학교 물건',
    sc: [
      ['교실에 있는 물건이야. 연필은 pencil, 지우개는 eraser, 책은 book!', { t: 'list', items: ['✏️ pencil', '지우개 eraser', '📕 book'] }],
      ['가방은 bag, 자는 ruler, 크레용은 crayon이야.', { t: 'list', items: ['🎒 bag', '📏 ruler', '🖍️ crayon'] }],
      ["What's this? 하고 물으면 '이것은 무엇이니?'라는 뜻이야. It's a pencil. 이건 연필이야! 하고 대답해.", { t: 'pair', l: "What's this?", r: "It's a pencil." }],
      ["eraser처럼 모음 소리로 시작하는 낱말 앞에는 a 대신 an을 써. It's an eraser!", { t: 'word', text: "It's an eraser.", sub: '이건 지우개야.' }],
    ],
    gens: [
      picGen(S1, SCHOOL, '학교 물건 이름', '그림 속 물건을 영어로 하면 무엇일까요?', '그림 속 물건을 우리말로 먼저 말해 봐. 내 필통이나 교실에서 본 물건이지?'),
      meanGen(S1, SCHOOL, '학교 물건 이름', '영상에서 본 교실 물건을 떠올려 봐. 내 필통 속 물건들도 생각해 보자!', '그 물건을 떠올리며 영상에서 배운 영어 이름을 생각해 봐!'),
      G(S1, 'whats-this', "물건 묻고 답하기 (What's this?)", () => {
        const it = pick(SCHOOL), pool = SCHOOL.filter((x) => x !== it).map(itsA);
        const ch = it.art === 'an' ? [itsA(it), `It's a ${it.en}.`, ...shuffle(pool)] : withOthers(itsA(it), pool);
        if (it.e) return Q('그림을 보고 B의 대답으로 알맞은 것은 무엇일까요?', ch, itsA(it), "It's 다음에 그림 속 물건 이름이 오는 대답을 찾아봐!", { p: "A: What's this?", v: { t: 'big', text: it.e } });
        return Q(`B가 들고 있는 물건은 ${it.ko}${kj(it.ko, '이에요', '예요')}. B의 대답으로 알맞은 것은 무엇일까요?`, ch, itsA(it), '물건 이름이 모음 소리로 시작하면 앞에 붙는 말이 달라져. 영상에서 배운 규칙을 떠올려 봐!', { p: "A: What's this?" });
      }),
      G(S1, 'answer-pick', "물건 묻고 답하기 (What's this?)", () => {
        const it = pick(SCHOOL);
        return Q("'What's this?' 하고 물었을 때 알맞은 대답은 무엇일까요?", withOthers(itsA(it), NOT_ANSWER), itsA(it), "'이것은 무엇이니?' 하고 묻는 말이야. 물건 이름을 알려 주는 대답을 찾아보자!");
      }),
      G(S1, 'a-or-an', 'a와 an', () => {
        const it = R(0, 1) ? SCHOOL[1] : pick(SCHOOL);
        return Q(`It's ___ ${it.en}. 빈칸에 들어갈 말은 무엇일까요?`, ['a', 'an', 'is', 'are'], it.art, '빈칸 뒤 낱말의 첫소리를 들어 봐. 모음 소리로 시작하는지, 자음 소리로 시작하는지 살펴보자!');
      }, 2),
      spellGen(S1, SCHOOL, '학교 물건 쓰기', '한 글자씩 소리 내어 읽어 봐. 빠진 글자나 바뀐 글자가 없는지 살펴보자!'),
    ],
    qs: [
      { p: "A: What's this?", q: '그림을 보고 B의 대답으로 알맞은 것은 무엇일까요?', v: { t: 'big', text: '📏' }, ch: ["It's a ruler.", "It's a pencil.", "It's a book.", "It's a bag."], a: "It's a ruler.", h: '그림 속 물건은 길이를 잴 때 써. 그 물건의 영어 이름이 들어간 대답을 찾아봐!', tag: `${S1}.whats-this` },
      { q: "It's ___ eraser. 빈칸에 들어갈 말은 무엇일까요?", ch: ['an', 'a', 'is', 'are'], a: 'an', h: '지우개를 뜻하는 낱말은 모음 소리로 시작해. 영상에서 배운 규칙을 떠올려 봐!', tag: `${S1}.a-or-an` },
      { q: "'연필', 영어로 무엇일까요?", ch: ['pencil', 'pen', 'eraser', 'ruler'], a: 'pencil', h: '영상 첫 장면에서 본 물건이야. 펜과 헷갈리지 않게 끝까지 읽어 봐!', tag: `${S1}.meaning` },
    ],
    hunt: [
      ['자의 영어 팻말을 든 몬스터를 찾아라!', 'ruler', ['pencil', 'eraser', 'book', 'bag']],
      ["'eraser' 앞에 붙는 말을 든 몬스터를 찾아라!", 'an', ['a', 'is', 'are']],
      ["'pencil'에 맞는 그림을 든 몬스터를 찾아라!", '✏️', ['📏', '📕', '🎒', '🖍️']],
    ],
    pairs: SCHOOL.map((x) => [x.ko, x.en]), pairRel: '우리말과 영어 이름',
  });

  /* ---------- 날씨와 계절 ---------- */
  const WEATHER = [
    { en: 'sunny', ko: '맑아요', e: ['☀️', '🌞'] },
    { en: 'rainy', ko: '비가 와요', e: ['🌧️', '☔'] },
    { en: 'cloudy', ko: '흐려요', e: ['☁️', '🌥️'] },
    { en: 'snowy', ko: '눈이 와요', e: ['🌨️', '☃️'] },
    { en: 'windy', ko: '바람이 불어요', e: ['🌬️', '💨'] },
  ];
  // 가을은 미국식 기본 표현 fall 로 가르침
  const SEASONS = [
    { en: 'spring', ko: '봄', e: ['🌸', '🌷', '🐣'] },
    { en: 'summer', ko: '여름', e: ['🍉', '🏖️', '🌻'] },
    { en: 'fall', ko: '가을', e: ['🍁', '🍂', '🌰'] },
    { en: 'winter', ko: '겨울', e: ['⛄', '🧣', '🧤'] },
  ];
  const itIs = (x) => `It's ${x.en}.`;
  const S2 = '2-eng-2-2';
  defineUnit(S2, {
    title: '날씨와 계절',
    sc: [
      ['오늘 날씨는 어때? 해가 쨍쨍하면 sunny, 비가 오면 rainy!', { t: 'list', items: ['☀️ sunny', '🌧️ rainy'] }],
      ['구름이 많으면 cloudy, 눈이 오면 snowy, 바람이 불면 windy야.', { t: 'list', items: ['☁️ cloudy', '🌨️ snowy', '🌬️ windy'] }],
      ["How's the weather? 하고 날씨를 물으면 It's sunny! 처럼 대답해.", { t: 'pair', l: "How's the weather?", r: "It's sunny." }],
      ['계절은 봄 spring, 여름 summer, 가을 fall, 겨울 winter! 이 순서로 돌고 돌아.', { t: 'list', items: ['🌸 spring', '🍉 summer', '🍁 fall', '⛄ winter'] }],
    ],
    gens: [
      picGen(S2, WEATHER, '날씨 낱말', '그림에 알맞은 날씨 낱말은 무엇일까요?', '그림 속 하늘을 보고 우리말로 날씨를 먼저 말해 봐!', 'weather-pic'),
      G(S2, 'hows-weather', "날씨 묻고 답하기 (How's the weather?)", () => {
        const it = pick(WEATHER);
        return Q('그림을 보고 B의 대답으로 알맞은 것은 무엇일까요?', withOthers(itIs(it), WEATHER.map(itIs)), itIs(it), "It's 다음에 그림 속 날씨를 나타내는 낱말이 오는 대답을 찾아봐!", { p: "A: How's the weather?", v: { t: 'big', text: one(it.e) } });
      }),
      meanGen(S2, WEATHER, '날씨 낱말', '하늘의 모습을 떠올려 봐. 해, 구름, 빗방울, 눈송이, 바람 중 무엇과 관련 있을까?', '그 날씨의 하늘을 떠올리며 영상에서 배운 영어 낱말을 생각해 봐!', 'weather-meaning'),
      picGen(S2, SEASONS, '계절 이름', '그림과 어울리는 계절은 영어로 무엇일까요?', '그림 속 꽃, 과일, 물건을 보고 어느 계절인지 우리말로 먼저 떠올려 봐!', 'season-pic'),
      G(S2, 'season-order', '계절 순서', () => {
        const i = R(0, 3), next = R(0, 1), ans = SEASONS[(i + (next ? 1 : 3)) % 4];
        return Q(`'${SEASONS[i].en}' 바로 ${next ? '다음' : '앞'}에 오는 계절은 무엇일까요?`, withOthers(ans.en, [...SEASONS.filter((x) => x !== SEASONS[i]).map((x) => x.en), 'sunny']), ans.en, '봄, 여름, 가을, 겨울 순서를 떠올려 봐. 겨울이 지나면 다시 봄이 와!');
      }, 2),
      meanGen(S2, SEASONS, '계절 이름', '계절마다 피는 꽃, 먹는 과일, 날씨를 떠올려 봐!', '영상에서 계절 그림 옆에 있던 영어 이름을 떠올려 봐!', 'season-meaning'),
    ],
    qs: [
      { p: "A: How's the weather?", q: '그림을 보고 B의 대답으로 알맞은 것은 무엇일까요?', v: { t: 'big', text: '☔' }, ch: ["It's rainy.", "It's sunny.", "It's snowy.", "It's windy."], a: "It's rainy.", h: '우산을 쓰는 날이야. 그 날씨를 나타내는 낱말을 떠올려 봐!', tag: `${S2}.hows-weather` },
      { q: "'summer' 바로 다음에 오는 계절은 무엇일까요?", ch: ['fall', 'spring', 'winter', 'sunny'], a: 'fall', h: '여름이 지나면 나뭇잎이 빨갛게 물드는 계절이 와. 그 계절의 영어 이름을 찾아봐!', tag: `${S2}.season-order` },
      { q: "영어 'snowy', 우리말로 무엇일까요?", ch: ['눈이 와요', '비가 와요', '맑아요', '흐려요'], a: '눈이 와요', h: '눈사람을 만들 수 있는 날을 떠올려 봐!', tag: `${S2}.weather-meaning` },
    ],
    hunt: [
      ['비 오는 날씨의 영어 팻말을 든 몬스터를 찾아라!', 'rainy', ['sunny', 'cloudy', 'snowy', 'windy']],
      ["'winter'에 어울리는 그림을 든 몬스터를 찾아라!", '⛄', ['🌸', '🍉', '🍁', '🌻']],
      ['봄의 영어 팻말을 든 몬스터를 찾아라!', 'spring', ['summer', 'fall', 'winter', 'sunny']],
    ],
    pairs: [...WEATHER, ...SEASONS].map((x) => [x.e[0], x.en]), pairRel: '그림과 영어 낱말',
  });

  /* ---------- 요일 ---------- */
  const DAYS = [
    { en: 'Monday', ko: '월요일', bad: ['Mondey', 'Munday', 'Manday'] },
    { en: 'Tuesday', ko: '화요일', bad: ['Tusday', 'Teusday', 'Tuesdy'] },
    { en: 'Wednesday', ko: '수요일', bad: ['Wensday', 'Wednsday', 'Wedensday'] },
    { en: 'Thursday', ko: '목요일', bad: ['Thirsday', 'Tursday', 'Thrusday'] },
    { en: 'Friday', ko: '금요일', bad: ['Fryday', 'Firday', 'Fridey'] },
    { en: 'Saturday', ko: '토요일', bad: ['Saterday', 'Satarday', 'Saturdy'] },
    { en: 'Sunday', ko: '일요일', bad: ['Sundey', 'Sonday', 'Sanday'] },
  ];
  const day = (i) => DAYS[((i % 7) + 7) % 7];
  const dayNames = DAYS.map((x) => x.en);
  const S3 = '2-eng-2-3';
  defineUnit(S3, {
    title: '요일',
    sc: [
      ['일주일은 일곱 날이야. 월요일 Monday, 화요일 Tuesday, 수요일 Wednesday!', { t: 'list', items: ['월 Monday', '화 Tuesday', '수 Wednesday'] }],
      ['목요일 Thursday, 금요일 Friday, 토요일 Saturday, 일요일 Sunday!', { t: 'list', items: ['목 Thursday', '금 Friday', '토 Saturday', '일 Sunday'] }],
      ['요일 이름은 모두 day로 끝나. 그리고 첫 글자는 언제나 큰 글자로 써!', { t: 'word', text: 'Monday', sub: '첫 글자는 큰 글자 M' }],
      ['Wednesday는 가운데 d를 소리 내지 않고 웬즈데이라고 읽어. 철자를 잘 기억해!', { t: 'word', text: 'Wednesday', sub: '웬즈데이 · 수요일' }],
    ],
    gens: [
      meanGen(S3, DAYS, '요일 이름', '월화수목금토일 순서를 떠올려 봐. 영상에서 본 요일 이름을 하나씩 불러 보자!', '우리말 요일이 몇 번째 날인지 세어 보고 영상에서 배운 영어 이름을 떠올려 봐!'),
      G(S3, 'next-day', '요일 순서', () => {
        const i = R(0, 6), ans = day(i + 1).en;
        return Q(`영어 요일에서 '${DAYS[i].en}' 바로 다음 날은 무엇일까요?`, withOthers(ans, dayNames.filter((x) => x !== DAYS[i].en)), ans, '문제 속 요일을 우리말로 먼저 바꿔 봐. 그다음 날을 영어로 떠올려 보자!');
      }),
      G(S3, 'prev-day', '요일 순서', () => {
        const i = R(0, 6), ans = day(i - 1).en;
        return Q(`영어 요일에서 '${DAYS[i].en}' 바로 앞 날은 무엇일까요?`, withOthers(ans, dayNames.filter((x) => x !== DAYS[i].en)), ans, '문제 속 요일을 우리말로 먼저 바꿔 봐. 그 전날을 영어로 떠올려 보자!');
      }),
      G(S3, 'seq-blank', '요일 순서', () => {
        const j = R(0, 6), k = R(1, 2), seq = [0, 1, 2, 3].map((t) => day(j + t).en), ans = seq[k];
        return Q(`요일 순서대로 쓸 때 물음표 자리에 들어갈 요일은 무엇일까요? ${seq.map((x, t) => (t === k ? '?' : x)).join(', ')}`, withOthers(ans, dayNames.filter((x) => !seq.includes(x) || x === ans)), ans, '물음표 앞뒤 요일을 우리말로 바꿔 봐. 그 사이에 오는 요일을 찾아보자!');
      }, 2),
      G(S3, 'spelling', '요일 쓰기', () => {
        const it = pick(DAYS);
        return Q(`'${it.ko}', 영어로 바르게 쓴 것은 무엇일까요?`, [it.en, it.en.toLowerCase(), ...shuffle(it.bad).slice(0, 2)], it.en, '요일 이름은 첫 글자를 큰 글자로 써. 한 글자씩 소리 내어 읽으며 철자도 확인해 보자!');
      }, 2),
      G(S3, 'weekend', '요일 이름', () => {
        const ans = pick(['Saturday', 'Sunday']);
        return Q('다음 중 학교에 가지 않는 주말 요일은 무엇일까요?', [ans, ...shuffle(dayNames.slice(0, 5)).slice(0, 3)], ans, '주말은 학교에 가지 않고 쉬는 날이야. 보기를 우리말 요일로 바꿔서 생각해 봐!');
      }),
    ],
    qs: [
      { q: "'목요일', 영어로 무엇일까요?", ch: ['Thursday', 'Tuesday', 'Wednesday', 'Friday'], a: 'Thursday', h: '화요일과 목요일 영어 이름은 둘 다 T로 시작해. 두 번째 글자를 잘 비교해 봐!', tag: `${S3}.meaning` },
      { q: "영어 요일에서 'Friday' 바로 다음 날은 무엇일까요?", ch: ['Saturday', 'Sunday', 'Thursday', 'Monday'], a: 'Saturday', h: '금요일 다음 날은 주말이 시작되는 날이야. 그날의 영어 이름을 찾아봐!', tag: `${S3}.next-day` },
      { q: "'수요일', 영어로 바르게 쓴 것은 무엇일까요?", ch: ['Wednesday', 'Wensday', 'wednesday', 'Wednsday'], a: 'Wednesday', h: '소리 나지 않는 글자가 숨어 있어. 첫 글자가 큰 글자인지도 확인해 봐!', tag: `${S3}.spelling` },
    ],
    hunt: [
      ['금요일의 영어 팻말을 든 몬스터를 찾아라!', 'Friday', ['Monday', 'Sunday', 'Tuesday', 'Thursday']],
      ["'Monday' 바로 다음 요일을 든 몬스터를 찾아라!", 'Tuesday', ['Sunday', 'Thursday', 'Friday', 'Saturday']],
      ['수요일을 바르게 쓴 팻말을 든 몬스터를 찾아라!', 'Wednesday', ['Wensday', 'wednesday', 'Wednsday']],
    ],
    pairs: DAYS.map((x) => [x.ko, x.en]), pairRel: '우리말과 영어 요일',
  });

  /* ---------- 할 수 있어요 (can) ---------- */
  // st: '~ 수 있어요' 앞에 붙는 우리말
  const ACTS = [
    { en: 'swim', ko: '수영하다', st: '수영할', e: '🏊' },
    { en: 'run', ko: '달리다', st: '달릴', e: '🏃' },
    { en: 'jump', ko: '점프하다', st: '점프할', e: '🦘' },
    { en: 'sing', ko: '노래하다', st: '노래할', e: '🎤' },
    { en: 'dance', ko: '춤추다', st: '춤출', e: '💃' },
    { en: 'skate', ko: '스케이트를 타다', st: '스케이트를 탈', e: '⛸️' },
    { en: 'ski', ko: '스키를 타다', st: '스키를 탈', e: '⛷️' },
    { en: 'cook', ko: '요리하다', st: '요리할', e: '🍳' },
    { en: 'ride a bike', ko: '자전거를 타다', st: '자전거를 탈', e: '🚴' },
  ];
  const CAN_REPLY = ['Yes, I can.', "No, I can't.", 'Yes, I am.', "No, I'm not."];
  const S4 = '2-eng-2-4';
  defineUnit(S4, {
    title: '할 수 있어요 (can)',
    sc: [
      ['할 수 있는 것을 말할 때는 I can! I can swim. 나는 수영할 수 있어.', { t: 'word', text: 'I can swim.', sub: '🏊 나는 수영할 수 있어.' }],
      ['run 달리다, jump 점프하다, sing 노래하다, dance 춤추다!', { t: 'list', items: ['🏃 run', '🦘 jump', '🎤 sing', '💃 dance'] }],
      ['친구에게 물어볼 때는 Can you 다음에 동작을 말해. Can you jump? 너는 점프할 수 있니?', { t: 'word', text: 'Can you jump?', sub: '너는 점프할 수 있니?' }],
      ["할 수 있으면 Yes, I can. 못 하면 No, I can't. 하고 대답해!", { t: 'pair', l: '👍 Yes, I can.', r: "👎 No, I can't." }],
    ],
    gens: [
      picGen(S4, ACTS, '동작 낱말', '그림 속 동작을 영어로 하면 무엇일까요?', '그림 속 동작을 몸으로 따라 해 보고 우리말로 먼저 말해 봐!', 'pic-to-verb'),
      meanGen(S4, ACTS, '동작 낱말', '그 동작을 몸으로 직접 따라 해 보며 우리말로 떠올려 봐!', '그 동작을 몸으로 따라 해 보며 영상에서 배운 영어 낱말을 떠올려 봐!', 'verb-meaning'),
      G(S4, 'i-can', '할 수 있다고 말하기 (I can ~)', () => {
        const it = pick(ACTS), say = (x) => `I can ${x.en}.`;
        return Q(`'나는 ${it.st} 수 있어요.'를 영어로 하면 무엇일까요?`, [say(it), `Can you ${it.en}?`, ...shuffle(ACTS.filter((x) => x !== it)).map(say)], say(it), '할 수 있다고 말할 때는 I can으로 시작해. 그 뒤에 오는 동작 낱말을 잘 살펴봐!');
      }),
      G(S4, 'reply', "대답하기 (Yes, I can. / No, I can't.)", () => {
        const it = pick(ACTS), yes = R(0, 1), ans = yes ? CAN_REPLY[0] : CAN_REPLY[1];
        return Q(`B는 ${it.st} 수 ${yes ? '있어요' : '없어요'}. B의 대답으로 알맞은 것은 무엇일까요?`, CAN_REPLY, ans, 'Can you로 물으면 대답에도 can을 넣어. 할 수 있는지 없는지에 따라 앞부분이 달라져!', { p: `A: Can you ${it.en}?` });
      }),
      G(S4, 'ask', '물어보기 (Can you ~?)', () => {
        const it = pick(ACTS), ans = `Can you ${it.en}?`;
        return Q(`친구에게 ${it.st} 수 있는지 물어보려면 어떻게 말할까요?`, [ans, `I can ${it.en}.`, ...shuffle(ACTS.filter((x) => x !== it)).map((x) => `Can you ${x.en}?`)], ans, '물어볼 때는 Can you로 시작하고 끝에 물음표를 붙여. 동작 낱말도 맞는지 확인해 봐!');
      }, 2),
      G(S4, 'sentence-meaning', '할 수 있다고 말하기 (I can ~)', () => {
        const it = pick(ACTS), others = shuffle(ACTS.filter((x) => x !== it));
        if (R(0, 1)) return Q(`'I can ${it.en}.', 우리말 뜻은 무엇일까요?`, [`나는 ${it.st} 수 있어.`, `너는 ${it.st} 수 있니?`, ...others.map((x) => `나는 ${x.st} 수 있어.`)], `나는 ${it.st} 수 있어.`, 'I can은 내가 할 수 있다는 말이야. 뒤에 오는 동작 낱말의 뜻을 떠올려 봐!');
        return Q(`'Can you ${it.en}?', 우리말 뜻은 무엇일까요?`, [`너는 ${it.st} 수 있니?`, `나는 ${it.st} 수 있어.`, ...others.map((x) => `너는 ${x.st} 수 있니?`)], `너는 ${it.st} 수 있니?`, 'Can you로 시작하면 친구에게 묻는 말이야. 뒤에 오는 동작 낱말의 뜻을 떠올려 봐!');
      }),
    ],
    qs: [
      { p: 'A: Can you swim?', q: 'B는 수영할 수 없어요. B의 대답으로 알맞은 것은 무엇일까요?', ch: ["No, I can't.", 'Yes, I can.', 'Yes, I am.', "No, I'm not."], a: "No, I can't.", h: '못 한다고 대답할 때는 can 뒤에 무엇이 붙는지 영상을 떠올려 봐!', tag: `${S4}.reply` },
      { q: "'나는 노래할 수 있어요.'를 영어로 하면 무엇일까요?", ch: ['I can sing.', 'I can dance.', 'Can you sing?', 'I can swim.'], a: 'I can sing.', h: '내가 할 수 있다고 말하는 문장이야. 노래하다를 뜻하는 낱말을 떠올려 봐!', tag: `${S4}.i-can` },
      { q: '그림 속 동작을 영어로 하면 무엇일까요?', v: { t: 'big', text: '⛷️' }, ch: ['ski', 'skate', 'swim', 'run'], a: 'ski', h: '눈 덮인 산에서 하는 운동이야. 얼음 위에서 타는 것과 헷갈리지 마!', tag: `${S4}.pic-to-verb` },
    ],
    hunt: [
      ["'춤추다'의 영어 팻말을 든 몬스터를 찾아라!", 'dance', ['swim', 'sing', 'jump', 'run']],
      ["'I can swim.'에 맞는 그림을 든 몬스터를 찾아라!", '🏊', ['🏃', '🎤', '💃', '⛷️']],
      ["'할 수 없다'를 뜻하는 말을 든 몬스터를 찾아라!", "can't", ['can', 'am', 'is', 'do']],
    ],
    pairs: ACTS.slice(0, 8).map((x) => [x.e, x.en]), pairRel: '그림과 동작 낱말',
  });

  /* ---------- 어디에 있을까 (in·on·under) ---------- */
  const THINGS = [
    { en: 'cat', ko: '고양이', e: '🐱' }, { en: 'dog', ko: '강아지', e: '🐶' }, { en: 'ball', ko: '공', e: '⚽' },
    { en: 'book', ko: '책', e: '📕' }, { en: 'rabbit', ko: '토끼', e: '🐰' },
  ];
  // inOK: 'in the ~'가 자연스러운 곳 (속이 빈 물건)
  const PLACES = [
    { en: 'box', ko: '상자', e: '📦', inOK: 1 }, { en: 'bag', ko: '가방', e: '🎒', inOK: 1 }, { en: 'basket', ko: '바구니', e: '🧺', inOK: 1 },
    { en: 'bed', ko: '침대', e: '🛏️' }, { en: 'chair', ko: '의자', e: '🪑' },
  ];
  const PREPS = [{ en: 'in', ko: '안' }, { en: 'on', ko: '위' }, { en: 'under', ko: '아래' }];
  const PREP_MEAN = [...PREPS.map((x) => ({ en: x.en, ko: `${x.ko}에` })), { en: 'by', ko: '옆에' }];
  const placeFor = (pr, not) => pick(PLACES.filter((x) => x !== not && (pr.en !== 'in' || x.inOK)));
  const scene = () => {
    const t = pick(THINGS), pr = pick(PREPS), p = placeFor(pr);
    return { t, pr, p, ko: `${t.e} ${t.ko}${kj(t.ko, '이', '가')} ${p.e} ${p.ko} ${pr.ko}에 있어요.` };
  };
  const S5 = '2-eng-2-5';
  defineUnit(S5, {
    title: '어디에 있을까 (in·on·under)',
    sc: [
      ['in은 안에! 고양이가 상자 속에 쏙 들어가 있으면 The cat is in the box.', { t: 'word', text: 'in 안에', sub: '🐱 The cat is in the box.' }],
      ['on은 위에! 고양이가 상자 위에 올라가 있으면 The cat is on the box.', { t: 'list', items: ['🐱', '📦', 'on 위에'] }],
      ['under는 아래에! 고양이가 상자 밑에 있으면 The cat is under the box.', { t: 'list', items: ['📦', '🐱', 'under 아래에'] }],
      ["Where is the cat? 하고 물으면 고양이가 어디 있는지 묻는 거야. It's on the box! 하고 대답해.", { t: 'pair', l: 'Where is the cat?', r: "It's on the box." }],
    ],
    gens: [
      meanGen(S5, PREP_MEAN, '위치 낱말 (in·on·under)', '영상에서 고양이와 상자가 어떻게 놓여 있었는지 떠올려 봐!', '영상에서 고양이가 상자의 어디에 있었는지 떠올리며 영어 낱말을 생각해 봐!', 'prep-meaning'),
      G(S5, 'blank-prep', '위치 낱말 (in·on·under)', () => {
        const s = scene();
        return Q(`${s.ko} The ${s.t.en} is ___ the ${s.p.en}. 빈칸에 알맞은 말은 무엇일까요?`, ['in', 'on', 'under', 'by'], s.pr.en, '물건이 어디에 있는지 우리말 문장을 다시 읽어 봐. 그 위치를 뜻하는 영어 낱말을 떠올려 보자!');
      }),
      G(S5, 'sentence-place', '위치 문장 읽기', () => {
        const s = scene(), ans = `${s.p.ko} ${s.pr.ko}에`, op = placeFor(s.pr, s.p);
        return Q(`'The ${s.t.en} is ${s.pr.en} the ${s.p.en}.' ${s.t.ko}${kj(s.t.ko, '은', '는')} 어디에 있을까요?`, [ans, ...PREPS.filter((x) => x !== s.pr).map((x) => `${s.p.ko} ${x.ko}에`), `${op.ko} ${s.pr.ko}에`], ans, '문장 가운데 위치 낱말의 뜻을 먼저 떠올리고, 맨 끝 낱말이 어떤 물건인지 확인해 봐!');
      }),
      G(S5, 'where-answer', '위치 묻고 답하기 (Where is ~?)', () => {
        const s = scene(), say = (pr, p) => `It's ${pr.en} the ${p.en}.`, ans = say(s.pr, s.p);
        return Q(`${s.ko} B의 대답으로 알맞은 것은 무엇일까요?`, [ans, ...PREPS.filter((x) => x !== s.pr).map((x) => say(x, s.p)), say(s.pr, placeFor(s.pr, s.p))], ans, '위치 낱말과 물건 이름이 모두 맞는지 하나씩 확인해 봐!', { p: `A: Where is the ${s.t.en}?` });
      }, 2),
      G(S5, 'place-word', '물건 이름', () => {
        const all = [...PLACES, ...THINGS], it = pick(all);
        return Q('그림 속 물건을 영어로 하면 무엇일까요?', withOthers(it.en, all.map((x) => x.en)), it.en, '그림 속 물건을 우리말로 먼저 말해 봐. 영상과 문제에서 본 영어 이름을 떠올려 보자!', big(it.e));
      }),
    ],
    qs: [
      { q: '🐶 강아지가 🛏️ 침대 아래에 있어요. The dog is ___ the bed. 빈칸에 알맞은 말은 무엇일까요?', ch: ['under', 'on', 'in', 'by'], a: 'under', h: '영상에서 고양이가 상자 밑에 있던 장면을 떠올려 봐. 그때 쓴 낱말이야!', tag: `${S5}.blank-prep` },
      { q: "'The ball is in the bag.' 공은 어디에 있을까요?", ch: ['가방 안에', '가방 위에', '가방 아래에', '상자 안에'], a: '가방 안에', h: '위치 낱말의 뜻을 먼저 떠올리고, 맨 끝 낱말이 어떤 물건인지 확인해 봐!', tag: `${S5}.sentence-place` },
      { p: 'A: Where is the cat?', q: '🐱 고양이가 📦 상자 위에 있어요. B의 대답으로 알맞은 것은 무엇일까요?', ch: ["It's on the box.", "It's in the box.", "It's under the box.", "It's on the bed."], a: "It's on the box.", h: '위를 뜻하는 영어 낱말과 상자를 뜻하는 낱말이 모두 들어 있는지 확인해 봐!', tag: `${S5}.where-answer` },
    ],
    hunt: [
      ["'위에'라는 뜻의 영어 팻말을 든 몬스터를 찾아라!", 'on', ['in', 'under', 'by', 'at']],
      ["'under'의 뜻을 든 몬스터를 찾아라!", '아래에', ['위에', '안에', '옆에']],
      ["'basket'에 맞는 그림을 든 몬스터를 찾아라!", '🧺', ['📦', '🎒', '🛏️', '🪑']],
    ],
    pairs: [['안에', 'in'], ['위에', 'on'], ['아래에', 'under'], ['상자', 'box'], ['침대', 'bed'], ['의자', 'chair'], ['바구니', 'basket']], pairRel: '우리말과 영어',
  });
})();

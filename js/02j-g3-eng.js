/* 별빛 학습지 — 3학년 영어 진도 단원 (1학기 5단원 · 2학기 6단원) */
'use strict';
/* 3~6학년 영어 교과서는 출판사마다 단원이 달라서, 2022 개정 교과서(미래엔·동아)에 공통으로 나오는
   주제로 단원을 짰습니다. 1·2학년 별빛 기초 영어에서 배운 낱말·문형(What's this? / I like ~. / I can ~. /
   How's the weather?)을 넓혀, 이름 소개 · this와 that · Is it ~? · 교실 지시 · How many ~? · Do you like ~? ·
   Do you have ~? · I can't ~ · How old ~? · Are you ~? · 기온 낱말까지 다룹니다.
   문장·대화·힌트는 모두 자체 집필. 전역 이름을 만들지 않도록 파일 전체를 즉시 실행 함수 안에 둡니다.
   단원 수가 많아 한 파일에 둠 (11단원이 공통 도우미를 함께 써서 800줄을 조금 넘습니다). */
(() => {
  /* ---------- 공통 도우미 ---------- */
  const big = (text) => ({ v: { t: 'big', text } });
  const G = (key, name, label, make, diff = 1) => ({ tag: `${key}.${name}`, label, diff, make });
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const eul = (w) => kj(w, '을', '를');
  const iga = (w) => kj(w, '이', '가');
  const NAMES = ['Mina', 'Jiho', 'Sora', 'Minsu', 'Yuna', 'Junho', 'Tom', 'Amy', 'Ben', 'Kate'];
  const twoNames = () => shuffle(NAMES).slice(0, 2);
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  // 헷갈리기 쉬운 이웃 수 (하나 차이 · 두 차이 · teen 이 붙고 안 붙고)
  const nearNums = (n) => [n - 1, n + 1, n - 2, n + 2, n + 10, n - 10].filter((x) => x >= 1 && x <= 20 && x !== n);
  // 정답 + 오답 목록 → 4지선다 (오답은 섞어서 3개)
  const mc = (q, a, wrongs, h, extra) => Q(q, [a, ...shuffle(uniq(wrongs).filter((w) => w !== String(a))).slice(0, 3)], a, h, extra);
  const DIALOG_Q = '대화의 빈칸에 알맞은 말은 무엇일까요?';
  // 대화 빈칸: items = [(이름1, 이름2) => [대화, 정답, 오답들, 힌트, 그림?]]
  const blankGen = (key, name, label, items, diff = 1) => G(key, name, label, () => {
    const [a, b] = twoNames(), [p, ans, wrongs, h, e] = pick(items)(a, b);
    return mc(DIALOG_Q, ans, wrongs, h, { p, ...(e ? big(e) : {}) });
  }, diff);
  // 영어 ↔ 우리말 뜻 (방향은 무작위) · pairs = [[영어, 우리말], ...]
  const meanGen = (key, name, label, pairs, hEK, hKE) => G(key, name, label, () => {
    const [en, ko] = pick(pairs);
    return R(0, 1)
      ? mc(`영어 '${en}', 우리말 뜻은 무엇일까요?`, ko, pairs.map((x) => x[1]), hEK)
      : mc(`'${ko}', 영어로 무엇일까요?`, en, pairs.map((x) => x[0]), hKE);
  });
  // 문형 뜻: pats = [[낱말 => 영어 문장, 낱말 => 우리말 문장], ...]
  // 오답 = 같은 낱말의 다른 문형 + 다른 낱말의 같은 문형 (문형과 낱말을 둘 다 살피게 함)
  const patternGen = (key, name, label, items, pats, hEK, hKE) => G(key, name, label, () => {
    const it = pick(items), k = R(0, pats.length - 1), toKo = R(0, 1), others = shuffle(items.filter((x) => x !== it));
    const f = (p, x) => pats[p][toKo](x), ans = f(k, it), shown = pats[k][1 - toKo](it);
    const wrongs = uniq([...pats.map((_, p) => f(p, it)), ...others.map((x) => f(k, x))]).filter((w) => w !== ans).slice(0, 3);
    return Q(toKo ? `영어 '${shown}', 우리말 뜻은 무엇일까요?` : `'${shown}', 영어로 무엇일까요?`, [ans, ...wrongs], ans, toKo ? hEK : hKE);
  }, 2);
  // 낱말 카드 순서: 보여 줄 카드는 정답 문장에서 만들고(첫 낱말은 소문자로), 오답 순서는 손으로 써 둔 것만 사용
  const lowFirst = (t) => (/^I($|')/.test(t) || NAMES.includes(t) ? t : t[0].toLowerCase() + t.slice(1));
  const orderGen = (key, name, label, items, h) => G(key, name, label, () => {
    const [ans, wrongs] = pick(items)(pick(NAMES));
    const words = ans.replace(/[.?!]$/, '').split(' ').map((t, i) => (i ? t : lowFirst(t)));
    let mix = shuffle(words);
    for (let i = 0; i < 9 && mix.join(' ') === words.join(' '); i++) mix = shuffle(words);
    return Q(`낱말 카드를 바르게 늘어놓은 문장은 무엇일까요? (${mix.join(', ')})`, [ans, ...shuffle(wrongs)], ans, h);
  }, 2);
  // 상황에 맞는 말: items = [상황, 정답, 함께 맞을 수 있어 오답에서 뺄 것들]
  const sitGen = (key, name, label, items, fmt, h, ask = '알맞은 말은 무엇일까요?') => G(key, name, label, () => {
    const [sit, ans, ex = []] = pick(items);
    return mc(`${sit} ${ask}`, fmt(ans), items.map((x) => x[1]).filter((x) => !ex.includes(x)).map(fmt), h);
  });
  // 바른 철자 고르기: items = { en, ko, e?, bad: [흔히 틀리는 철자 3개] }
  const spellGen = (key, name, label, items, h) => G(key, name, label, () => {
    const it = pick(items);
    return Q(`'${it.ko}', 영어로 바르게 쓴 것은 무엇일까요?`, [it.en, ...shuffle(it.bad)], it.en, h, it.e ? big(it.e) : {});
  }, 2);
  // Yes/No 대답 (오답으로는 다른 문형의 대답을 씀)
  const REPLIES = { do: ['Yes, I do.', "No, I don't."], am: ['Yes, I am.', "No, I'm not."], can: ['Yes, I can.', "No, I can't."], is: ['Yes, it is.', "No, it isn't."] };
  const replyChoices = (kind, yes) => {
    const [y, n] = REPLIES[kind], others = Object.keys(REPLIES).filter((k) => k !== kind).flatMap((k) => REPLIES[k]);
    return [yes ? y : n, yes ? n : y, ...shuffle(others).slice(0, 2)];
  };
  const ORDER_HINT = '영어 문장은 보통 누가, 어떻게 하는지, 무엇을 순서로 써. 묻는 문장은 묻는 낱말이 맨 앞에 와!';

  /* =====================================================================
     1학기 1단원 · 인사와 이름
     ===================================================================== */
  const K1 = '3-eng-1-1';
  const GREET_MEAN = [
    ['Hello.', '안녕.'], ['Good morning.', '좋은 아침이야.'], ["What's your name?", '너의 이름은 뭐니?'],
    ['My name is Mina.', '내 이름은 미나야.'], ["I'm Jiho.", '나는 지호야.'], ['Nice to meet you.', '만나서 반가워.'],
    ['Nice to meet you, too.', '나도 만나서 반가워.'], ['Goodbye.', '잘 가.'], ['See you later.', '나중에 보자.'],
  ];
  // (a: 말을 건 친구, b: 나) => [친구가 한 말, 알맞은 대답, 오답들, 힌트]
  const GREET_REPLY = [
    (a, b) => [`Hello, I'm ${a}.`, `Hi, I'm ${b}.`, [`Goodbye, ${a}.`, 'See you later.', 'Yes, I do.', "It's a ball."], '친구가 인사하며 이름을 알려 주었어. 나도 인사하고 내 이름을 알려 주는 대답을 찾아봐!'],
    (a, b) => ["What's your name?", pick([`My name is ${b}.`, `I'm ${b}.`]), ['Nice to meet you.', 'Goodbye.', 'Good morning.', "It's a pencil."], '친구가 내 이름을 묻고 있어. 이름을 알려 주는 대답을 찾아보자!'],
    (a, b) => [`Nice to meet you, ${b}.`, 'Nice to meet you, too.', ['Goodbye.', 'See you later.', "What's this?", 'Yes, I can.'], "처음 만나 반갑다는 말을 들었어. 나도 반갑다고 하려면 끝에 '나도'라는 말을 붙여 봐!"],
    (a, b) => [`Goodbye, ${b}.`, pick([`Bye, ${a}.`, 'See you later.']), ['Nice to meet you.', 'Good morning.', "What's your name?", 'Yes, I do.'], '친구가 헤어지며 인사했어. 헤어질 때 하는 인사를 찾아보자!'],
    (a, b) => [`Good morning, ${b}.`, `Good morning, ${a}.`, ['Goodbye.', 'See you later.', 'Nice to meet you, too.', "It's a book."], '아침에 만났을 때 하는 인사야. 아침 인사에는 아침 인사로 대답해 볼까?'],
  ];
  const GREET_BLANK = [
    (a, b) => [`A: Hi, I'm ${a}. / B: Hi, I'm ${b}. Nice to ___ you.`, 'meet', ['like', 'have', 'name'], '처음 만나서 반갑다고 말하는 문장이야. 만나다라는 뜻의 낱말을 떠올려 봐!'],
    (a, b) => [`A: What's your ___? / B: My name is ${b}.`, 'name', ['this', 'color', 'meet'], 'B가 자기 이름을 알려 주었어. A는 무엇을 물어본 걸까?'],
    (a, b) => [`A: Hello, I'm ${a}. / B: ___, I'm ${b}.`, 'Hi', ['Bye', 'Yes', 'No'], '처음 만났을 때 하는 인사를 떠올려 봐. 헤어질 때 하는 말은 아니야!'],
    () => ['A: Nice to meet you. / B: Nice to meet you, ___.', 'too', ['two', 'to', 'ten'], "'나도'라는 뜻의 낱말이야. 소리가 비슷한 낱말이 많으니 철자를 잘 보자!"],
    (a, b) => [`A: ___ is your name? / B: I'm ${b}.`, 'What', ['How', 'Who', 'Where'], "이름이 '무엇'인지 묻는 말이야. 무엇을 뜻하는 낱말을 찾아봐!"],
    (a, b) => [`A: Goodbye, ${b}. / B: See you ___, ${a}.`, 'later', ['meet', 'name', 'nice'], "'나중에 보자'라는 인사야. '나중에'를 뜻하는 낱말을 떠올려 봐!"],
    (a) => [`A: My ___ is ${a}. / B: Nice to meet you, ${a}.`, 'name', ['this', 'you', 'nice'], '자기를 소개하는 문장이야. 내 무엇을 알려 주는지 생각해 봐!'],
  ];
  const GREET_ORDER = [
    () => ["What's your name?", ["Your what's name?", "Name your what's?", "What's name your?"]],
    (n) => [`My name is ${n}.`, [`Name my is ${n}.`, `My is name ${n}.`, `${n} my name is.`]],
    () => ['Nice to meet you.', ['To nice meet you.', 'Nice meet to you.', 'Meet you nice to.']],
    () => ['See you later.', ['You see later.', 'Later see you.', 'See later you.']],
  ];
  const GREET_SIT = [
    ['처음 만난 친구에게 반갑다고 말해요.', 'Nice to meet you.', ['Nice to meet you, too.', 'Hello.']],
    ['친구의 이름이 궁금해요.', "What's your name?"],
    ['내 이름이 민수라고 소개해요.', 'My name is Minsu.'],
    ['아침에 학교 앞에서 선생님을 만났어요.', 'Good morning.', ['Hello.']],
    ['수업이 끝나고 친구와 헤어져요.', 'Goodbye.', ['See you later.']],
    ['친구가 먼저 반갑다고 인사했어요. 나도 반갑다고 대답해요.', 'Nice to meet you, too.', ['Nice to meet you.']],
    ['오후에 놀이터에서 친구를 만나 인사해요.', 'Hello.', ['Good morning.']],
    ['헤어지며 나중에 또 보자고 말해요.', 'See you later.', ['Goodbye.']],
  ];
  defineUnit(K1, {
    title: '인사와 이름',
    sc: [
      ["처음 만난 친구에게는 Hello! 하고 인사해. 그리고 I'm Mina. 하고 내 이름을 말하면 돼.", { t: 'word', text: "Hello, I'm Mina.", sub: '👋 안녕, 나는 미나야.' }],
      ["친구 이름이 궁금하면 What's your name? 하고 물어봐. My name is Jiho. 또는 I'm Jiho. 하고 대답해.", { t: 'list', items: ["What's your name?", 'My name is Jiho.', "I'm Jiho."] }],
      ['반가운 마음은 Nice to meet you! 친구도 Nice to meet you, too! 하고 대답해. too는 나도라는 뜻이야.', { t: 'list', items: ['Nice to meet you.', 'Nice to meet you, too.'] }],
      ['헤어질 때는 Goodbye! 또는 See you later! 하고 손을 흔들어 봐.', { t: 'list', items: ['👋 Goodbye.', '🙋 See you later.'] }],
    ],
    gens: [
      G(K1, 'reply', '알맞은 대답 고르기', () => {
        const [a, b] = twoNames(), [say, ans, wrongs, h] = pick(GREET_REPLY)(a, b);
        return mc(`친구가 '${say}' 하고 말했어요. 알맞은 대답은 무엇일까요?`, ans, wrongs, h);
      }),
      blankGen(K1, 'dialog-blank', '대화 빈칸 채우기', GREET_BLANK),
      meanGen(K1, 'meaning', '인사말 뜻', GREET_MEAN, '이 말을 언제 하는지 떠올려 봐. 만날 때일까, 헤어질 때일까, 이름을 물을 때일까?', '이 말을 하는 장면을 떠올리며 영상에서 배운 영어 인사를 생각해 봐!'),
      sitGen(K1, 'situation', '상황에 맞는 인사', GREET_SIT, (x) => x, '그때 우리말로 뭐라고 말하는지 먼저 떠올려 봐. 그 말과 뜻이 같은 영어를 찾아보자!'),
      orderGen(K1, 'word-order', '문장 순서', GREET_ORDER, ORDER_HINT),
    ],
    qs: [
      { q: "친구가 'What's your name?' 하고 물었어요. 알맞은 대답은 무엇일까요?", ch: ["I'm Yuna.", 'Nice to meet you.', 'Goodbye.', 'Good morning.'], a: "I'm Yuna.", h: '이름을 묻는 말이야. 내 이름을 알려 주는 대답을 찾아볼까?', tag: `${K1}.reply` },
      { q: "영어 'Nice to meet you.', 우리말 뜻은 무엇일까요?", ch: ['만나서 반가워.', '잘 가.', '좋은 아침이야.', '너의 이름은 뭐니?'], a: '만나서 반가워.', h: 'meet는 만나다, nice는 좋다는 뜻이야. 두 뜻을 합쳐 생각해 봐!', tag: `${K1}.meaning` },
      { p: "A: Hello, I'm Tom. / B: Hi, I'm Mina. Nice to ___ you.", q: DIALOG_Q, ch: ['meet', 'name', 'like', 'this'], a: 'meet', h: '처음 만나서 반갑다고 말하는 문장이야. 만나다라는 뜻의 낱말을 떠올려 봐!', tag: `${K1}.dialog-blank` },
    ],
    hunt: [
      ["'만나다'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'meet', ['name', 'like', 'have']],
      ["이름을 묻는 말 'What's your ___?'의 빈칸 팻말을 든 몬스터를 찾아라!", 'name', ['this', 'color', 'nice']],
      ['헤어질 때 하는 인사 팻말을 든 몬스터를 찾아라!', 'Goodbye', ['Hello', 'Hi', 'Nice']],
      ["'나도'라는 뜻의 영어 팻말을 든 몬스터를 찾아라!", 'too', ['two', 'to', 'ten']],
    ],
    pairs: [['Hello.', '안녕.'], ['Good morning.', '좋은 아침이야.'], ['Goodbye.', '잘 가.'], ['Nice to meet you.', '만나서 반가워.'], ["What's your name?", '너의 이름은 뭐니?'], ['See you later.', '나중에 보자.']], pairRel: '영어 인사와 우리말 뜻',
  });

  /* =====================================================================
     1학기 2단원 · 물건 이름 묻기 (2학년 What's this? 에 that · Is it ~? · 장난감 낱말을 더함)
     ===================================================================== */
  const K2 = '3-eng-1-2';
  const TOYS = [
    { e: '⚽', en: 'ball', ko: '공', bad: ['bal', 'balll', 'baal'] },
    { e: '🧸', en: 'teddy bear', ko: '곰 인형' },
    { e: '🪁', en: 'kite', ko: '연', bad: ['kait', 'kitte', 'kiet'] },
    { e: '🤖', en: 'robot', ko: '로봇', bad: ['robat', 'rabot', 'roobot'] },
    { e: '🪀', en: 'yo-yo', ko: '요요' },
    { e: '🚗', en: 'toy car', ko: '장난감 자동차' },
    { e: '🥁', en: 'drum', ko: '북', bad: ['drom', 'drumm', 'durm'] },
    { e: '🎈', en: 'balloon', ko: '풍선', bad: ['ballon', 'baloon', 'balloun'] },
    { e: '🧩', en: 'puzzle', ko: '퍼즐', bad: ['puzle', 'pazzle', 'puzzel'] },
    { e: '🚂', en: 'train', ko: '기차', bad: ['trian', 'trein', 'trane'] },
    { e: '🎸', en: 'guitar', ko: '기타', bad: ['gitar', 'guiter', 'quitar'] },
    { e: '✏️', en: 'pencil', ko: '연필', bad: ['pensil', 'pencel', 'pancil'] },
    { e: '📏', en: 'ruler', ko: '자', bad: ['rular', 'ruller', 'rooler'] },
    { e: '🎒', en: 'bag', ko: '가방' },
  ];
  const itsA = (x) => `It's a ${x.en}.`;
  defineUnit(K2, {
    title: '물건 이름 묻기',
    sc: [
      ["가까이 있는 물건이 궁금할 땐 What's this? 이것은 무엇이니? 하고 물어. It's a ball! 공이야.", { t: 'word', text: "What's this?", sub: "⚽ It's a ball." }],
      ["멀리 있는 물건은 this 대신 that! What's that? 저것은 무엇이니? It's a kite. 연이야.", { t: 'pair', l: 'this 이것', r: 'that 저것' }],
      ["맞는지 확인할 땐 Is it a robot? 맞으면 Yes, it is. 아니면 No, it isn't. 하고 대답해.", { t: 'list', items: ['🤖 Is it a robot?', 'Yes, it is.', "No, it isn't."] }],
      ['장난감 이름도 알아볼까? 곰 인형 teddy bear, 퍼즐 puzzle, 풍선 balloon, 기차 train!', { t: 'list', items: ['🧸 teddy bear', '🧩 puzzle', '🎈 balloon', '🚂 train'] }],
    ],
    gens: [
      G(K2, 'whats-this', "물건 이름 말하기 (It's a ~.)", () => {
        const it = pick(TOYS);
        return mc("그림을 보고 'What's this?'에 알맞은 대답을 골라요.", itsA(it), TOYS.map(itsA), '그림 속 물건의 영어 이름을 먼저 떠올려 봐. 그다음 그 이름이 들어간 대답을 찾아보자!', big(it.e));
      }),
      G(K2, 'is-it', '확인하며 묻기 (Is it ~?)', () => {
        const it = pick(TOYS), yes = R(0, 1), asked = yes ? it : pick(TOYS.filter((x) => x !== it));
        return Q('그림을 보고 B의 대답으로 알맞은 것은 무엇일까요?', replyChoices('is', yes), REPLIES.is[yes ? 0 : 1], 'A가 말한 물건과 그림 속 물건이 같은지 먼저 확인해 봐. Is it으로 물으면 대답에도 it을 써!', { p: `A: Is it a ${asked.en}?`, ...big(it.e) });
      }, 2),
      meanGen(K2, 'meaning', '물건 이름 뜻', TOYS.map((x) => [x.en, x.ko]), '그 물건을 가지고 노는 모습이나 쓰는 모습을 떠올려 봐!', '그 물건을 떠올리며 영상에서 배운 영어 이름을 생각해 봐!'),
      blankGen(K2, 'dialog-blank', '대화 빈칸 채우기', [
        () => { const it = pick(TOYS); return [`A: What's ___? / B: ${itsA(it)}`, pick(['this', 'that']), ['name', 'your', 'color'], '물건을 가리키며 묻는 말이야. 이것 또는 저것을 뜻하는 낱말을 찾아봐!', it.e]; },
        () => { const it = pick(TOYS); return [`A: What's this? / B: ___ a ${it.en}.`, "It's", ["I'm", "You're", 'What'], '물건을 소개할 때 문장 맨 앞에 쓰는 말이야. 그것은 이라는 뜻을 떠올려 봐!', it.e]; },
        () => { const it = pick(TOYS); return [`A: What's that? / B: It's ___ ${it.en}.`, 'a', ['an', 'am', 'is'], '물건 하나를 말할 때 이름 앞에 붙이는 작은 낱말이야. 물건 이름이 어떤 소리로 시작하는지도 살펴봐!', it.e]; },
        () => { const it = pick(TOYS); return [`A: ___ it a ${it.en}? / B: Yes, it is.`, 'Is', ['Are', 'Do', 'Can'], 'B의 대답 Yes, it is.를 잘 봐. 대답에 쓴 낱말로 질문을 시작해!', it.e]; },
        () => { const it = pick(TOYS), not = pick(TOYS.filter((x) => x !== it)); return [`A: Is it a ${not.en}? / B: No, it ___. It's a ${it.en}.`, "isn't", ["don't", "can't", 'is'], '그림 속 물건은 A가 말한 것과 달라. 아니라고 할 때 is에 무엇이 붙는지 떠올려 봐!', it.e]; },
      ], 2),
      G(K2, 'this-that', 'this와 that', () => {
        const near = R(0, 1), it = pick(TOYS);
        return near
          ? mc(`바로 내 손에 있는 ${it.ko}${eul(it.ko)} 가리키며 물어요. 알맞은 말은 무엇일까요?`, "What's this?", ["What's that?", "What's your name?", 'How many?'], '가까이 있는 것은 이것, 멀리 있는 것은 저것이야. 손에 있으면 가까울까, 멀까?')
          : mc(`저 멀리 떨어져 있는 ${it.ko}${eul(it.ko)} 가리키며 물어요. 알맞은 말은 무엇일까요?`, "What's that?", ["What's this?", "What's your name?", 'How many?'], '가까이 있는 것은 이것, 멀리 있는 것은 저것이야. 저 멀리 있으면 어느 쪽일까?');
      }),
      spellGen(K2, 'spelling', '물건 이름 쓰기', TOYS.filter((x) => x.bad), '한 글자씩 소리 내어 읽어 봐. 빠진 글자나 자리가 바뀐 글자가 없는지 살펴보자!'),
    ],
    qs: [
      { q: "그림을 보고 'What's this?'에 알맞은 대답을 골라요.", v: { t: 'big', text: '🪁' }, ch: ["It's a kite.", "It's a ball.", "It's a robot.", "It's a drum."], a: "It's a kite.", h: '하늘 높이 날리는 장난감이야. 그 장난감의 영어 이름을 떠올려 봐!', tag: `${K2}.whats-this` },
      { p: 'A: Is it a ball?', q: '그림을 보고 B의 대답으로 알맞은 것은 무엇일까요?', v: { t: 'big', text: '🎈' }, ch: ["No, it isn't.", 'Yes, it is.', "No, I don't.", 'Yes, I can.'], a: "No, it isn't.", h: '그림 속 물건은 하늘로 둥둥 떠오르는 것이야. A가 말한 물건과 같은지 생각해 봐!', tag: `${K2}.is-it` },
      { q: "영어 'What's that?', 우리말 뜻은 무엇일까요?", ch: ['저것은 무엇이니?', '이것은 무엇이니?', '너의 이름은 뭐니?', '그것은 공이야.'], a: '저것은 무엇이니?', h: 'this는 가까이 있는 것, that은 멀리 있는 것을 가리켜. 둘의 뜻을 떠올려 봐!', tag: `${K2}.meaning` },
    ],
    hunt: [
      ['멀리 있는 것을 가리키는 낱말 팻말을 든 몬스터를 찾아라!', 'that', ['this', 'it', 'what']],
      ["'Is it a robot?'에 맞는 그림을 든 몬스터를 찾아라!", '🤖', ['🧸', '🪁', '🚂']],
      ['곰 인형을 영어로 쓴 팻말을 든 몬스터를 찾아라!', 'teddy bear', ['robot', 'puzzle', 'balloon']],
    ],
    pairs: TOYS.slice(0, 11).map((x) => [x.e, x.en]), pairRel: '그림과 물건 이름',
  });

  /* =====================================================================
     1학기 3단원 · 교실 지시
     ===================================================================== */
  const K3 = '3-eng-1-3';
  const CMDS = [
    ['Sit down.', '앉아.'], ['Stand up.', '일어서.'], ['Open the door.', '문을 열어.'], ['Close the door.', '문을 닫아.'],
    ['Open your book.', '책을 펴.'], ['Close your book.', '책을 덮어.'], ['Come here.', '이리 와.'], ['Be quiet.', '조용히 해.'],
    ['Raise your hand.', '손을 들어.'], ['Look at the board.', '칠판을 봐.'], ['Open the window.', '창문을 열어.'], ['Close the window.', '창문을 닫아.'],
  ];
  const CMD_OPP = [['Stand up.', 'Sit down.'], ['Open the door.', 'Close the door.'], ['Open your book.', 'Close your book.'], ['Open the window.', 'Close the window.']];
  const firstWord = (s) => s.split(' ')[0];
  // [우리말 뜻, 빈칸 문장, 정답, 오답]
  const CMD_BLANK = [
    ['앉아.', '___ down.', 'Sit', ['Stand', 'Open', 'Come']], ['일어서.', 'Stand ___.', 'up', ['down', 'in', 'on']],
    ['문을 열어.', '___ the door.', 'Open', ['Close', 'Sit', 'Look']], ['문을 닫아.', '___ the door.', 'Close', ['Open', 'Stand', 'Raise']],
    ['책을 펴.', 'Open your ___.', 'book', ['door', 'hand', 'window']], ['손을 들어.', 'Raise your ___.', 'hand', ['book', 'door', 'board']],
    ['칠판을 봐.', 'Look at the ___.', 'board', ['door', 'book', 'window']], ['조용히 해.', 'Be ___.', 'quiet', ['quite', 'up', 'down']],
    ['이리 와.', '___ here.', 'Come', ['Sit', 'Open', 'Raise']], ['앉아 주세요.', 'Sit down, ___.', 'please', ['sorry', 'hello', 'quiet']],
    ['창문을 닫아.', 'Close the ___.', 'window', ['book', 'hand', 'board']],
  ];
  const CMD_SIT = [
    ['교실이 너무 시끄러워서 선생님이 조용히 하라고 하셨어요.', 'Be quiet.'], ['발표할 사람은 손을 들라고 하셨어요.', 'Raise your hand.'],
    ['수업이 시작되어 자리에 앉으라고 하셨어요.', 'Sit down.'], ['교실이 더워서 창문을 열라고 하셨어요.', 'Open the window.'],
    ['찬 바람이 들어와서 문을 닫으라고 하셨어요.', 'Close the door.'], ['공부를 시작하려고 책을 펴라고 하셨어요.', 'Open your book.'],
    ['칠판에 쓴 글씨를 보라고 하셨어요.', 'Look at the board.'], ['선생님 가까이 오라고 하셨어요.', 'Come here.'],
    ['인사하려고 모두 일어서라고 하셨어요.', 'Stand up.'], ['공부가 끝나서 책을 덮으라고 하셨어요.', 'Close your book.'],
  ];
  const CMD_ORDER = [
    () => ['Open the door.', ['Open door the.', 'Door the open.', 'Door open the.']],
    () => ['Close your book.', ['Close book your.', 'Book your close.', 'Book close your.']],
    () => ['Raise your hand.', ['Raise hand your.', 'Hand your raise.', 'Hand raise your.']],
    () => ['Look at the board.', ['Look the at board.', 'At look the board.', 'Board the at look.']],
    () => ['Open the window.', ['Open window the.', 'Window the open.', 'Window open the.']],
  ];
  const politeOk = CMDS.filter(([en]) => en.length <= 16);
  const polite = (en) => `${en.slice(0, -1)}, please.`;
  defineUnit(K3, {
    title: '교실 지시',
    sc: [
      ['선생님이 Stand up! 하면 일어서고, Sit down! 하면 앉아. 두 동작은 반대야.', { t: 'pair', l: '🧍 Stand up.', r: '🪑 Sit down.' }],
      ['Open은 열다, Close는 닫다야. Open the door. 문을 열어. Close the door. 문을 닫아.', { t: 'list', items: ['🚪 Open the door.', '🚪 Close the door.'] }],
      ['책을 펼 때는 Open your book, 덮을 때는 Close your book! 손을 들 때는 Raise your hand.', { t: 'list', items: ['📖 Open your book.', '📕 Close your book.', '✋ Raise your hand.'] }],
      ['끝에 please를 붙이면 공손한 말이 돼. Sit down, please. 앉아 주세요!', { t: 'word', text: 'Sit down, please.', sub: '🙏 앉아 주세요.' }],
    ],
    gens: [
      meanGen(K3, 'meaning', '교실 지시 뜻', CMDS, '문장 맨 앞의 움직임 낱말을 먼저 찾아 뜻을 떠올려 봐!', '어떤 동작을 하라는 말인지 먼저 생각해 봐. 그 동작을 나타내는 영어 낱말로 시작하는 문장을 찾아보자!'),
      G(K3, 'opposite', '반대 동작', () => {
        const pair = pick(CMD_OPP), k = R(0, 1), say = pair[k], ans = pair[1 - k];
        return mc(`'${say}', 이 말과 반대되는 동작을 하라는 말은 무엇일까요?`, ans, CMDS.map((x) => x[0]).filter((x) => x !== say && firstWord(x) !== firstWord(ans)), '먼저 이 말이 어떤 동작인지 떠올려 봐. 그 동작과 거꾸로 움직이는 말을 찾아보자!');
      }),
      G(K3, 'blank', '지시문 빈칸 채우기', () => {
        const [ko, s, ans, wrongs] = pick(CMD_BLANK);
        return mc(`'${ko}' 이 뜻이 되도록 빈칸에 알맞은 말을 골라요. ${s}`, ans, wrongs, '우리말 뜻에서 동작이나 물건을 나타내는 말을 찾아봐. 그 말을 영어로 떠올려 보자!');
      }),
      sitGen(K3, 'situation', '상황에 맞는 지시', CMD_SIT, (x) => x, '선생님이 하라고 하신 동작을 먼저 떠올려 봐. 그 동작을 나타내는 영어 낱말이 들어간 말을 찾아보자!', '선생님은 뭐라고 말씀하셨을까요?'),
      G(K3, 'please', '공손하게 말하기 (please)', () => {
        const [en, ko] = pick(politeOk), others = shuffle(politeOk.filter((x) => x[0] !== en)).slice(0, 2).map((x) => polite(x[0]));
        return Q(`'${ko.slice(0, -1)}' 하는 말을 공손하게 부탁하는 말로 바꾸면 무엇일까요?`, [polite(en), `${en.slice(0, -1)}, sorry.`, ...others], polite(en), '공손하게 부탁할 때 끝에 붙이는 말을 떠올려 봐. 동작도 같은지 꼭 확인하자!');
      }, 2),
      orderGen(K3, 'word-order', '문장 순서', CMD_ORDER, '지시하는 문장은 움직임 낱말이 맨 앞에 와. 그다음 무엇을 하는지 차례대로 이어 봐!'),
    ],
    qs: [
      { q: "선생님이 'Stand up, please.' 하고 말씀하셨어요. 어떻게 해야 할까요?", ch: ['자리에서 일어서요.', '자리에 앉아요.', '문을 열어요.', '손을 들어요.'], a: '자리에서 일어서요.', h: 'up은 위쪽을 뜻해. 몸을 위로 올리는 동작을 떠올려 봐!', tag: `${K3}.meaning` },
      { q: "영어 'Close your book.', 우리말 뜻은 무엇일까요?", ch: ['책을 덮어.', '책을 펴.', '문을 닫아.', '손을 들어.'], a: '책을 덮어.', h: 'close는 닫는다는 뜻이야. 책을 닫는다면 어떤 모습일까?', tag: `${K3}.meaning` },
      { q: "'Open the window.', 이 말과 반대되는 동작을 하라는 말은 무엇일까요?", ch: ['Close the window.', 'Open the door.', 'Stand up.', 'Be quiet.'], a: 'Close the window.', h: '창문을 여는 것과 거꾸로 하는 동작을 떠올려 봐!', tag: `${K3}.opposite` },
    ],
    hunt: [
      ["'앉아'를 뜻하는 Sit ___.의 빈칸 팻말을 든 몬스터를 찾아라!", 'down', ['up', 'open', 'close']],
      ["'열다'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'Open', ['Close', 'Sit', 'Stand']],
      ['공손하게 부탁할 때 붙이는 말 팻말을 든 몬스터를 찾아라!', 'please', ['sorry', 'hello', 'quiet']],
    ],
    pairs: [['Sit down.', '앉아.'], ['Stand up.', '일어서.'], ['Open the door.', '문을 열어.'], ['Close the door.', '문을 닫아.'], ['Open your book.', '책을 펴.'], ['Raise your hand.', '손을 들어.'], ['Be quiet.', '조용히 해.'], ['Come here.', '이리 와.']], pairRel: '영어 지시와 우리말 뜻',
  });

  /* =====================================================================
     1학기 4단원 · 수 세기 (숫자 1~20, 여러 개일 때 -s)
     ===================================================================== */
  const K4 = '3-eng-1-4';
  const NUM_BAD = {
    1: ['wan', 'onne', 'oen'], 2: ['twu', 'tuo', 'twoo'], 3: ['thre', 'threa', 'trhee'], 4: ['foor', 'fuor', 'fourr'],
    5: ['fiv', 'fivee', 'fiev'], 6: ['sixe', 'siks', 'sxi'], 7: ['seben', 'sevn', 'sevan'], 8: ['eigth', 'aight', 'eihgt'],
    9: ['nien', 'nain', 'ninne'], 10: ['tenn', 'tne', 'tenu'], 11: ['elevn', 'eleben', 'elleven'], 12: ['twelv', 'tweleve', 'twelf'],
    13: ['thirten', 'therteen', 'threeteen'], 14: ['forteen', 'fourten', 'fuorteen'], 15: ['fiveteen', 'fifteem', 'fiftteen'],
    16: ['sixten', 'sixtean', 'siksteen'], 17: ['seventen', 'sevenden', 'sevnteen'], 18: ['eightteen', 'eighten', 'aighteen'],
    19: ['ninteen', 'nineten', 'ninetean'], 20: ['twenti', 'tweny', 'twentty'],
  };
  // 여러 개일 때 끝에 s 만 붙는 낱말 (오답 'es'를 붙인 모양이 실제 낱말이 되지 않는 것만)
  const COUNTABLE = [
    { e: '🍎', en: 'apple', ko: '사과' }, { e: '⚽', en: 'ball', ko: '공' }, { e: '📘', en: 'book', ko: '책' },
    { e: '✏️', en: 'pencil', ko: '연필' }, { e: '🍪', en: 'cookie', ko: '쿠키' }, { e: '🍋', en: 'lemon', ko: '레몬' },
    { e: '🌸', en: 'flower', ko: '꽃' }, { e: '🦆', en: 'duck', ko: '오리' }, { e: '🐻', en: 'bear', ko: '곰' },
    { e: '🎈', en: 'balloon', ko: '풍선' },
  ];
  const plural = (x) => `${x.en}s`;
  const howMany = (n, x) => `${cap(NUM[n])} ${n === 1 ? x.en : plural(x)}.`;
  defineUnit(K4, {
    title: '수 세기',
    sc: [
      ['영어로 1부터 10까지 세어 볼까? one, two, three, four, five, six, seven, eight, nine, ten!', { t: 'list', items: ['1 one · 2 two · 3 three', '4 four · 5 five · 6 six', '7 seven · 8 eight', '9 nine · 10 ten'] }],
      ['11은 eleven, 12는 twelve. 13부터 19까지는 끝에 teen이 붙어. 20은 twenty야.', { t: 'list', items: ['11 eleven · 12 twelve', '13 thirteen · 14 fourteen', '15 fifteen · 16 sixteen', '17 seventeen · 18 eighteen', '19 nineteen · 20 twenty'] }],
      ['몇 개인지 물을 땐 How many apples? 하고 물어. 세어 보고 Five apples! 하고 대답해.', { t: 'word', text: 'How many apples?', sub: '🍎🍎🍎🍎🍎 Five apples.' }],
      ['두 개 이상이면 낱말 끝에 s를 붙여. 사과 하나는 one apple, 여러 개는 three apples!', { t: 'pair', l: '🍎 one apple', r: '🍎🍎🍎 three apples' }],
    ],
    gens: [
      G(K4, 'how-many', '몇 개인지 대답하기 (How many ~?)', () => {
        const n = R(2, 12), x = pick(COUNTABLE);
        return mc(`그림을 보고 'How many ${plural(x)}?'에 알맞은 대답을 골라요.`, howMany(n, x), [n - 1, n + 1, n - 2, n + 2].filter((m) => m >= 1).map((m) => howMany(m, x)), '그림을 하나씩 손가락으로 짚으며 영어로 세어 보자. 마지막에 말한 수가 답이야!', { v: { t: 'dots', a: n, e: x.e } });
      }),
      G(K4, 'num-word', '숫자와 영어 (1~20)', () => {
        const n = R(1, 20);
        return R(0, 1)
          ? mc(`숫자 ${n}${nj(n, '을', '를')} 영어로 하면 무엇일까요?`, NUM[n], nearNums(n).map((m) => NUM[m]), '하나부터 영어로 차례차례 세어 보자. 열이 넘으면 끝에 teen이 붙는 수가 많아!')
          : mc(`영어 '${NUM[n]}', 숫자로 나타내면 무엇일까요?`, n, nearNums(n), '영어로 하나부터 세면서 손가락을 펴 봐. teen으로 끝나면 열보다 큰 수야!');
      }),
      G(K4, 'num-order', '영어 숫자 순서', () => {
        const next = R(0, 1), n = next ? R(1, 19) : R(2, 20), ans = next ? n + 1 : n - 1;
        return mc(`영어로 수를 셀 때 '${NUM[n]}' 바로 ${next ? '다음' : '앞'}에 오는 수는 무엇일까요?`, NUM[ans], [...nearNums(ans), ans - 3, ans + 3, ans + 4].filter((m) => m >= 1 && m <= 20 && m !== n).map((m) => NUM[m]), `영어로 차례대로 세어 보자. '${NUM[n]}' 바로 ${next ? '뒤' : '앞'}에 나오는 수를 찾아봐!`);
      }, 2),
      G(K4, 'spelling', '숫자 영어 쓰기', () => {
        const n = R(1, 20);
        return Q(`숫자 ${n}${nj(n, '을', '를')} 영어로 바르게 쓴 것은 무엇일까요? 철자를 잘 살펴봐요.`, [NUM[n], ...shuffle(NUM_BAD[n])], NUM[n], '한 글자씩 소리 내어 읽어 봐. 빠진 글자나 더 들어간 글자가 없는지 살펴보자!');
      }, 2),
      G(K4, 'plural', '여러 개일 때 -s', () => {
        const x = pick(COUNTABLE), n = R(0, 4) ? R(2, 9) : 1, other = pick(COUNTABLE.filter((y) => y !== x));
        const ans = n === 1 ? x.en : plural(x), wrongs = n === 1 ? [plural(x), `${x.en}es`, other.en] : [x.en, `${x.en}es`, plural(other)];
        return Q(`그림을 보고 빈칸에 알맞은 말을 골라요. ${cap(NUM[n])} ___.`, [ans, ...shuffle(wrongs)], ans, '그림이 하나인지 여러 개인지 먼저 세어 봐. 여러 개면 낱말 끝 모양이 바뀌어!', { v: { t: 'dots', a: n, e: x.e } });
      }),
      blankGen(K4, 'dialog-blank', '대화 빈칸 채우기', [
        () => { const n = R(2, 15), x = pick(COUNTABLE); return [`A: How ___ ${plural(x)}? / B: ${howMany(n, x)}`, 'many', ['much', 'old', 'color'], '개수를 물을 때 How 뒤에 붙이는 낱말이야. 영상에서 사과 개수를 물을 때를 떠올려 봐!']; },
        () => { const n = R(2, 15), x = pick(COUNTABLE), o = shuffle(COUNTABLE.filter((y) => y !== x)); return [`A: How many ___? / B: ${howMany(n, x)}`, plural(x), [x.en, plural(o[0]), plural(o[1])], 'B의 대답에서 무엇을 세었는지 찾아봐. 여러 개를 물을 때는 낱말 끝 모양도 살펴보자!']; },
      ]),
    ],
    qs: [
      { q: "그림을 보고 'How many balls?'에 알맞은 대답을 골라요.", v: { t: 'dots', a: 4, e: '⚽' }, ch: ['Four balls.', 'Five balls.', 'Three balls.', 'Four ball.'], a: 'Four balls.', h: '공을 하나씩 짚으며 영어로 세어 봐. 여러 개일 때 낱말 끝 모양도 잘 살펴보자!', tag: `${K4}.how-many` },
      { q: '15를 영어로 쓰면 어떻게 될까요?', ch: ['fifteen', 'fiveteen', 'fifty', 'five'], a: 'fifteen', h: '5는 five지만 15가 될 때는 앞부분 모양이 살짝 바뀌어. 끝에 teen이 붙는 것도 기억해!', tag: `${K4}.num-word` },
      { p: 'A: How ___ pencils? / B: Seven pencils.', q: DIALOG_Q, ch: ['many', 'much', 'old', 'color'], a: 'many', h: '개수를 물을 때 How 뒤에 붙이는 낱말이야. 영상에서 사과 개수를 물을 때를 떠올려 봐!', tag: `${K4}.dialog-blank` },
    ],
    hunt: [
      ['숫자 12를 영어로 쓴 팻말을 든 몬스터를 찾아라!', 'twelve', ['twenty', 'two', 'eleven']],
      ["'eighteen'에 맞는 숫자를 든 몬스터를 찾아라!", '18', ['8', '80', '17']],
      ['사과가 여러 개일 때 알맞은 팻말을 든 몬스터를 찾아라!', 'apples', ['apple', 'applees', 'an apple']],
    ],
    pairs: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((n) => [String(n), NUM[n]]), pairRel: '숫자와 영어',
  });

  /* =====================================================================
     1학기 5단원 · 좋아하는 음식 (2학년 I like ~ 에 Do you like ~? · I don't like ~ 를 더함)
     ===================================================================== */
  const K5 = '3-eng-1-5';
  // like: 'I like ~'에 쓰는 모양 (셀 수 있는 음식은 여러 개 모양)
  const FOODS = [
    { e: '🍕', en: 'pizza', like: 'pizza', ko: '피자' }, { e: '🥛', en: 'milk', like: 'milk', ko: '우유' },
    { e: '🧃', en: 'juice', like: 'juice', ko: '주스' }, { e: '🍗', en: 'chicken', like: 'chicken', ko: '치킨' },
    { e: '🍞', en: 'bread', like: 'bread', ko: '빵' }, { e: '🍚', en: 'rice', like: 'rice', ko: '밥' },
    { e: '🧀', en: 'cheese', like: 'cheese', ko: '치즈' }, { e: '🍦', en: 'ice cream', like: 'ice cream', ko: '아이스크림' },
    { e: '🍰', en: 'cake', like: 'cake', ko: '케이크' }, { e: '🥗', en: 'salad', like: 'salad', ko: '샐러드' },
    { e: '🍎', en: 'apple', like: 'apples', ko: '사과' }, { e: '🍌', en: 'banana', like: 'bananas', ko: '바나나' },
    { e: '🍇', en: 'grape', like: 'grapes', ko: '포도' }, { e: '🥕', en: 'carrot', like: 'carrots', ko: '당근' },
    { e: '🍪', en: 'cookie', like: 'cookies', ko: '쿠키' }, { e: '🍩', en: 'donut', like: 'donuts', ko: '도넛' },
    { e: '🍔', en: 'hamburger', like: 'hamburgers', ko: '햄버거' }, { e: '🍓', en: 'strawberry', like: 'strawberries', ko: '딸기' },
  ];
  const iLike = (f) => `I like ${f.like}.`;
  const FOOD_PATS = [
    [(f) => `I like ${f.like}.`, (f) => `나는 ${f.ko}${eul(f.ko)} 좋아해.`],
    [(f) => `Do you like ${f.like}?`, (f) => `너는 ${f.ko}${eul(f.ko)} 좋아하니?`],
    [(f) => `I don't like ${f.like}.`, (f) => `나는 ${f.ko}${eul(f.ko)} 좋아하지 않아.`],
  ];
  const shortFood = FOODS.filter((f) => `I don't like ${f.like}.`.length <= 24);
  defineUnit(K5, {
    title: '좋아하는 음식',
    sc: [
      ['좋아하는 음식을 말할 땐 I like 다음에 음식 이름을 말해. I like pizza! 나는 피자를 좋아해.', { t: 'word', text: 'I like pizza.', sub: '🍕 나는 피자를 좋아해.' }],
      ['친구에게 물어볼 땐 Do you like milk? 너는 우유를 좋아하니? 하고 물어.', { t: 'word', text: 'Do you like milk?', sub: '🥛 너는 우유를 좋아하니?' }],
      ["좋아하면 Yes, I do. 좋아하지 않으면 No, I don't. 하고 대답해.", { t: 'pair', l: '😋 Yes, I do.', r: "🙅 No, I don't." }],
      ["싫어하는 음식은 I don't like carrots. 나는 당근을 좋아하지 않아. 사과처럼 셀 수 있는 음식은 끝에 s를 붙여!", { t: 'list', items: ['🍎 I like apples.', "🥕 I don't like carrots."] }],
    ],
    gens: [
      G(K5, 'say-like', '좋아하는 음식 말하기', () => {
        const f = pick(FOODS);
        return mc('그림 속 음식을 좋아한다고 말하는 문장은 무엇일까요?', iLike(f), FOODS.map(iLike), '그림 속 음식의 영어 이름을 먼저 떠올려 봐. 그 이름이 들어간 문장을 찾아보자!', big(f.e));
      }),
      G(K5, 'reply', "대답하기 (Yes, I do. / No, I don't.)", () => {
        const f = pick(FOODS), yes = R(0, 1);
        return Q(`친구가 'Do you like ${f.like}?' 하고 물었어요. ${f.ko}${eul(f.ko)} ${yes ? '좋아한다면' : '좋아하지 않는다면'} 뭐라고 대답할까요?`, replyChoices('do', yes), REPLIES.do[yes ? 0 : 1], 'Do you로 물으면 대답에도 do를 써. 좋아하는지 아닌지에 따라 앞부분이 달라져!');
      }),
      patternGen(K5, 'meaning', "문장 뜻 (like · don't like)", shortFood, FOOD_PATS, 'like는 좋아한다는 뜻이야. 묻는 말인지, 좋아하지 않는다는 말인지도 살펴봐!', "묻는 말은 Do you로, 좋아하지 않는다는 말은 I don't로 시작해. 음식 이름도 맞는지 확인해 봐!"),
      blankGen(K5, 'dialog-blank', '대화 빈칸 채우기', [
        () => { const f = pick(FOODS); return [`A: Do you like ${f.like}? / B: Yes, I ___.`, 'do', ['am', 'like', 'can'], 'Do you로 물었으니 대답에도 같은 낱말을 써. 질문의 맨 앞 낱말을 살펴봐!', f.e]; },
        () => { const f = pick(FOODS); return [`A: Do you like ${f.like}? / B: No, I ___.`, "don't", ['do', 'not', 'am'], '좋아하지 않는다고 대답하고 있어. do에 not을 붙여 줄인 말을 떠올려 봐!', f.e]; },
        () => { const f = pick(FOODS); return [`A: ___ you like ${f.like}? / B: Yes, I do.`, 'Do', ['Are', 'Can', 'Is'], 'B의 대답 Yes, I do.를 잘 봐. 대답에 쓴 낱말로 질문을 시작해!', f.e]; },
        () => { const f = pick(FOODS); return [`A: Do you like ${f.like}? / B: Yes. I ___ ${f.like}.`, 'like', ['likes', 'am', 'is'], '좋아한다고 말하는 문장이야. 질문에 나온 좋아하다라는 낱말을 그대로 써 봐!', f.e]; },
      ]),
      orderGen(K5, 'word-order', '문장 순서', [
        () => { const f = pick(FOODS.filter((x) => !x.like.includes(' '))); return [iLike(f), [`Like I ${f.like}.`, `I ${f.like} like.`, `${cap(f.like)} like I.`]]; },
        () => { const f = pick(shortFood.filter((x) => !x.like.includes(' '))); return [`Do you like ${f.like}?`, [`Do like you ${f.like}?`, `Like you do ${f.like}?`, `You like do ${f.like}?`]]; },
      ], ORDER_HINT),
      meanGen(K5, 'food-word', '음식 이름', FOODS.map((f) => [f.en, f.ko]), '그 음식의 모양과 맛을 떠올리며 영상에서 본 그림을 생각해 봐!', '그 음식을 떠올리며 영어 이름을 생각해 봐!'),
    ],
    qs: [
      { q: "친구가 'Do you like milk?' 하고 물었어요. 우유를 좋아한다면 뭐라고 대답할까요?", ch: ['Yes, I do.', "No, I don't.", 'Yes, I am.', 'Yes, I can.'], a: 'Yes, I do.', h: 'Do you로 물었으니 대답에도 같은 낱말을 써. 좋아하니까 Yes로 시작해 봐!', tag: `${K5}.reply` },
      { q: "영어 'I like carrots.', 우리말 뜻은 무엇일까요?", ch: ['나는 당근을 좋아해.', '나는 당근을 좋아하지 않아.', '너는 당근을 좋아하니?', '나는 사과를 좋아해.'], a: '나는 당근을 좋아해.', h: 'like는 좋아한다는 뜻이고, carrot은 주황색 채소야. 두 뜻을 합쳐 봐!', tag: `${K5}.meaning` },
      { p: 'A: Do you like pizza? / B: No, I ___.', q: DIALOG_Q, ch: ["don't", 'do', 'am', 'not'], a: "don't", h: 'No로 대답했으니 좋아하지 않는다는 뜻이야. do에 not을 붙여 줄인 말을 떠올려 봐!', tag: `${K5}.dialog-blank` },
    ],
    hunt: [
      ["'좋아하다'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'like', ['have', 'can', 'am']],
      ['피자를 영어로 쓴 팻말을 든 몬스터를 찾아라!', 'pizza', ['milk', 'bread', 'juice']],
      ['딸기를 영어로 쓴 팻말을 든 몬스터를 찾아라!', 'strawberry', ['cherry', 'apple', 'grape']],
    ],
    pairs: FOODS.slice(0, 10).map((f) => [f.e, f.en]), pairRel: '그림과 음식 이름',
  });

  /* =====================================================================
     2학기 1단원 · 색깔 (1학년 색깔 낱말에 What color is it? · I like ~ 문장을 더함)
     ===================================================================== */
  const S1 = '3-eng-2-1';
  const COLORS = [
    { e: '🔴', en: 'red', ko: '빨간색', bad: ['redd', 'rde', 'raed'] }, { e: '🔵', en: 'blue', ko: '파란색', bad: ['bleu', 'blu', 'bloo'] },
    { e: '🟡', en: 'yellow', ko: '노란색', bad: ['yelow', 'yellou', 'yallow'] }, { e: '🟢', en: 'green', ko: '초록색', bad: ['grean', 'gren', 'grren'] },
    { e: '🟠', en: 'orange', ko: '주황색', bad: ['orenge', 'oragne', 'ornage'] }, { e: '🟣', en: 'purple', ko: '보라색', bad: ['perple', 'purpel', 'purpul'] },
    { e: '⚫', en: 'black', ko: '검은색', bad: ['blak', 'blac', 'bleck'] }, { e: '⚪', en: 'white', ko: '하얀색', bad: ['wite', 'whte', 'whitte'] },
    { e: '🟤', en: 'brown', ko: '갈색', bad: ['braun', 'browm', 'bown'] },
  ];
  // 색깔이 하나로 또렷한 물건만
  const COLOR_THINGS = [['🍌', 'yellow'], ['🍋', 'yellow'], ['🐥', 'yellow'], ['🍓', 'red'], ['🍅', 'red'], ['🚒', 'red'], ['🐸', 'green'], ['🥦', 'green'], ['🥒', 'green'],
    ['🍆', 'purple'], ['🍇', 'purple'], ['🥕', 'orange'], ['🎃', 'orange'], ['⛄', 'white'], ['🍫', 'brown'], ['🐻', 'brown']];
  const itsColor = (c) => `It's ${c}.`;
  const COLOR_PATS = [
    [(c) => `It's ${c.en}.`, (c) => `그것은 ${c.ko}이야.`],
    [(c) => `I like ${c.en}.`, (c) => `나는 ${c.ko}${eul(c.ko)} 좋아해.`],
  ];
  defineUnit(S1, {
    title: '색깔',
    sc: [
      ['무슨 색인지 궁금할 땐 What color is it? 하고 물어. 그것은 무슨 색이니? 라는 뜻이야.', { t: 'word', text: 'What color is it?', sub: '🎨 그것은 무슨 색이니?' }],
      ["대답은 It's 다음에 색깔을 말해. It's blue! 색깔 앞에는 a를 붙이지 않아.", { t: 'word', text: "It's blue.", sub: '🔵 그것은 파란색이야.' }],
      ['빨간색 red, 노란색 yellow, 초록색 green, 주황색 orange, 보라색 purple! 검은색 black, 하얀색 white, 갈색 brown도 있어.', { t: 'list', items: ['🔴 red · 🟡 yellow · 🟢 green', '🟠 orange · 🟣 purple', '⚫ black · ⚪ white · 🟤 brown'] }],
      ['좋아하는 색을 물을 땐 What color do you like? 대답은 I like green! 하고 말해.', { t: 'pair', l: 'What color do you like?', r: 'I like green.' }],
    ],
    gens: [
      G(S1, 'what-color', "색깔 대답하기 (It's ~.)", () => {
        const [e, c] = pick(COLOR_THINGS);
        return mc("그림을 보고 'What color is it?'에 알맞은 대답을 골라요.", itsColor(c), [...COLORS.map((x) => itsColor(x.en)), `It's a ${c}.`], '그림 속 물건의 색을 우리말로 먼저 말해 봐. 색깔 앞에는 작은 낱말을 붙이지 않는다는 것도 기억해!', big(e));
      }),
      G(S1, 'color-word', '색깔 낱말', () => {
        const c = pick(COLORS);
        return R(0, 1)
          ? mc('그림의 색깔을 영어로 하면 무엇일까요?', c.en, COLORS.map((x) => x.en), '이 색깔을 우리말로 먼저 말해 봐. 그다음 영상에서 배운 영어 이름을 떠올려 보자!', big(c.e))
          : mc(`영어 '${c.en}', 우리말로 무슨 색일까요?`, c.ko, COLORS.map((x) => x.ko), '그 색깔을 가진 과일이나 물건을 떠올려 봐!');
      }),
      patternGen(S1, 'meaning', '색깔 문장 뜻', COLORS, COLOR_PATS, "It's로 시작하면 무슨 색인지 알려 주는 말, I like로 시작하면 좋아한다는 말이야!", '무슨 색인지 알려 주는 말인지, 좋아한다는 말인지 먼저 살펴봐. 색깔 낱말도 맞는지 확인하자!'),
      blankGen(S1, 'dialog-blank', '대화 빈칸 채우기', [
        () => { const [e, c] = pick(COLOR_THINGS); return [`A: What ___ is it? / B: It's ${c}.`, 'color', ['many', 'name', 'old'], 'B가 색깔을 대답했어. 색깔을 묻는 영어 낱말을 떠올려 봐!', e]; },
        () => { const [e, c] = pick(COLOR_THINGS); return [`A: What color is it? / B: ___ ${c}.`, "It's", ["I'm", "You're", 'Is'], '그것은 무슨 색이라고 알려 주는 대답이야. 그것은 이라는 뜻의 말을 떠올려 봐!', e]; },
        () => { const c = pick(COLORS); return [`A: What color do you like? / B: I ___ ${c.en}.`, 'like', ['am', 'is', 'can'], '좋아하는 색을 물었어. 좋아한다는 뜻의 낱말을 떠올려 봐!']; },
        () => { const c = pick(COLORS); return [`A: What color ___ you like? / B: I like ${c.en}.`, 'do', ['are', 'is', 'can'], '좋아하는 것을 물을 때 you 앞에 쓰는 낱말이야. Do you like milk? 같은 질문을 떠올려 봐!']; },
      ]),
      G(S1, 'which-question', '알맞은 질문 고르기', () => {
        const c = pick(COLORS), isIt = R(0, 1);
        return isIt
          ? mc(`친구가 'It's ${c.en}.' 하고 대답했어요. 친구에게 한 질문은 무엇일까요?`, 'What color is it?', ['What color do you like?', "What's your name?", 'How many apples?', 'Do you like milk?'], '그것이 무슨 색인지 알려 주는 대답이야. 대답의 첫 부분과 질문이 잘 어울리는지 살펴봐!')
          : mc(`친구가 'I like ${c.en}.' 하고 대답했어요. 친구에게 한 질문은 무엇일까요?`, 'What color do you like?', ['What color is it?', "What's this?", 'How old are you?', 'Can you swim?'], '좋아하는 색을 알려 주는 대답이야. 좋아하는 것을 묻는 질문을 찾아봐!');
      }, 2),
      spellGen(S1, 'spelling', '색깔 낱말 쓰기', COLORS, '한 글자씩 소리 내어 읽어 봐. 빠진 글자나 자리가 바뀐 글자가 없는지 살펴보자!'),
    ],
    qs: [
      { q: "그림을 보고 'What color is it?'에 알맞은 대답을 골라요.", v: { t: 'big', text: '🍓' }, ch: ["It's red.", "It's blue.", "It's a red.", "It's green."], a: "It's red.", h: '딸기 색깔을 먼저 떠올려 봐. 색깔 앞에는 작은 낱말을 붙이지 않는다는 것도 기억해!', tag: `${S1}.what-color` },
      { q: "영어 'purple', 우리말로 무슨 색일까요?", ch: ['보라색', '분홍색', '파란색', '갈색'], a: '보라색', h: '포도나 가지를 떠올려 봐. 그 과일과 채소는 무슨 색일까?', tag: `${S1}.color-word` },
      { p: "A: What ___ is it? / B: It's green.", q: DIALOG_Q, ch: ['color', 'many', 'name', 'old'], a: 'color', h: 'B가 색깔을 대답했어. 색깔을 묻는 영어 낱말을 떠올려 봐!', tag: `${S1}.dialog-blank` },
    ],
    hunt: [
      ['바나나 색깔을 영어로 쓴 팻말을 든 몬스터를 찾아라!', 'yellow', ['green', 'red', 'brown']],
      ["'green'에 맞는 색깔 공을 든 몬스터를 찾아라!", '🟢', ['🔴', '🔵', '🟡']],
      ["색깔을 묻는 말 'What ___ is it?'의 빈칸 팻말을 든 몬스터를 찾아라!", 'color', ['many', 'name', 'old']],
    ],
    pairs: COLORS.map((c) => [c.e, c.en]), pairRel: '색깔과 영어',
  });

  /* =====================================================================
     2학기 2단원 · 가진 물건 (I have ~ · Do you have ~? · a와 an · 여러 개)
     ===================================================================== */
  const S2 = '3-eng-2-2';
  // art: 이름 앞에 붙는 말 (모음 소리로 시작하면 an) · 지우개는 알맞은 그림 문자가 없어 글로만 씀
  const HAVE = [
    { e: '✏️', en: 'pencil', ko: '연필', art: 'a' }, { e: null, en: 'eraser', ko: '지우개', art: 'an' },
    { e: '📏', en: 'ruler', ko: '자', art: 'a' }, { e: '📘', en: 'book', ko: '책', art: 'a' },
    { e: '🖍️', en: 'crayon', ko: '크레용', art: 'a' }, { e: '📓', en: 'notebook', ko: '공책', art: 'a' },
    { e: '🎒', en: 'bag', ko: '가방', art: 'a' }, { e: '🖊️', en: 'pen', ko: '펜', art: 'a' },
    { e: '☂️', en: 'umbrella', ko: '우산', art: 'an' }, { e: '🍎', en: 'apple', ko: '사과', art: 'an' },
    { e: '🥚', en: 'egg', ko: '달걀', art: 'an' }, { e: '🍊', en: 'orange', ko: '오렌지', art: 'an' },
  ];
  const aX = (x) => `${x.art} ${x.en}`;
  const iHave = (x) => `I have ${aX(x)}.`;
  const HAVE_PATS = [
    [(x) => `I have ${aX(x)}.`, (x) => `나는 ${x.ko}${eul(x.ko)} 가지고 있어.`],
    [(x) => `Do you have ${aX(x)}?`, (x) => `너는 ${x.ko}${eul(x.ko)} 가지고 있니?`],
    [(x) => `I don't have ${aX(x)}.`, (x) => `나는 ${x.ko}${eul(x.ko)} 가지고 있지 않아.`],
  ];
  const HAVE_MANY = HAVE.filter((x) => x.e && ['pencil', 'book', 'crayon', 'ruler', 'pen', 'notebook', 'apple', 'egg'].includes(x.en));
  const haveN = (n, x) => `I have ${NUM[n]} ${x.en}s.`;
  defineUnit(S2, {
    title: '가진 물건',
    sc: [
      ['내가 가진 물건을 말할 땐 I have 다음에 물건 이름을 말해. I have a pencil! 나는 연필을 가지고 있어.', { t: 'word', text: 'I have a pencil.', sub: '✏️ 나는 연필을 가지고 있어.' }],
      ["친구에게 물을 땐 Do you have a ruler? 있으면 Yes, I do. 없으면 No, I don't.", { t: 'list', items: ['📏 Do you have a ruler?', 'Yes, I do.', "No, I don't."] }],
      ['eraser, umbrella처럼 아, 에, 이, 오, 어 같은 소리로 시작하는 낱말 앞에는 a 대신 an을 붙여. an eraser, an umbrella!', { t: 'pair', l: 'a pencil', r: 'an eraser' }],
      ['여러 개를 가지고 있으면 숫자를 말하고 끝에 s를 붙여. I have two pencils!', { t: 'word', text: 'I have two pencils.', sub: '✏️✏️ 나는 연필 두 자루가 있어.' }],
    ],
    gens: [
      G(S2, 'i-have', '가진 물건 말하기 (I have ~)', () => {
        const x = pick(HAVE.filter((y) => y.e));
        return mc('그림 속 물건을 가지고 있다고 말하는 문장은 무엇일까요?', iHave(x), HAVE.map(iHave), '그림 속 물건의 영어 이름을 먼저 떠올려 봐. I have 뒤에 그 이름이 오는 문장을 찾아보자!', big(x.e));
      }),
      G(S2, 'reply', "대답하기 (Yes, I do. / No, I don't.)", () => {
        const x = pick(HAVE), yes = R(0, 1);
        return Q(`친구가 'Do you have ${aX(x)}?' 하고 물었어요. ${x.ko}${iga(x.ko)} ${yes ? '있다면' : '없다면'} 뭐라고 대답할까요?`, replyChoices('do', yes), REPLIES.do[yes ? 0 : 1], 'Do you로 물으면 대답에도 do를 써. 가지고 있는지 없는지에 따라 앞부분이 달라져!');
      }),
      patternGen(S2, 'meaning', "문장 뜻 (have · don't have)", HAVE.filter((x) => `I don't have ${aX(x)}.`.length <= 24), HAVE_PATS, 'have는 가지고 있다는 뜻이야. 묻는 말인지, 없다는 말인지도 살펴봐!', "묻는 말은 Do you로, 없다는 말은 I don't로 시작해. 물건 이름도 맞는지 확인해 봐!"),
      G(S2, 'a-an', 'a와 an', () => {
        const x = pick(HAVE), other = x.art === 'a' ? 'an' : 'a';
        return Q(`빈칸에 알맞은 말을 골라요. I have ___ ${x.en}.`, [x.art, other, 'am', 'is'], x.art, '물건 이름의 첫소리를 소리 내어 읽어 봐. 아, 에, 이, 오, 어 같은 소리로 시작하는지 살펴보자!', x.e ? big(x.e) : {});
      }),
      G(S2, 'how-many-have', '여러 개 가지고 있을 때', () => {
        const x = pick(HAVE_MANY), n = R(3, 6);
        return mc('그림을 보고 알맞은 문장을 골라요.', haveN(n, x), [haveN(n - 1, x), haveN(n + 1, x), `I have ${NUM[n]} ${x.en}.`, `I have ${aX(x)}.`], '그림을 하나씩 세어 봐. 여러 개일 때는 낱말 끝 모양이 바뀌는 것도 기억해!', { v: { t: 'dots', a: n, e: x.e } });
      }, 2),
      blankGen(S2, 'dialog-blank', '대화 빈칸 채우기', [
        () => { const x = pick(HAVE); return [`A: Do you ___ ${aX(x)}? / B: Yes, I do.`, 'have', ['has', 'are', 'is'], '가지고 있는지 묻는 말이야. 가지고 있다는 뜻의 낱말을 떠올려 봐!', x.e]; },
        () => { const x = pick(HAVE); return [`A: Do you have ${aX(x)}? / B: No, I ___.`, "don't", ['do', 'not', 'am'], '없다고 대답하고 있어. do에 not을 붙여 줄인 말을 떠올려 봐!', x.e]; },
        () => { const x = pick(HAVE); return [`A: ___ you have ${aX(x)}? / B: No, I don't.`, 'Do', ['Are', 'Can', 'Is'], "B의 대답 No, I don't.를 잘 봐. 대답에 쓴 낱말로 질문을 시작해!", x.e]; },
      ]),
    ],
    qs: [
      { q: "친구가 'Do you have a ruler?' 하고 물었어요. 자가 없다면 뭐라고 대답할까요?", ch: ["No, I don't.", 'Yes, I do.', "No, I'm not.", "No, I can't."], a: "No, I don't.", h: 'Do you로 물었으니 대답에도 do를 써. 없으니까 No로 시작해 봐!', tag: `${S2}.reply` },
      { q: "영어 'I have a book.', 우리말 뜻은 무엇일까요?", ch: ['나는 책을 가지고 있어.', '너는 책을 가지고 있니?', '나는 책을 좋아해.', '나는 가방을 가지고 있어.'], a: '나는 책을 가지고 있어.', h: 'have는 가지고 있다는 뜻이야. book이 무엇인지도 떠올려서 합쳐 봐!', tag: `${S2}.meaning` },
      { q: '빈칸에 알맞은 말을 골라요. I have ___ eraser.', ch: ['an', 'a', 'am', 'is'], a: 'an', h: 'eraser를 소리 내어 읽어 봐. 첫소리가 이 소리로 시작하지?', tag: `${S2}.a-an` },
    ],
    hunt: [
      ["'가지고 있다'는 뜻의 영어 팻말을 든 몬스터를 찾아라!", 'have', ['like', 'can', 'is']],
      ['자를 영어로 쓴 팻말을 든 몬스터를 찾아라!', 'ruler', ['pencil', 'eraser', 'book']],
      ['우산 앞에 붙는 말 팻말을 든 몬스터를 찾아라!', 'an', ['a', 'am', 'is']],
    ],
    pairs: HAVE.filter((x) => x.e).slice(0, 8).map((x) => [x.e, x.en]), pairRel: '그림과 물건 이름',
  });

  /* =====================================================================
     2학기 3단원 · 할 수 있는 것 (2학년 can 에 운동 표현 · I can't ~ 를 더함)
     ===================================================================== */
  const S3 = '3-eng-2-3';
  // v · o: 동작 낱말과 그 뒤에 오는 말 (play soccer, ride a bike) · can: 우리말 '~할 수'
  const SPORTS = [
    { e: '⚽', v: 'play', o: 'soccer', can: '축구를 할 수' }, { e: '⚾', v: 'play', o: 'baseball', can: '야구를 할 수' },
    { e: '🏀', v: 'play', o: 'basketball', can: '농구를 할 수' }, { e: '🏸', v: 'play', o: 'badminton', can: '배드민턴을 칠 수' },
    { e: '🎹', v: 'play', o: 'the piano', can: '피아노를 칠 수' }, { e: '🚲', v: 'ride', o: 'a bike', can: '자전거를 탈 수' },
    { e: '🪁', v: 'fly', o: 'a kite', can: '연을 날릴 수' }, { e: '⛸️', v: 'skate', o: '', can: '스케이트를 탈 수' },
    { e: '🏊', v: 'swim', o: '', can: '수영할 수' }, { e: '🍳', v: 'cook', o: '', can: '요리할 수' },
  ].map((x) => ({ ...x, en: x.o ? `${x.v} ${x.o}` : x.v }));
  const CAN_PATS = [
    [(x) => `I can ${x.en}.`, (x) => `나는 ${x.can} 있어.`],
    [(x) => `Can you ${x.en}?`, (x) => `너는 ${x.can} 있니?`],
    [(x) => `I can't ${x.en}.`, (x) => `나는 ${x.can} 없어.`],
  ];
  const withObj = SPORTS.filter((x) => x.o);
  defineUnit(S3, {
    title: '할 수 있는 것',
    sc: [
      ['운동 이름 앞에는 play를 붙여. 축구는 play soccer, 야구는 play baseball, 농구는 play basketball!', { t: 'list', items: ['⚽ play soccer', '⚾ play baseball', '🏀 play basketball'] }],
      ['자전거는 ride a bike, 연은 fly a kite! I can ride a bike. 나는 자전거를 탈 수 있어.', { t: 'list', items: ['🚲 ride a bike', '🪁 fly a kite'] }],
      ["할 수 없으면 can 뒤에 n't를 붙여. I can't swim. 나는 수영할 수 없어.", { t: 'pair', l: 'I can swim.', r: "I can't swim." }],
      ["Can you play soccer? 하고 물으면 Yes, I can. 또는 No, I can't. 하고 대답해.", { t: 'list', items: ['⚽ Can you play soccer?', 'Yes, I can.', "No, I can't."] }],
    ],
    gens: [
      G(S3, 'pic-to-act', '운동과 동작 표현', () => {
        const x = pick(SPORTS);
        return mc('그림 속 동작을 영어로 하면 무엇일까요?', x.en, SPORTS.map((y) => y.en), '그림 속 동작을 우리말로 먼저 말해 봐. 그다음 영상에서 배운 표현을 떠올려 보자!', big(x.e));
      }),
      G(S3, 'reply', "대답하기 (Yes, I can. / No, I can't.)", () => {
        const x = pick(SPORTS), yes = R(0, 1);
        return Q(`친구가 'Can you ${x.en}?' 하고 물었어요. ${x.can} ${yes ? '있다면' : '없다면'} 뭐라고 대답할까요?`, replyChoices('can', yes), REPLIES.can[yes ? 0 : 1], 'Can you로 물으면 대답에도 같은 낱말을 써. 할 수 있는지 없는지에 따라 모양이 달라져!');
      }),
      patternGen(S3, 'meaning', "문장 뜻 (can · can't)", SPORTS, CAN_PATS, "can은 할 수 있다, can't는 할 수 없다는 뜻이야. 묻는 말인지도 살펴봐!", "묻는 말은 Can you로, 할 수 없다는 말은 I can't로 시작해. 동작도 맞는지 확인해 봐!"),
      G(S3, 'verb', 'play · ride · fly', () => {
        const x = pick(withObj);
        return mc(`그림을 보고 빈칸에 알맞은 말을 골라요. I can ___ ${x.o}.`, x.v, ['play', 'ride', 'fly', 'cook', 'swim'], '그림 속 동작을 떠올려 봐. 운동이나 악기, 탈것, 하늘에 띄우는 것마다 앞에 오는 낱말이 달라!', big(x.e));
      }, 2),
      blankGen(S3, 'dialog-blank', '대화 빈칸 채우기', [
        () => { const x = pick(SPORTS); return [`A: ___ you ${x.en}? / B: Yes, I can.`, 'Can', ['Do', 'Are', 'Is'], 'B의 대답 Yes, I can.을 잘 봐. 대답에 쓴 낱말로 질문을 시작해!', x.e]; },
        () => { const x = pick(SPORTS); return [`A: Can you ${x.en}? / B: No, I ___.`, "can't", ['can', "don't", 'am'], 'No로 대답했으니 할 수 없다는 뜻이야. can에 무엇이 붙는지 떠올려 봐!', x.e]; },
        () => { const x = pick(SPORTS); return [`A: Can you ${x.en}? / B: Yes, I ___.`, 'can', ['do', 'am', 'is'], 'Can you로 물었으니 대답에도 같은 낱말을 써. 질문의 맨 앞 낱말을 살펴봐!', x.e]; },
        () => { const x = pick(SPORTS.filter((y) => y.v === 'play' && y.o !== 'the piano')); return [`A: Can you play ___? / B: Yes, I can.`, x.o, SPORTS.filter((y) => y.v === 'play' && y.o !== x.o && y.o !== 'the piano').map((y) => y.o), '그림 속 운동의 영어 이름을 떠올려 봐!', x.e]; },
      ]),
      orderGen(S3, 'word-order', '문장 순서', [
        () => { const x = pick(withObj); return [`I can ${x.en}.`, [`I ${x.v} can ${x.o}.`, `I can ${x.o} ${x.v}.`, `${cap(x.v)} I can ${x.o}.`]]; },
        () => { const x = pick(withObj); return [`Can you ${x.en}?`, [`Can ${x.v} you ${x.o}?`, `Can you ${x.o} ${x.v}?`, `${cap(x.v)} you can ${x.o}?`]]; },
      ], ORDER_HINT),
    ],
    qs: [
      { q: "친구가 'Can you play soccer?' 하고 물었어요. 축구를 할 수 있다면 뭐라고 대답할까요?", ch: ['Yes, I can.', "No, I can't.", 'Yes, I do.', 'Yes, I am.'], a: 'Yes, I can.', h: 'Can you로 물었으니 대답에도 같은 낱말을 써. 할 수 있으니까 Yes로 시작해 봐!', tag: `${S3}.reply` },
      { q: "영어 'I can't ride a bike.', 우리말 뜻은 무엇일까요?", ch: ['나는 자전거를 탈 수 없어.', '나는 자전거를 탈 수 있어.', '너는 자전거를 탈 수 있니?', '나는 연을 날릴 수 없어.'], a: '나는 자전거를 탈 수 없어.', h: "can't는 할 수 없다는 뜻이야. ride a bike가 어떤 동작인지 떠올려 합쳐 봐!", tag: `${S3}.meaning` },
      { q: '그림을 보고 빈칸에 알맞은 말을 골라요. I can ___ a kite.', v: { t: 'big', text: '🪁' }, ch: ['fly', 'play', 'ride', 'cook'], a: 'fly', h: '연은 바람을 타고 하늘 높이 올라가. 하늘을 나는 모습을 떠올려 봐!', tag: `${S3}.verb` },
    ],
    hunt: [
      ["'할 수 없다'를 뜻하는 팻말을 든 몬스터를 찾아라!", "can't", ['can', "don't", 'am']],
      ["'play soccer'에 맞는 그림을 든 몬스터를 찾아라!", '⚽', ['🏀', '⚾', '🏸']],
      ['자전거를 탈 때 쓰는 낱말 팻말을 든 몬스터를 찾아라!', 'ride', ['play', 'fly', 'swim']],
    ],
    pairs: SPORTS.slice(0, 8).map((x) => [x.e, x.en]), pairRel: '그림과 동작 표현',
  });

  /* =====================================================================
     2학기 4단원 · 나이
     ===================================================================== */
  const S4 = '3-eng-2-4';
  const KAGE = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스무'];
  const ageNear = (n) => nearNums(n).filter((m) => m >= 2);
  defineUnit(S4, {
    title: '나이',
    sc: [
      ['나이가 궁금할 땐 How old are you? 하고 물어. 너는 몇 살이니? 라는 뜻이야.', { t: 'word', text: 'How old are you?', sub: '🎂 너는 몇 살이니?' }],
      ["대답은 I'm 다음에 숫자를 말해. I'm ten! 나는 열 살이야. I'm ten years old. 라고 해도 돼.", { t: 'list', items: ["I'm ten.", "I'm ten years old.", '나는 열 살이야.'] }],
      ['숫자를 다시 떠올려 볼까? 7 seven, 8 eight, 9 nine, 10 ten, 11 eleven, 12 twelve!', { t: 'list', items: ['7 seven · 8 eight', '9 nine · 10 ten', '11 eleven · 12 twelve'] }],
      ['nine과 nineteen처럼 teen이 붙으면 10이 더 커져. 끝까지 잘 듣자!', { t: 'pair', l: '9 nine', r: '19 nineteen' }],
    ],
    gens: [
      G(S4, 'candles', "나이 말하기 (I'm ~.)", () => {
        const n = R(5, 13);
        return mc("생일 케이크의 촛불 수가 나이예요. 'How old are you?'에 알맞은 대답을 골라요.", `I'm ${NUM[n]}.`, ageNear(n).map((m) => `I'm ${NUM[m]}.`), '촛불을 하나씩 짚으며 영어로 세어 보자. 마지막에 말한 수가 나이야!', { v: { t: 'dots', a: n, e: '🕯️' } });
      }),
      G(S4, 'age-to-ko', '영어로 들은 나이', () => {
        const n = R(5, 19), say = R(0, 1) ? `I'm ${NUM[n]} years old.` : `I'm ${NUM[n]}.`;
        return mc(`'${say}' 하고 말한 사람은 몇 살일까요?`, `${KAGE[n]} 살`, ageNear(n).map((m) => `${KAGE[m]} 살`), '영어로 하나부터 차례차례 세어 봐. teen으로 끝나면 열보다 큰 수야!');
      }),
      G(S4, 'ko-to-age', '나이를 영어로', () => {
        const n = R(5, 19);
        return mc(`'나는 ${KAGE[n]} 살이야.'를 영어로 바르게 말한 것은 무엇일까요?`, `I'm ${NUM[n]}.`, ageNear(n).map((m) => `I'm ${NUM[m]}.`), '우리말 나이를 숫자로 바꾼 다음, 그 숫자를 영어로 떠올려 봐. 끝에 teen이 붙는지도 살펴보자!');
      }),
      G(S4, 'reply', '나이 묻고 답하기', () => {
        const n = R(7, 12), [nm] = twoNames(), c = pick(['red', 'blue', 'green']);
        return R(0, 1)
          ? mc(`친구가 'How old are you?' 하고 물었어요. 나는 ${KAGE[n]} 살이에요. 알맞은 대답은 무엇일까요?`, `I'm ${NUM[n]} years old.`, [`I'm ${NUM[n]} year old.`, `I'm ${NUM[n + 1]} years old.`, `I'm ${NUM[n - 1]} years old.`, `I'm ${nm}.`], "몇 살인지 묻는 말이야. 나이를 알려 줄 때 숫자 뒤에 오는 말의 모양도 잘 살펴봐!")
          : mc(`친구가 'I'm ${NUM[n]}.' 하고 대답했어요. 친구에게 한 질문은 무엇일까요?`, 'How old are you?', ['How are you?', "What's your name?", 'How many apples?', 'What color is it?', `Is it ${c}?`], '친구가 숫자로 대답했어. 무엇을 알려 준 걸까? 나이를 묻는 질문을 찾아보자!');
      }, 2),
      blankGen(S4, 'dialog-blank', '대화 빈칸 채우기', [
        () => { const n = R(7, 12); return [`A: How ___ are you? / B: I'm ${NUM[n]}.`, 'old', ['many', 'color', 'much'], '나이를 묻는 말이야. 몇 살인지 물을 때 How 뒤에 쓰는 낱말을 떠올려 봐!']; },
        () => { const n = R(7, 12); return [`A: How old are you? / B: I'm ${NUM[n]} years ___.`, 'old', ['many', 'year', 'age'], "'~살'이라고 말할 때 years 뒤에 붙는 낱말이야. 질문 속 낱말을 다시 살펴봐!"]; },
        () => { const n = R(7, 12); return [`A: How old ___ you? / B: I'm ${NUM[n]}.`, 'are', ['is', 'am', 'do'], 'you와 짝이 되는 낱말을 떠올려 봐. Are you happy? 같은 질문을 생각해 보자!']; },
        () => { const n = R(7, 12); return [`A: How old are you? / B: ___ ${NUM[n]}.`, "I'm", ["It's", "You're", 'Is'], '나에 대해 말하는 대답이야. 나는 ~이야 라는 뜻의 말을 떠올려 봐!']; },
      ]),
    ],
    qs: [
      { q: "친구가 'How old are you?' 하고 물었어요. 알맞은 대답은 무엇일까요?", ch: ["I'm nine.", "I'm Mina.", "It's blue.", 'Nine apples.'], a: "I'm nine.", h: '몇 살인지 묻는 말이야. 나이를 알려 주는 숫자가 들어간 대답을 찾아봐!', tag: `${S4}.reply` },
      { q: "'I'm eleven.' 하고 말한 사람은 몇 살일까요?", ch: ['열한 살', '열두 살', '한 살', '열 살'], a: '열한 살', h: 'eleven은 ten 다음에 오는 수야. 손가락을 다 펴고 하나 더 세어 봐!', tag: `${S4}.age-to-ko` },
      { p: "A: How ___ are you? / B: I'm ten.", q: DIALOG_Q, ch: ['old', 'many', 'color', 'much'], a: 'old', h: '나이를 묻는 말이야. 몇 살인지 물을 때 How 뒤에 쓰는 낱말을 떠올려 봐!', tag: `${S4}.dialog-blank` },
    ],
    hunt: [
      ['나이를 물을 때 How 뒤에 오는 낱말 팻말을 든 몬스터를 찾아라!', 'old', ['many', 'much', 'color']],
      ['숫자 10을 영어로 쓴 팻말을 든 몬스터를 찾아라!', 'ten', ['two', 'twelve', 'twenty']],
      ["'nineteen'에 맞는 숫자를 든 몬스터를 찾아라!", '19', ['9', '90', '18']],
    ],
    pairs: [7, 8, 9, 10, 11, 12].map((n) => [`${KAGE[n]} 살`, `I'm ${NUM[n]}.`]), pairRel: '나이와 영어',
  });

  /* =====================================================================
     2학기 5단원 · 기분 (1학년 I'm happy 에 tired · sick · hungry 와 Are you ~? 를 더함)
     ===================================================================== */
  const S5 = '3-eng-2-5';
  // ko: 나는 ~ / q: 너는 ~? / no: 나는 ~지 않아 · e 가 없는 낱말은 그림 문제에 쓰지 않음
  const FEEL = [
    { e: '😄', en: 'happy', ko: '나는 기뻐.', q: '너는 기쁘니?', no: '나는 기쁘지 않아.', bad: ['hapy', 'happi', 'heppy'] },
    { e: '😢', en: 'sad', ko: '나는 슬퍼.', q: '너는 슬프니?', no: '나는 슬프지 않아.' },
    { e: '😠', en: 'angry', ko: '나는 화가 나.', q: '너는 화가 나니?', no: '나는 화가 나지 않아.', bad: ['angri', 'engry', 'angy'] },
    { e: '😴', en: 'sleepy', ko: '나는 졸려.', q: '너는 졸리니?', no: '나는 졸리지 않아.', bad: ['slepy', 'sleepi', 'sleeppy'] },
    { e: '😫', en: 'tired', ko: '나는 피곤해.', q: '너는 피곤하니?', no: '나는 피곤하지 않아.', bad: ['tierd', 'taired', 'tird'] },
    { e: '😨', en: 'scared', ko: '나는 무서워.', q: '너는 무섭니?', no: '나는 무섭지 않아.', bad: ['scard', 'skared', 'scaried'] },
    { e: '🤒', en: 'sick', ko: '나는 아파.', q: '너는 아프니?', no: '나는 아프지 않아.' },
    { e: null, en: 'hungry', ko: '나는 배고파.', q: '너는 배고프니?', no: '나는 배고프지 않아.', bad: ['hungri', 'hangry', 'hungy'] },
  ];
  // 그림 얼굴이나 상황만으로는 가르기 어려운 기분 짝 (함께 보기에 넣지 않음)
  const FEEL_CLASH = { sleepy: ['tired'], tired: ['sleepy', 'sick'], sick: ['tired'] };
  const FEEL_FACE = FEEL.filter((x) => x.e);
  const imF = (en) => `I'm ${en}.`;
  const FEEL_PATS = [[(x) => imF(x.en), (x) => x.ko], [(x) => `Are you ${x.en}?`, (x) => x.q], [(x) => `I'm not ${x.en}.`, (x) => x.no]];
  const FEEL_SIT = [
    ['생일 선물로 갖고 싶던 로봇을 받았어요.', 'happy'], ['친구와 놀이공원에서 신나게 놀았어요.', 'happy'],
    ['아끼던 장난감이 부서졌어요.', 'sad', ['angry']], ['친한 친구가 멀리 이사를 갔어요.', 'sad'],
    ['동생이 내 그림에 마구 낙서를 했어요.', 'angry', ['sad']], ['밤늦게까지 깨어 있어서 눈이 자꾸 감겨요.', 'sleepy', ['tired']],
    ['운동장을 열 바퀴나 달려서 힘이 하나도 없어요.', 'tired', ['sleepy', 'hungry']], ['캄캄한 밤에 이상한 소리가 들렸어요.', 'scared'],
    ['열이 나고 기침이 나요.', 'sick', ['tired', 'sad']], ['아침도 점심도 못 먹어서 배에서 꼬르륵 소리가 나요.', 'hungry', ['tired']],
  ];
  defineUnit(S5, {
    title: '기분',
    sc: [
      ["기분을 말할 땐 I'm 다음에 기분 낱말을 말해. I'm happy! 나는 기뻐.", { t: 'word', text: "I'm happy.", sub: '😄 나는 기뻐.' }],
      ['슬프면 sad, 화가 나면 angry, 졸리면 sleepy, 피곤하면 tired, 아프면 sick, 배고프면 hungry야.', { t: 'list', items: ['😢 sad · 😠 angry', '😴 sleepy · 😫 tired', '🤒 sick · hungry'] }],
      ['친구 기분을 물을 땐 Are you sad? 너는 슬프니? 하고 물어.', { t: 'word', text: 'Are you sad?', sub: '😢 너는 슬프니?' }],
      ["맞으면 Yes, I am. 아니면 No, I'm not. 하고 대답해. I'm not sad. 나는 슬프지 않아!", { t: 'pair', l: '🙆 Yes, I am.', r: "🙅 No, I'm not." }],
    ],
    gens: [
      G(S5, 'face', '얼굴 보고 기분 말하기', () => {
        const x = pick(FEEL_FACE), ex = FEEL_CLASH[x.en] || [];
        return mc('그림 속 친구는 어떤 기분일까요? 알맞은 말을 골라요.', imF(x.en), FEEL.filter((y) => !ex.includes(y.en)).map((y) => imF(y.en)), '얼굴 표정을 잘 보고 지금 어떤 기분인지 우리말로 먼저 말해 봐!', big(x.e));
      }),
      G(S5, 'are-you', "대답하기 (Yes, I am. / No, I'm not.)", () => {
        const x = pick(FEEL_FACE.filter((y) => y.en !== 'tired')), yes = R(0, 1);
        const face = yes ? x.e : (x.en === 'happy' ? pick(['😢', '😠']) : '😄');
        return Q(`그림 속 친구에게 'Are you ${x.en}?' 하고 물었어요. 친구의 알맞은 대답은 무엇일까요?`, replyChoices('am', yes), REPLIES.am[yes ? 0 : 1], '친구의 표정이 물어본 기분과 같은지 먼저 살펴봐. Are you로 물으면 대답에는 am을 써!', big(face));
      }, 2),
      patternGen(S5, 'meaning', "문장 뜻 (I'm ~ · Are you ~?)", FEEL, FEEL_PATS, "I'm은 나는, Are you는 너는 ~하니?, not은 아니라는 뜻이야. 기분 낱말의 뜻도 떠올려 봐!", "묻는 말은 Are you로 시작하고, 아니라는 말에는 not이 들어가. 기분 낱말도 맞는지 확인해 봐!"),
      sitGen(S5, 'situation', '상황에 맞는 기분', FEEL_SIT, imF, '내가 그 상황이라면 어떤 마음일지 우리말로 먼저 떠올려 봐!', '이때 기분을 알맞게 말한 것은 무엇일까요?'),
      blankGen(S5, 'dialog-blank', '대화 빈칸 채우기', [
        () => { const x = pick(FEEL); return [`A: ___ you ${x.en}? / B: Yes, I am.`, 'Are', ['Do', 'Can', 'Is'], 'B의 대답 Yes, I am.을 잘 봐. you와 짝이 되는 낱말로 질문을 시작해!', x.e]; },
        () => { const x = pick(FEEL); return [`A: Are you ${x.en}? / B: No, I'm ___.`, 'not', ['no', "don't", 'am'], '아니라고 대답하고 있어. 아니다라는 뜻으로 I\'m 뒤에 붙는 낱말을 떠올려 봐!']; },
        () => { const x = pick(FEEL); return [`A: Are you ${x.en}? / B: Yes, I ___.`, 'am', ['do', 'can', 'are'], 'Are you로 물으면 대답할 때는 I와 짝이 되는 낱말을 써!', x.e]; },
        () => { const x = pick(FEEL_FACE), ex = FEEL_CLASH[x.en] || []; return [`A: Are you okay? / B: I'm ${'___'}.`, x.en, FEEL.filter((y) => y !== x && !ex.includes(y.en)).map((y) => y.en), '그림 속 친구의 표정을 보고 기분을 나타내는 낱말을 떠올려 봐!', x.e]; },
      ]),
      spellGen(S5, 'spelling', '기분 낱말 쓰기', FEEL.filter((x) => x.bad).map((x) => ({ ...x, ko: { happy: '기쁜', angry: '화난', sleepy: '졸린', tired: '피곤한', scared: '무서운', hungry: '배고픈' }[x.en] })), '한 글자씩 소리 내어 읽어 봐. 빠진 글자나 자리가 바뀐 글자가 없는지 살펴보자!'),
    ],
    qs: [
      { q: "그림 속 친구에게 'Are you happy?' 하고 물었어요. 친구의 알맞은 대답은 무엇일까요?", v: { t: 'big', text: '😢' }, ch: ["No, I'm not.", 'Yes, I am.', "No, I don't.", 'Yes, I do.'], a: "No, I'm not.", h: '친구의 표정이 기뻐 보이는지 먼저 살펴봐. Are you로 물으면 대답에는 am을 써!', tag: `${S5}.are-you` },
      { q: "영어 'I'm sleepy.', 우리말 뜻은 무엇일까요?", ch: ['나는 졸려.', '나는 슬퍼.', '나는 화가 나.', '나는 기뻐.'], a: '나는 졸려.', h: '잠자리에 들 시간에 하품이 나오는 모습을 떠올려 봐!', tag: `${S5}.meaning` },
      { q: '아끼던 장난감이 부서졌어요. 이때 기분을 알맞게 말한 것은 무엇일까요?', ch: ["I'm sad.", "I'm happy.", "I'm sleepy.", "I'm hungry."], a: "I'm sad.", h: '소중한 물건이 망가졌을 때 마음이 어떨지 떠올려 봐!', tag: `${S5}.situation` },
    ],
    hunt: [
      ["'기쁜' 기분을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'happy', ['sad', 'angry', 'sleepy']],
      ["'I'm angry.' 하고 말하는 얼굴을 든 몬스터를 찾아라!", '😠', ['😄', '😴', '😢']],
      ["'배고픈' 기분을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'hungry', ['happy', 'scared', 'tired']],
    ],
    pairs: FEEL_FACE.map((x) => [x.e, x.en]), pairRel: '얼굴과 기분 낱말',
  });

  /* =====================================================================
     2학기 6단원 · 날씨 (2학년 날씨 낱말에 hot · cold · warm · cool 과 두 가지를 함께 말하기를 더함)
     ===================================================================== */
  const S6 = '3-eng-2-6';
  // kw: '맑고'처럼 이어 말할 때 · ko: 문장 뜻
  const WX = [
    { e: '☀️', en: 'sunny', ko: '날씨가 맑아.', kw: '맑고', bad: ['suny', 'sunni', 'sunnie'] },
    { e: '☁️', en: 'cloudy', ko: '날씨가 흐려.', kw: '흐리고', bad: ['clowdy', 'cloudi', 'claudy'] },
    { e: '🌧️', en: 'rainy', ko: '비가 와.', kw: '비가 오고', bad: ['rainny', 'reiny', 'raeny'] },
    { e: '🌨️', en: 'snowy', ko: '눈이 와.', kw: '눈이 오고', bad: ['snowwy', 'snowie', 'snoey'] },
    { e: '🌬️', en: 'windy', ko: '바람이 불어.', kw: '바람이 불고', bad: ['windi', 'wiendy', 'windey'] },
  ];
  const TEMP = [
    { e: '🥵', en: 'hot', ko: '날씨가 더워.', kt: '더워', bad: ['hott', 'hoat', 'hte'] },
    { e: '🥶', en: 'cold', ko: '날씨가 추워.', kt: '추워', bad: ['colld', 'coold', 'codl'] },
    { e: null, en: 'warm', ko: '날씨가 따뜻해.', kt: '따뜻해', bad: ['warmm', 'wram', 'wurm'] },
    { e: null, en: 'cool', ko: '날씨가 시원해.', kt: '시원해', bad: ['cooll', 'cuol', 'coool'] },
  ];
  const ALL_WX = [...WX, ...TEMP];
  const WX_CLASH = { sunny: ['hot', 'warm'], hot: ['sunny', 'warm'], snowy: ['cold'], cold: ['snowy', 'windy', 'cool'], rainy: ['cloudy'], cloudy: ['rainy'], windy: ['cold', 'cool'], warm: ['sunny', 'hot'], cool: ['windy', 'cold'] };
  const itsW = (en) => `It's ${en}.`;
  const WX_SIT = [
    ['우산을 쓰고 장화를 신었어요.', 'rainy'], ['밖에서 눈사람을 만들어요.', 'snowy', ['cold']],
    ['나뭇잎이 날리고 연이 하늘 높이 날아요.', 'windy', ['cool', 'cold']], ['땀이 뻘뻘 나서 아이스크림을 먹어요.', 'hot', ['sunny', 'warm']],
    ['두꺼운 장갑과 목도리를 했어요.', 'cold', ['snowy', 'windy', 'cool']], ['구름 한 점 없이 해가 반짝 빛나요.', 'sunny', ['hot', 'warm']],
    ['해가 구름에 가려 하늘이 온통 회색이에요.', 'cloudy', ['rainy']], ['봄 햇살에 겉옷을 벗어도 포근해요.', 'warm', ['sunny', 'hot']],
    ['가을바람이 불어 덥지도 춥지도 않고 선선해요.', 'cool', ['windy', 'cold']],
  ];
  defineUnit(S6, {
    title: '날씨',
    sc: [
      ["날씨가 궁금할 땐 How's the weather? 하고 물어. 맑으면 It's sunny! 비가 오면 It's rainy!", { t: 'list', items: ["How's the weather?", "☀️ It's sunny.", "🌧️ It's rainy."] }],
      ['더우면 hot, 추우면 cold! 여름에는 It\'s hot. 겨울에는 It\'s cold.', { t: 'pair', l: '🥵 hot', r: '🥶 cold' }],
      ['따뜻하면 warm, 선선하면 cool이야. 봄은 warm, 가을은 cool!', { t: 'pair', l: '🌸 warm', r: '🍁 cool' }],
      ['두 가지를 함께 말할 땐 and로 이어. It\'s sunny and hot. 맑고 더워!', { t: 'word', text: "It's sunny and hot.", sub: '☀️🥵 맑고 더워.' }],
    ],
    gens: [
      G(S6, 'hows-weather', "날씨 대답하기 (It's ~.)", () => {
        const x = pick(ALL_WX.filter((y) => y.e)), ex = WX_CLASH[x.en] || [];
        return mc("그림을 보고 'How's the weather?'에 알맞은 대답을 골라요.", itsW(x.en), ALL_WX.filter((y) => !ex.includes(y.en)).map((y) => itsW(y.en)), '그림 속 하늘이나 얼굴을 보고 날씨를 우리말로 먼저 말해 봐!', big(x.e));
      }),
      meanGen(S6, 'meaning', '날씨 문장 뜻', ALL_WX.map((x) => [itsW(x.en), x.ko]), "It's 뒤의 날씨 낱말 뜻을 떠올려 봐. 하늘 모습일까, 덥고 추운 느낌일까?", '그 날씨의 하늘이나 몸의 느낌을 떠올리며 영어 낱말을 생각해 봐!'),
      sitGen(S6, 'situation', '상황에 맞는 날씨', WX_SIT, itsW, '그림처럼 장면을 떠올려 봐. 하늘은 어떻고, 몸은 덥거나 춥게 느껴질까?', '날씨를 알맞게 말한 것은 무엇일까요?'),
      G(S6, 'and', '두 가지 함께 말하기 (and)', () => {
        const w = pick(WX), t = pick(w.en === 'snowy' ? TEMP.filter((y) => y.en === 'cold') : TEMP);
        const w2 = pick(WX.filter((y) => y !== w)), t2 = pick(TEMP.filter((y) => y !== t));
        const say = (a, b) => `It's ${a.en} and ${b.en}.`;
        return Q(`'${w.kw} ${t.kt}.'를 영어로 하면 무엇일까요?`, [say(w, t), say(w2, t), say(w, t2), say(w2, t2)], say(w, t), '하늘 모습 낱말과 덥고 추운 느낌 낱말을 하나씩 따로 떠올려 봐. 둘 다 맞아야 해!');
      }, 2),
      blankGen(S6, 'dialog-blank', '대화 빈칸 채우기', [
        () => { const x = pick(ALL_WX); return [`A: How's the ___? / B: It's ${x.en}.`, 'weather', ['color', 'name', 'book'], 'B가 날씨를 알려 주었어. 날씨를 뜻하는 영어 낱말을 떠올려 봐!', x.e]; },
        () => { const x = pick(ALL_WX); return [`A: How's the weather? / B: ___ ${x.en}.`, "It's", ["I'm", "You're", 'Is'], '날씨를 알려 줄 때 문장 맨 앞에 쓰는 말이야. 영상 속 대답을 떠올려 봐!', x.e]; },
        () => { const x = pick(ALL_WX); return [`A: ___ the weather? / B: It's ${x.en}.`, "How's", ["Who's", "Where's", 'How many'], '날씨가 어떤지 묻는 말이야. 어떤지를 묻는 낱말을 떠올려 봐!', x.e]; },
        () => { const x = pick(ALL_WX.filter((y) => y.e)), ex = WX_CLASH[x.en] || []; return [`A: How's the weather? / B: It's ___.`, x.en, ALL_WX.filter((y) => y !== x && !ex.includes(y.en)).map((y) => y.en), '그림을 보고 날씨를 우리말로 먼저 말해 봐!', x.e]; },
      ]),
      spellGen(S6, 'spelling', '날씨 낱말 쓰기', ALL_WX.map((x) => ({ ...x, ko: { sunny: '맑은', cloudy: '흐린', rainy: '비 오는', snowy: '눈 오는', windy: '바람 부는', hot: '더운', cold: '추운', warm: '따뜻한', cool: '시원한' }[x.en] })), '한 글자씩 소리 내어 읽어 봐. 빠진 글자나 자리가 바뀐 글자가 없는지 살펴보자!'),
    ],
    qs: [
      { q: "그림을 보고 'How's the weather?'에 알맞은 대답을 골라요.", v: { t: 'big', text: '🌧️' }, ch: ["It's rainy.", "It's sunny.", "It's snowy.", "It's hot."], a: "It's rainy.", h: '하늘에서 무엇이 떨어지고 있는지 살펴봐. 우산이 필요한 날이야!', tag: `${S6}.hows-weather` },
      { q: "영어 'It's cold.', 우리말 뜻은 무엇일까요?", ch: ['날씨가 추워.', '날씨가 더워.', '바람이 불어.', '날씨가 맑아.'], a: '날씨가 추워.', h: '겨울에 장갑과 목도리를 하는 날을 떠올려 봐!', tag: `${S6}.meaning` },
      { p: "A: How's the ___? / B: It's windy.", q: DIALOG_Q, ch: ['weather', 'color', 'name', 'book'], a: 'weather', h: 'B가 바람이 분다고 대답했어. 날씨를 뜻하는 영어 낱말을 떠올려 봐!', tag: `${S6}.dialog-blank` },
    ],
    hunt: [
      ["'더운' 날씨를 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'hot', ['cold', 'cool', 'snowy']],
      ["'It's snowy.'에 맞는 그림을 든 몬스터를 찾아라!", '🌨️', ['☀️', '🌧️', '🌬️']],
      ["'선선한' 날씨를 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'cool', ['hot', 'warm', 'rainy']],
    ],
    pairs: ALL_WX.filter((x) => x.e).map((x) => [x.e, x.en]), pairRel: '그림과 날씨 낱말',
  });
})();

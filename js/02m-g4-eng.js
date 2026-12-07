/* 별빛 학습지 — 4학년 영어 진도 단원 (1학기 6단원 · 2학기 6단원) */
'use strict';
/* 3~6학년 영어 교과서는 출판사마다 단원이 달라서, 2022 개정 교과서(미래엔·동아)에 공통으로 나오는
   주제로 단원을 짰습니다. 3학년에서 배운 인사·기분·can·날씨 표현을 넓혀
   How are you? · This is my ~. · Don't ~. · Let's ~. · What are you doing? · What time is it? ·
   Where is ~? · What day is it? · Is this your ~? · How much is it? · Who is she? · 일상 활동 문장을 다룹니다.
   문장·대화·힌트는 모두 자체 집필. 전역 이름을 만들지 않도록 파일 전체를 즉시 실행 함수 안에 둡니다.
   단원 수가 많아 한 파일에 둠 (12단원이 공통 도우미를 함께 씁니다). */
(() => {
  /* ---------- 공통 도우미 ---------- */
  const big = (text) => ({ t: 'big', text });
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const ask = (en) => `'${en}'에 알맞은 대답은 무엇일까요?`;
  const BLANK_Q = '대화의 빈칸에 알맞은 말은 무엇일까요?';
  const H = {
    meanEK: '낱말을 소리 내어 읽어 보고, 영상에서 배운 장면을 떠올려 봐!',
    meanKE: '보기 낱말을 하나씩 소리 내어 읽으며 우리말 뜻과 맞는지 견주어 봐!',
    pic: '그림이 무엇을 나타내는지 우리말로 먼저 말해 봐. 그다음 알맞은 영어 표현을 떠올려 보자!',
    picRev: '영어 표현의 뜻을 먼저 떠올려 봐. 그 뜻에 어울리는 그림을 찾아보자!',
    reply: '묻는 말의 뜻을 먼저 떠올려 봐. 그 물음에 자연스럽게 이어지는 대답을 찾아보자!',
    blank: '빈칸 앞뒤 낱말을 잘 읽어 봐. 대화가 자연스럽게 이어지려면 어떤 말이 와야 할까?',
    spell: '낱말을 천천히 소리 내어 읽으며 글자를 하나씩 짚어 봐. 빠지거나 바뀐 글자가 없는지 살펴보자!',
    spellBad: '보기 낱말을 한 글자씩 꼼꼼히 살펴봐. 빠진 글자, 더 들어간 글자, 자리가 바뀐 글자를 찾아보자!',
    order: '영어 문장은 보통 누가, 어떻게 하는지, 무엇을 순서로 써. 우리말 뜻을 떠올리며 낱말 순서를 하나씩 확인해 봐!',
    orderQ: '묻는 문장은 묻는 낱말이 맨 앞에 와. 그다음 낱말 순서를 우리말 뜻과 견주어 차근차근 살펴봐!',
  };
  const won = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  // 문제 만들기 조각(maker) — 생성기 하나에 여러 조각을 섞어 쓸 수 있음
  const mix = (...makers) => () => pick(makers)();
  const G = (key, name, label, diff, ...makers) => ({ tag: `${key}.${name}`, label, diff, make: makers.length > 1 ? mix(...makers) : makers[0] });

  // 낱말 뜻: vocab = [[그림, 영어, 우리말, 함께 보기에 넣지 않을 영어들?], ...]
  const meaning = (vocab) => () => {
    const [, en, ko] = pick(vocab);
    return R(0, 1)
      ? Q(`영어 '${en}', 우리말 뜻은 무엇일까요?`, withOthers(ko, vocab.map((x) => x[2])), ko, H.meanEK)
      : Q(`'${ko}', 영어로 무엇일까요?`, withOthers(en, vocab.map((x) => x[1])), en, H.meanKE);
  };
  // 그림 ↔ 영어 표현 (그림이 있는 낱말끼리만 보기로 씀)
  const picture = (vocab, fmt, q, revQ) => {
    const list = vocab.filter((x) => x[0]);
    const others = (it) => list.filter((x) => x !== it && !(it[3] || []).includes(x[1]) && !(x[3] || []).includes(it[1]));
    return () => {
      const it = pick(list), os = others(it), a = fmt(it[1]);
      return R(0, 1)
        ? Q(q, withOthers(a, os.map((x) => fmt(x[1]))), a, H.pic, { v: big(it[0]) })
        : Q(revQ(a), withOthers(it[0], os.map((x) => x[0])), it[0], H.picRev);
    };
  };
  // 손으로 쓴 문항 목록: [문제, 정답, 오답들, { p, v, h }]
  const items = (list, hint) => () => {
    const [q, a, w, o = {}] = pick(list), ex = {};
    if (o.p) ex.p = o.p;
    if (o.v) ex.v = big(o.v);
    return Q(q, withOthers(a, w), a, o.h || hint, ex);
  };
  const replies = (list) => items(list, H.reply);
  // 대화 빈칸: [대화, 정답, 오답들, 힌트?, 문제 앞말?, 그림?]
  const blanks = (list) => items(list.map(([p, a, w, h, pre, v]) => [pre ? `${pre} ${BLANK_Q}` : BLANK_Q, a, w, { p, h, v }]), H.blank);
  // 철자: [영어, 우리말, 틀린 철자 3개] — 바른 철자 고르기 · 틀린 철자 찾기
  const spelling = (list) => () => {
    const [en, ko, bad] = pick(list);
    if (R(0, 2)) return Q(`'${ko}', 영어로 바르게 쓴 것은 무엇일까요?`, [en, ...bad], en, H.spell);
    const wrong = pick(bad), rights = shuffle(list.filter((x) => x[0] !== en)).slice(0, 3).map((x) => x[0]);
    return Q('철자가 틀린 낱말은 무엇일까요?', [wrong, ...rights], wrong, H.spellBad);
  };
  // 문장 순서: [영어 문장(4낱말 이상), 우리말 뜻, 뜻은 달라도 말이 되는 순서(오답에서 뺌)?]
  // 첫 낱말은 그대로 두고 나머지 낱말 순서만 바꿔 오답을 만듦 (묻는 낱말·주어 자리는 그대로)
  const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
  const lowFirst = (t) => (/^(I|I'm|TV|Tom|Mina)$/.test(t) ? t : t[0].toLowerCase() + t.slice(1));
  const order = (list) => () => {
    const [s, ko, bad = []] = pick(list), end = s.slice(-1), [first, ...rest] = s.slice(0, -1).split(' ');
    const wrongs = perms(rest).map((p) => `${first} ${p.join(' ')}${end}`).filter((x) => x !== s && !bad.includes(x));
    const cards = shuffle([first, ...rest].map((t, i) => (i ? t : lowFirst(t))));
    return Q(`'${ko}'라는 뜻이 되도록 낱말 카드를 바르게 늘어놓은 문장은 무엇일까요? (${cards.join(', ')})`, withOthers(s, wrongs), s, end === '?' ? H.orderQ : H.order);
  };
  // 단원마다 공통으로 쓰는 네 생성기: 알맞은 대답 · 대화 빈칸 · 바른 철자 · 문장 순서
  const STD = (key, o) => [
    ...(o.replies ? [G(key, 'reply', '알맞은 대답', 1, replies(o.replies))] : []),
    G(key, 'blank', '대화 빈칸', 2, blanks(o.blanks)),
    G(key, 'spelling', '바른 철자', 2, spelling(o.spell)),
    G(key, 'order', '문장 순서', 2, order(o.order)),
  ];
  const pairsOf = (vocab, n = 8) => vocab.slice(0, n).map(([, en, ko]) => [ko, en]);

  /* =====================================================================
     1학기 1단원 · 안부와 기분 (3학년 기분 낱말에 great · so-so · excited · worried 등을 더함)
     ===================================================================== */
  const K11 = '4-eng-1-1';
  const V11 = [
    ['😫', 'tired', '피곤한', ['sleepy', 'bored']], ['🤒', 'sick', '아픈'], ['🤩', 'excited', '신이 난'], ['😟', 'worried', '걱정되는', ['nervous']],
    ['😴', 'sleepy', '졸린', ['tired', 'bored']], ['🥱', 'bored', '지루한', ['tired', 'sleepy']], ['😬', 'nervous', '긴장한', ['worried']], ['😢', 'sad', '슬픈'],
    ['', 'great', '아주 좋은'], ['', 'so-so', '그저 그런'], ['', 'thirsty', '목마른'], ['', 'full', '배부른'], ['', 'hungry', '배고픈'],
  ];
  defineUnit(K11, {
    title: '안부와 기분',
    sc: [
      ['친구를 만나면 How are you? 하고 안부를 물어. 잘 지내? 기분이 어때? 라는 뜻이야.', { t: 'word', text: 'How are you?', sub: '잘 지내? 기분이 어때?' }],
      ["기분이 아주 좋으면 I'm great! 그저 그러면 So-so. 하고 대답해.", { t: 'pair', l: "😄 I'm great.", r: '😐 So-so.' }],
      ["힘들 때는 I'm tired. 아플 때는 I'm sick. 걱정될 때는 I'm worried. 하고 말해.", { t: 'list', items: ["😫 I'm tired.", "🤒 I'm sick.", "😟 I'm worried."] }],
      ["친구 얼굴이 안 좋아 보이면 What's wrong? 무슨 일 있니? 하고 물어봐.", { t: 'word', text: "What's wrong?", sub: '무슨 일 있니?' }],
    ],
    gens: [
      G(K11, 'meaning', '기분 낱말 뜻', 1, meaning(V11)),
      G(K11, 'face', '그림 보고 기분 말하기', 1, picture(V11, (w) => `I'm ${w}.`, "'How are you?' 하고 물었어요. 그림에 알맞은 대답은 무엇일까요?", (s) => `'${s}' 하고 말한 친구의 얼굴은 무엇일까요?`)),
      ...STD(K11, {
        replies: [
          [ask('How are you?'), "I'm fine, thank you.", ["I'm ten years old.", 'Nice to meet you.', "It's a pencil.", 'Good night.']],
          [ask('How are you today?'), "I'm great.", ["It's Monday.", 'Yes, I can.', "It's red.", 'See you later.']],
          [ask('Are you okay?'), "Yes, I'm fine.", ['Yes, it is.', "No, it isn't.", "I'm Mina.", 'Yes, you are.']],
          [ask("What's wrong?"), "I'm sick.", ["It's a book.", 'Nice to meet you.', 'Good morning.', 'Yes, I do.'], { h: "What's wrong?은 걱정하며 무슨 일이 있는지 묻는 말이야. 어디가 안 좋은지 알려 주는 대답을 찾아보자!" }],
          ['친구가 아파 보여요. 걱정하며 물어볼 때 알맞은 말은 무엇일까요?', "What's wrong?", ['How old are you?', 'What time is it?', 'What color is it?', "What's your name?"], { h: '무슨 일이 있는지 걱정하며 묻는 말을 떠올려 봐!' }],
          ["친구가 'How are you?' 하고 물었어요. 물을 많이 마시고 싶을 때 알맞은 대답은 무엇일까요?", "I'm thirsty.", ["I'm full.", "I'm sleepy.", "I'm excited.", "I'm bored."], { h: '물이 마시고 싶을 때의 느낌을 영어로 떠올려 봐!' }],
          ["친구가 'How are you?' 하고 물었어요. 밥을 많이 먹어서 배가 부를 때 알맞은 대답은 무엇일까요?", "I'm full.", ["I'm hungry.", "I'm thirsty.", "I'm nervous.", "I'm worried."], { h: '배고픈 것과 반대되는 느낌을 떠올려 봐!' }],
          ["친구가 'How are you?' 하고 물었어요. 그저 그럴 때 알맞은 대답은 무엇일까요?", 'So-so.', ["I'm great.", "I'm excited.", 'Thank you.', 'Me, too.'], { h: '아주 좋지도, 나쁘지도 않을 때 쓰는 짧은 대답을 떠올려 봐!' }],
          [ask('How is your mom?'), "She's fine.", ["He's fine.", "It's fine.", "I'm fine.", "You're fine."], { h: '엄마는 여자 어른이야. 여자 한 사람을 가리키는 말로 시작하는 대답을 찾아봐!' }],
        ],
        blanks: [
          ["A: How ___ you? / B: I'm fine, thank you.", 'are', ['is', 'am', 'do'], 'you와 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ["A: How are ___? / B: I'm good, thanks.", 'you', ['your', 'I', 'me'], '상대방의 기분을 묻는 말이야. 상대방을 가리키는 낱말을 찾아보자!'],
          ["A: How are you? / B: I'm fine, ___ you.", 'thank', ['thanks', 'sorry', 'please'], '고마워라는 뜻이 되도록 you 앞에 올 낱말을 생각해 봐!'],
          ['A: You look sad. / B: Yes, I ___ sad.', 'am', ['is', 'are', 'be'], 'I와 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ['A: How is your dad? / B: He ___ great.', 'is', ['am', 'are', 'be'], 'He와 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ["A: What's wrong? / B: I'm ___. I have a cold.", 'sick', ['excited', 'great', 'full'], '감기에 걸렸을 때의 몸 상태를 떠올려 봐!'],
          ['A: How are you? / B: I have a test today. I am ___.', 'nervous', ['full', 'great', 'thirsty'], '시험 보기 전 두근두근한 마음을 떠올려 봐!'],
          ["A: Are you excited? / B: Yes! It's my ___ today.", 'birthday', ['homework', 'test', 'cold'], '신이 날 만한 특별한 날을 떠올려 봐!'],
        ],
        spell: [
          ['excited', '신이 난', ['exsited', 'excitid', 'eccited']], ['bored', '지루한', ['bord', 'boared', 'borde']],
          ['worried', '걱정되는', ['woried', 'worryed', 'warried']], ['nervous', '긴장한', ['nervus', 'nervouse', 'nurvous']],
          ['thirsty', '목마른', ['thirsy', 'thursty', 'thristy']], ['great', '아주 좋은', ['gret', 'graet', 'greit']],
          ['sick', '아픈', ['sik', 'sikk', 'sek']], ['tired', '피곤한', ['tierd', 'tird', 'taired']],
        ],
        order: [
          ['How are you today?', '오늘 기분이 어때'], ['I am very tired.', '나는 아주 피곤해'], ['I am not sad.', '나는 슬프지 않아'],
          ['My dad is sick.', '우리 아빠는 아프셔'], ['How is your mom?', '너희 엄마는 잘 지내셔'], ['I am so excited.', '나는 정말 신이 나'],
        ],
      }),
    ],
    qs: [
      { q: ask('How are you?'), ch: ["I'm fine, thank you.", "I'm Mina.", "It's a pen.", 'Nice to meet you.'], a: "I'm fine, thank you.", h: '안부를 묻는 말이야. 내 기분이나 몸 상태를 알려 주는 대답을 찾아보자!', tag: `${K11}.reply` },
      { q: "그림을 보고 빈칸에 알맞은 낱말을 골라요. I'm ___.", v: big('🤒'), ch: ['sick', 'excited', 'great', 'full'], a: 'sick', h: '열이 나고 아플 때의 모습이야. 몸이 아프다는 뜻의 낱말을 떠올려 봐!', tag: `${K11}.face` },
      { q: "영어 'worried', 우리말 뜻은 무엇일까요?", ch: ['걱정되는', '신이 난', '지루한', '배부른'], a: '걱정되는', h: '시험 전날이나 친구가 아플 때 드는 마음을 나타내는 낱말이야!' },
      { p: "A: What's wrong? / B: I'm tired.", q: 'B의 얼굴로 알맞은 그림은 무엇일까요?', ch: ['😫', '🤩', '😄', '🤒'], a: '😫', h: 'tired의 뜻을 먼저 떠올려 봐. 그 기분일 때 짓는 표정을 찾아보자!', tag: `${K11}.face` },
    ],
    hunt: [
      ["'신이 난'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'excited', ['bored', 'worried', 'tired']],
      ["'What's wrong?'에 알맞은 대답 팻말을 찾아라!", "I'm sick.", ["I'm ten.", "It's red.", 'Hello.']],
      ["'I'm sick.' 하고 말하는 얼굴을 든 몬스터를 찾아라!", '🤒', ['🤩', '😄', '😴', '😬']],
    ],
    pairs: pairsOf(V11), pairRel: '우리말과 영어',
  });

  /* =====================================================================
     1학기 2단원 · 가족·친구 소개
     ===================================================================== */
  const K12 = '4-eng-1-2';
  const V12 = [
    ['👴', 'grandpa', '할아버지'], ['👵', 'grandma', '할머니'], ['👨', 'dad', '아빠'], ['👩', 'mom', '엄마'],
    ['👦', 'brother', '형·오빠·남동생'], ['👧', 'sister', '언니·누나·여동생'], ['', 'uncle', '삼촌'], ['', 'aunt', '이모·고모'],
    ['', 'cousin', '사촌'], ['', 'friend', '친구'], ['', 'family', '가족'], ['👶', 'baby', '아기'],
  ];
  defineUnit(K12, {
    title: '가족·친구 소개',
    sc: [
      ['가족이나 친구를 소개할 때는 This is my ~ 라고 말해. This is my dad. 이분은 우리 아빠야!', { t: 'word', text: 'This is my dad.', sub: '👨 이분은 우리 아빠야.' }],
      ['가족 낱말을 알아볼까? grandpa는 할아버지, grandma는 할머니, uncle은 삼촌, aunt는 이모나 고모야.', { t: 'list', items: ['👴 grandpa', '👵 grandma', 'uncle 삼촌', 'aunt 이모·고모'] }],
      ['소개받은 사람에게는 Nice to meet you! 만나서 반가워 하고 인사해.', { t: 'word', text: 'Nice to meet you.', sub: '만나서 반가워.' }],
      ['대답할 때는 끝에 too를 붙여서 Nice to meet you, too! 나도 만나서 반가워!', { t: 'pair', l: 'Nice to meet you.', r: 'Nice to meet you, too.' }],
    ],
    gens: [
      G(K12, 'meaning', '가족 낱말 뜻', 1, meaning(V12)),
      G(K12, 'introduce', '가족 소개하기', 1, picture(V12.filter((x) => x[1] !== 'baby'), (w) => `This is my ${w}.`, '그림 속 사람을 소개하는 말로 알맞은 것은 무엇일까요?', (s) => `'${s}'에 알맞은 그림은 무엇일까요?`)),
      ...STD(K12, {
        replies: [
          ["친구가 'This is my sister, Jane.' 하고 소개했어요. Jane에게 할 말로 알맞은 것은 무엇일까요?", 'Nice to meet you.', ['Goodbye.', "I'm sorry.", 'Good night.', 'See you later.'], { h: '처음 만난 사람에게 하는 인사를 떠올려 봐!' }],
          [ask('Nice to meet you.'), 'Nice to meet you, too.', ["You're welcome.", "It's my dad.", "I'm sorry.", 'Good night.'], { h: '반갑다는 인사를 들었어. 나도 반갑다고 말하는 대답을 찾아보자!' }],
          ['처음 만난 친구에게 할 인사로 알맞은 것은 무엇일까요?', 'Nice to meet you.', ['See you later.', 'Good night.', 'Thank you.', "I'm sorry."]],
          ['친구에게 우리 아빠를 소개할 때 알맞은 말은 무엇일까요?', 'This is my dad.', ['This is my mom.', 'I am your dad.', 'Is this your dad?', 'Where is my dad?'], { h: '소개할 때는 이분은 우리 ~야 라고 말해. 아빠를 가리키는 낱말도 꼭 확인해 봐!' }],
          ['친구에게 사촌 동생 지아를 소개할 때 알맞은 말은 무엇일까요?', 'This is my cousin, Jia.', ['This is my uncle, Jia.', 'I am Jia.', 'Is this Jia?'], { h: '사촌을 뜻하는 낱말이 들어간 소개를 찾아봐!' }],
          [ask("Hi, I'm Amy. This is my brother, Ben."), 'Nice to meet you, Ben.', ['Goodbye, Ben.', "I'm sorry, Ben.", 'Good night, Amy.'], { h: '친구가 동생을 소개했어. 처음 만난 사람에게 하는 인사를 찾아보자!' }],
        ],
        blanks: [
          ['A: This ___ my mom. / B: Nice to meet you.', 'is', ['am', 'are', 'do'], 'This와 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ['A: ___ is my brother, Sam. / B: Hi, Sam.', 'This', ['I', 'Am', 'Are'], '옆에 있는 사람을 가리키며 소개하는 말이야. 이 사람, 이분을 뜻하는 낱말을 찾아봐!'],
          ['A: Nice to ___ you. / B: Nice to meet you, too.', 'meet', ['eat', 'met', 'meets'], 'B의 대답에 똑같은 낱말이 숨어 있어. 잘 찾아봐!'],
          ['A: Nice to meet you. / B: Nice to meet you, ___.', 'too', ['to', 'two', 'so'], '나도라는 뜻의 낱말이야. 소리가 같은 낱말이 많으니 철자를 잘 보자!'],
          ['A: This is ___ dad. / B: Hello, Mr. Kim.', 'my', ['I', 'me', 'you'], '우리 아빠, 내 아빠처럼 내 것을 나타내는 낱말을 떠올려 봐!'],
          ['A: This is my grandma. / B: Nice to meet ___.', 'you', ['your', 'me', 'I'], '만나서 반가운 사람은 바로 상대방이야!'],
          ["A: Who is she? / B: She's my mom's sister. She's my ___.", 'aunt', ['uncle', 'cousin', 'grandma'], '엄마의 자매는 나에게 누구일까? 우리말로 먼저 떠올려 봐!'],
          ["A: Who is he? / B: He's my dad's dad. He's my ___.", 'grandpa', ['uncle', 'brother', 'grandma'], '아빠의 아빠는 나에게 누구일까? 우리말로 먼저 떠올려 봐!'],
        ],
        spell: [
          ['family', '가족', ['famly', 'femily', 'familly']], ['brother', '형·오빠·남동생', ['bruther', 'brather', 'borther']],
          ['sister', '언니·누나·여동생', ['sistor', 'sitser', 'sisther']], ['friend', '친구', ['freind', 'frend', 'friand']],
          ['uncle', '삼촌', ['uncel', 'unkle', 'oncle']], ['grandma', '할머니', ['grandmo', 'grendma', 'grandme']],
          ['cousin', '사촌', ['cousen', 'cusin', 'couzin']], ['meet', '만나다', ['meit', 'mett', 'miet']],
        ],
        order: [
          ['This is my dad.', '이분은 우리 아빠야'], ['Nice to meet you.', '만나서 반가워'], ['She is my aunt.', '그분은 우리 이모야'],
          ['This is my friend.', '이 아이는 내 친구야'], ['He is my uncle.', '그분은 우리 삼촌이야'], ['I love my family.', '나는 우리 가족을 사랑해'],
        ],
      }),
    ],
    qs: [
      { q: '처음 만난 친구에게 하는 인사로 알맞은 것은 무엇일까요?', ch: ['Nice to meet you.', 'Good night.', 'See you later.', "I'm sorry."], a: 'Nice to meet you.', h: '처음 만나서 반갑다는 뜻의 인사를 떠올려 봐!', tag: `${K12}.reply` },
      { q: ask('Nice to meet you.'), ch: ['Nice to meet you, too.', 'Yes, it is.', "I'm sorry.", 'Goodbye.'], a: 'Nice to meet you, too.', h: '나도 반갑다고 할 때는 끝에 나도라는 낱말을 붙여!', tag: `${K12}.reply` },
      { q: '그림 속 사람을 소개하는 말로 알맞은 것은 무엇일까요?', v: big('👴'), ch: ['This is my grandpa.', 'This is my grandma.', 'This is my sister.', 'This is my mom.'], a: 'This is my grandpa.', h: '그림 속 사람이 누구인지 우리말로 먼저 말해 봐. 할아버지일까, 할머니일까?', tag: `${K12}.introduce` },
    ],
    hunt: [
      ["'할머니'를 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'grandma', ['grandpa', 'mom', 'sister', 'aunt']],
      ["'Nice to meet you, ___.' 빈칸 팻말을 든 몬스터를 찾아라!", 'too', ['to', 'two', 'so']],
      ["'This is my dad.'의 dad에 맞는 그림을 든 몬스터를 찾아라!", '👨', ['👩', '👧', '👵', '👶']],
    ],
    pairs: pairsOf(V12), pairRel: '우리말과 영어',
  });

  /* =====================================================================
     1학기 3단원 · 하지 말라고 말하기
     ===================================================================== */
  const K13 = '4-eng-1-3';
  const V13 = [
    ['🚫🏃', 'run', '달리다'], ['🚫🍔', 'eat', '먹다'], ['🚫📸', 'take pictures', '사진을 찍다'], ['🚫🏊', 'swim', '수영하다'],
    ['🚫👆', 'touch', '만지다'], ['🚫🥤', 'drink', '마시다'], ['🚫📢', 'shout', '소리치다'], ['', 'push', '밀다'],
    ['', 'jump', '뛰어오르다'], ['', 'sit', '앉다'], ['', 'open', '열다'], ['', 'close', '닫다'],
  ];
  const SIT13 = (sit) => `${sit} 친구에게 할 말로 알맞은 것은 무엇일까요?`;
  defineUnit(K13, {
    title: '하지 말라고 말하기',
    sc: [
      ["하지 말라고 할 때는 동작 낱말 앞에 Don't를 붙여. Don't run! 뛰지 마!", { t: 'word', text: "Don't run.", sub: '🏃 뛰지 마.' }],
      ["끝에 please를 붙이면 더 공손해져. Don't run, please. 뛰지 말아 줘.", { t: 'word', text: "Don't run, please.", sub: '뛰지 말아 줘.' }],
      ['이런 말을 들으면 Okay, sorry. 알았어, 미안해 하고 대답하자.', { t: 'pair', l: "Don't touch, please.", r: 'Okay, sorry.' }],
      ["장소마다 지켜야 할 규칙이 있어. Don't eat. Don't swim. Don't take pictures!", { t: 'list', items: ["🚫🍔 Don't eat.", "🚫🏊 Don't swim.", "🚫📸 Don't take pictures."] }],
    ],
    gens: [
      G(K13, 'meaning', '동작 낱말 뜻', 1, meaning(V13)),
      G(K13, 'sign', '규칙 표지판', 1, picture(V13, (w) => `Don't ${w}.`, '표지판 그림에 알맞은 말은 무엇일까요?', (s) => `'${s}'에 알맞은 표지판은 무엇일까요?`)),
      ...STD(K13, {
        replies: [
          [ask("Don't run, please."), 'Okay, sorry.', ['Yes, it is.', 'Nice to meet you.', "It's three o'clock.", 'Sounds good.']],
          [ask("Don't eat here, please."), "Oh, I'm sorry.", ["I'm fine, thank you.", 'Good morning.', "It's my cap.", "Let's eat."]],
          [ask("Don't touch it, please."), 'Okay, I see.', ["You're welcome.", 'Nice to meet you.', "It's Monday.", 'Yes, I can.']],
          [SIT13('도서관에서 친구가 큰 소리로 떠들어요.'), "Don't shout, please.", ["Don't sit, please.", "Let's shout.", 'Shout, please.', 'Sounds good.'], { h: '하지 말라고 할 때는 무엇으로 시작하는지 떠올려 봐. 떠드는 동작도 잘 확인해!' }],
          [SIT13('수영장 옆에서 친구가 뛰어다녀요.'), "Don't run, please.", ["Let's run.", 'Run fast, please.', "Don't sleep, please.", 'Okay, sorry.']],
          [SIT13('박물관에서 친구가 전시품을 만지려고 해요.'), "Don't touch, please.", ['Touch it, please.', "Don't sit, please.", "Let's touch it.", 'Okay, sorry.']],
          [SIT13('미술관에서 친구가 사진을 찍으려고 해요.'), "Don't take pictures.", ['Take pictures, please.', "Let's take pictures.", "Don't eat, please.", 'Sounds good.']],
          [SIT13('버스 안에서 친구가 과자를 먹으려고 해요.'), "Don't eat here, please.", ['Eat here, please.', "Let's eat here.", "Don't sit, please.", 'Okay, sorry.']],
          [SIT13('줄을 서 있는데 친구가 앞 친구를 밀어요.'), "Don't push, please.", ['Push, please.', "Let's push.", "Don't swim, please.", 'Okay, sorry.']],
        ],
        blanks: [
          ['A: ___ run, please. / B: Okay, sorry.', "Don't", ['Do', 'Not', 'No'], '하지 말라고 할 때 동작 낱말 앞에 붙이는 말을 떠올려 봐!'],
          ["A: Please don't touch it. / B: Okay, ___.", 'sorry', ['please', 'thank', 'welcome'], '규칙을 어겨서 사과할 때 쓰는 낱말을 떠올려 봐!'],
          ["A: Don't ___, please. / B: Okay.", 'run', ['runs', 'running', 'ran'], "Don't 뒤에는 동작 낱말의 원래 모양을 그대로 써!"],
          ["A: Please don't ___ the door. / B: Okay.", 'open', ['opens', 'opening', 'opened'], "don't 뒤에는 꼬리가 붙지 않은 원래 모양을 써!"],
          ["A: Don't ___ pictures here. / B: Oh, I'm sorry.", 'take', ['takes', 'taking', 'took'], "사진을 찍다는 영어로 어떤 낱말과 함께 쓰는지 떠올려 봐. don't 뒤에는 원래 모양이야!"],
          ["A: Don't push, please. / B: Oh, I'm ___.", 'sorry', ['fine', 'happy', 'hungry'], '잘못했을 때 하는 말을 떠올려 봐!'],
          ["A: Don't eat in the library, ___. / B: Okay, sorry.", 'please', ['sorry', 'hello', 'okay'], '부탁할 때 문장 끝에 붙이면 공손해지는 낱말이야!'],
          ["A: Don't ___ in the pool. / B: Okay.", 'jump', ['jumps', 'jumping', 'jumped'], "Don't 뒤에는 동작 낱말에 아무 꼬리도 붙이지 않아!"],
        ],
        spell: [
          ['touch', '만지다', ['toch', 'tuch', 'touhc']], ['shout', '소리치다', ['shaut', 'showt', 'shuot']],
          ['please', '부디, 제발', ['pleas', 'plese', 'pliase']], ['sorry', '미안한', ['sory', 'sorri', 'sorrry']],
          ['swim', '수영하다', ['swimm', 'swin', 'sweem']], ['push', '밀다', ['pussh', 'puhs', 'puch']],
          ['picture', '사진, 그림', ['pictur', 'pikture', 'picter']], ['library', '도서관', ['libary', 'liberry', 'librery']],
        ],
        order: [
          ["Don't run in the hall.", '복도에서 뛰지 마'], ["Please don't touch it.", '그것을 만지지 말아 줘'], ["Don't eat in class.", '수업 시간에 먹지 마'],
          ["Don't sit on the desk.", '책상 위에 앉지 마'], ["Don't push your friends.", '친구들을 밀지 마'], ["Don't jump on the bed.", '침대 위에서 뛰지 마'],
        ],
      }),
    ],
    qs: [
      { q: SIT13('도서관에서 친구가 뛰어다녀요.'), ch: ["Don't run, please.", "Let's run.", 'Run, please.', 'Nice to meet you.'], a: "Don't run, please.", h: '하지 말라고 할 때는 동작 낱말 앞에 무엇을 붙이는지 떠올려 봐!', tag: `${K13}.reply` },
      { q: ask("Don't touch, please."), ch: ['Okay, sorry.', 'Nice to meet you.', "I'm ten.", "It's sunny."], a: 'Okay, sorry.', h: '하지 말라는 말을 들었어. 알았다고 하며 사과하는 대답을 찾아보자!', tag: `${K13}.reply` },
      { q: '표지판 그림에 알맞은 말은 무엇일까요?', v: big('🚫📸'), ch: ["Don't take pictures.", "Don't eat.", "Don't run.", "Don't swim."], a: "Don't take pictures.", h: '빨간 금지 표시 안에 어떤 물건이 있는지 살펴봐. 그 물건으로 하는 동작을 떠올려 보자!', tag: `${K13}.sign` },
    ],
    hunt: [
      ["'Don't run.' 표지판을 든 몬스터를 찾아라!", '🚫🏃', ['🚫🏊', '🚫🍔', '🚫📸', '🚫👆']],
      ["'만지다'를 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'touch', ['push', 'run', 'swim', 'eat']],
      ["'Don't push, please.'에 알맞은 대답 팻말을 찾아라!", 'Sorry.', ['Thank you.', 'Me, too.', 'Hello.']],
    ],
    pairs: pairsOf(V13), pairRel: '우리말과 영어',
  });

  /* =====================================================================
     1학기 4단원 · 함께 하자고 제안하기
     ===================================================================== */
  const K14 = '4-eng-1-4';
  const V14 = [
    ['⚽', 'soccer', '축구'], ['⚾', 'baseball', '야구'], ['🏀', 'basketball', '농구'], ['🎾', 'tennis', '테니스'],
    ['🏸', 'badminton', '배드민턴'], ['🏐', 'volleyball', '배구'], ['🏓', 'table tennis', '탁구'], ['🎲', 'board games', '보드게임'],
    ['', 'hide-and-seek', '숨바꼭질'], ['', 'together', '함께'], ['', 'park', '공원'], ['', 'after school', '방과 후에'],
  ];
  const SAY14 = (s) => `친구가 '${s}' 하고 말했어요.`;
  defineUnit(K14, {
    title: '함께 하자고 제안하기',
    sc: [
      ["친구에게 함께 하자고 말할 때는 Let's를 써. Let's play soccer! 축구 하자!", { t: 'word', text: "Let's play soccer.", sub: '⚽ 축구 하자!' }],
      ['좋다고 할 때는 Sounds good! 좋아! 하고 대답해.', { t: 'word', text: 'Sounds good!', sub: '😊 좋아!' }],
      ["할 수 없을 때는 Sorry, I can't. 미안, 안 돼. 하고 대답하면 돼.", { t: 'pair', l: 'Sounds good!', r: "Sorry, I can't." }],
      ['운동 이름도 알아볼까? baseball은 야구, basketball은 농구, badminton은 배드민턴이야.', { t: 'list', items: ['⚾ baseball', '🏀 basketball', '🏸 badminton'] }],
    ],
    gens: [
      G(K14, 'meaning', '운동·놀이 낱말 뜻', 1, meaning(V14)),
      G(K14, 'suggest', '함께 하자고 말하기', 1, picture(V14, (w) => `Let's play ${w}.`, '그림을 보고 함께 하자고 말할 때 알맞은 말은 무엇일까요?', (s) => `'${s}'에 알맞은 그림은 무엇일까요?`)),
      ...STD(K14, {
        replies: [
          [ask("Let's play soccer."), 'Sounds good.', ["It's Monday.", 'Nice to meet you.', "I'm ten years old.", 'Yes, it is.']],
          ['친구에게 같이 농구를 하자고 말할 때 알맞은 말은 무엇일까요?', "Let's play basketball.", ['I play basketball.', "Don't play basketball.", "Let's play baseball.", 'Sounds good.'], { h: '함께 하자는 말은 무엇으로 시작하는지 떠올려 봐. 운동 이름도 꼭 확인해!' }],
          [`${SAY14("Let's play tennis.")} 좋다고 할 때 알맞은 대답은 무엇일까요?`, 'Sounds good.', ["Sorry, I can't.", "Don't play, please.", "I'm sorry.", 'No, thanks.']],
          [`${SAY14("Let's go swimming.")} 안 된다고 할 때 알맞은 대답은 무엇일까요?`, "Sorry, I can't.", ['Sounds good.', 'Great!', "Okay, let's go.", 'Sure!'], { h: '미안하다는 말과 할 수 없다는 말이 함께 들어간 대답을 찾아봐!' }],
          [`${SAY14("Let's play badminton after school.")} 좋다고 할 때 알맞은 대답은 무엇일까요?`, 'Okay. See you later.', ["Sorry, I can't.", "No, I don't.", "I'm busy."]],
          [`${SAY14("Let's play board games.")} 알맞은 대답은 무엇일까요?`, 'Great idea!', ["It's under the desk.", 'Nice to meet you.', 'Yes, it is.', "It's three o'clock."]],
          ['친구에게 공원에 가자고 말할 때 알맞은 말은 무엇일까요?', "Let's go to the park.", ["Don't go to the park.", 'I go to the park.', 'Where is the park?'], { h: '함께 하자고 할 때 쓰는 말로 시작하는 문장을 찾아봐!' }],
        ],
        blanks: [
          ['A: ___ play soccer. / B: Sounds good.', "Let's", ['Let', 'Lets', 'Is'], '함께 하자고 말할 때 쓰는 낱말이야. 작은 점(어퍼스트로피)이 있는지 잘 봐!'],
          ["A: Let's play baseball. / B: Sounds ___.", 'good', ['goods', 'well', 'sound'], '좋아! 하고 대답할 때 쓰는 낱말을 떠올려 봐!'],
          ["A: Let's play tennis. / B: Sorry, I ___.", "can't", ['can', 'am', 'not'], '미안하다고 했으니 할 수 없다는 뜻의 낱말이 와야 해!'],
          ["A: Let's ___ badminton. / B: Okay!", 'play', ['plays', 'playing', 'played'], "Let's 뒤에는 동작 낱말의 원래 모양을 써!"],
          ["A: Let's play ___. / B: Sounds good.", 'basketball', ['baseball', 'volleyball', 'soccer'], '그림 속 공을 잘 보고 어떤 운동인지 떠올려 봐!', '그림을 보고', '🏀'],
          ["A: Let's play ___. / B: Okay!", 'badminton', ['tennis', 'table tennis', 'baseball'], '그림 속 라켓과 공의 모양을 잘 보고 어떤 운동인지 떠올려 봐!', '그림을 보고', '🏸'],
          ["A: Let's play table tennis. / B: ___ good.", 'Sounds', ['Sound', 'Sounding', 'Sounded'], '좋아! 하고 대답하는 두 낱말 표현을 떠올려 봐. 앞 낱말 끝에 s가 있어!'],
          ["A: Let's go to the park. / B: Sorry, I can't. I have ___.", 'homework', ['soccer', 'park', 'fun'], '갈 수 없는 까닭을 말하고 있어. 해야 할 일을 떠올려 봐!'],
        ],
        spell: [
          ['soccer', '축구', ['socer', 'sooccer', 'soccor']], ['baseball', '야구', ['basebal', 'baceball', 'baseboll']],
          ['basketball', '농구', ['basketbal', 'baskitball', 'basketboll']], ['tennis', '테니스', ['tenis', 'tennes', 'tinnis']],
          ['badminton', '배드민턴', ['badmintan', 'badmington', 'bedminton']], ['volleyball', '배구', ['voleyball', 'volleybal', 'vollyball']],
          ['together', '함께', ['togather', 'togeter', 'tugether']], ['park', '공원', ['pak', 'parck', 'pahk']],
        ],
        order: [
          ["Let's go to the park.", '공원에 가자'], ["Let's play with my dog.", '우리 개랑 같이 놀자'], ["I can't play today.", '나는 오늘 놀 수 없어'],
          ["Let's play table tennis.", '탁구를 하자'], ["Let's meet at the park.", '공원에서 만나자'], ['That sounds very good.', '그거 아주 좋겠다'],
        ],
      }),
    ],
    qs: [
      { q: '친구에게 함께 축구를 하자고 말할 때 알맞은 말은 무엇일까요?', ch: ["Let's play soccer.", 'I play soccer.', "Don't play soccer.", "Sorry, I can't."], a: "Let's play soccer.", h: '함께 하자는 뜻의 낱말로 시작하는 문장을 찾아봐!', tag: `${K14}.reply` },
      { q: "'Let's play badminton.'에 거절하는 대답으로 알맞은 것은 무엇일까요?", ch: ["Sorry, I can't.", 'Sounds good.', "Okay, let's go.", 'Great!'], a: "Sorry, I can't.", h: '거절은 안 된다고 말하는 거야. 미안하다는 말이 들어간 대답을 찾아봐!', tag: `${K14}.reply` },
      { p: "A: Let's play baseball. / B: Sounds good.", q: '두 친구는 무엇을 하기로 했을까요?', ch: ['⚾', '⚽', '🏀', '🎾'], a: '⚾', h: 'A가 말한 운동 이름을 찾아 우리말로 바꿔 봐!', tag: `${K14}.suggest` },
    ],
    hunt: [
      ["'Let's play soccer.'에 좋다고 하는 팻말을 찾아라!", 'Great!', ['Sorry.', 'Goodbye.', 'Bye.']],
      ["'농구'를 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'basketball', ['baseball', 'volleyball', 'soccer']],
      ["'Let's play tennis.'의 tennis 그림을 든 몬스터를 찾아라!", '🎾', ['⚽', '🏀', '⚾', '🏸']],
    ],
    pairs: pairsOf(V14), pairRel: '우리말과 영어',
  });

  /* =====================================================================
     1학기 5단원 · 하고 있는 일
     ===================================================================== */
  const K15 = '4-eng-1-5';
  const V15 = [
    ['🍳', 'cooking', '요리하는 중'], ['📖', 'reading', '읽는 중'], ['😴', 'sleeping', '자는 중'], ['🎨', 'drawing', '그리는 중'],
    ['🎤', 'singing', '노래하는 중'], ['💃', 'dancing', '춤추는 중'], ['🏊', 'swimming', '수영하는 중'], ['🏃', 'running', '달리는 중'],
    ['🧹', 'cleaning', '청소하는 중'], ['', 'studying', '공부하는 중'], ['', 'writing', '쓰는 중'], ['', 'eating', '먹는 중'],
  ];
  defineUnit(K15, {
    title: '하고 있는 일',
    sc: [
      ['지금 무엇을 하는지 물을 때는 What are you doing? 뭐 하고 있니? 하고 물어.', { t: 'word', text: 'What are you doing?', sub: '뭐 하고 있니?' }],
      ["대답할 때는 I'm 뒤에 동작 낱말을 쓰고 끝에 ing를 붙여. I'm cooking! 요리하고 있어.", { t: 'word', text: "I'm cooking.", sub: '🍳 요리하고 있어.' }],
      ['read는 reading, sing은 singing, sleep은 sleeping! 끝에 ing만 붙이면 돼.', { t: 'list', items: ['📖 read · reading', '🎤 sing · singing', '😴 sleep · sleeping'] }],
      ['조심할 낱말도 있어. dance는 e를 빼고 dancing, run과 swim은 끝 글자를 한 번 더 써서 running, swimming!', { t: 'list', items: ['💃 dance · dancing', '🏃 run · running', '🏊 swim · swimming'] }],
    ],
    gens: [
      G(K15, 'meaning', '-ing 동작 뜻', 1, meaning(V15)),
      G(K15, 'doing', '하고 있는 일 말하기', 1, picture(V15, (w) => `I'm ${w}.`, "'What are you doing?' 하고 물었어요. 그림에 알맞은 대답은 무엇일까요?", (s) => `'${s}' 하고 말한 친구는 어떤 그림일까요?`)),
      ...STD(K15, {
        replies: [
          [ask('What are you doing?'), "I'm reading a book.", ["I'm fine, thank you.", "It's my book.", 'Yes, I am.', "It's Monday."]],
          [ask('What is she doing?'), "She's dancing.", ["She's my sister.", "I'm fine.", "She's ten.", 'Yes, she is.'], { h: '그 여자아이가 지금 하고 있는 동작을 말하는 대답을 찾아봐!' }],
          [ask('Are you cooking?'), 'Yes, I am.', ['Yes, it is.', 'Yes, you are.', 'Yes, I do.'], { h: 'Are you로 물으면 I와 짝꿍인 말로 대답해!' }],
          [ask('Are you sleeping?'), "No, I'm not.", ["No, it isn't.", "No, you aren't.", "No, I don't."], { h: 'Are you로 물으면 I와 짝꿍인 말로 대답해. 아니라고 할 때는 not을 붙여!' }],
          [ask('What are you doing, Mina?'), "I'm drawing a cat.", ["It's a cat.", 'I like cats.', 'This is my cat.', 'Yes, I can.']],
          [ask('What are you doing now?'), "I'm cleaning my room.", ["It's my room.", 'This is my room.', 'Yes, I am.', "It's ten o'clock."]],
          [ask('What is he doing?'), "He's swimming.", ["He's my brother.", "He's ten.", "He's tall.", 'Yes, he is.'], { h: '그 남자아이가 지금 하고 있는 동작을 말하는 대답을 찾아봐!' }],
        ],
        blanks: [
          ["A: What are you ___? / B: I'm cooking.", 'doing', ['do', 'does', 'did'], '지금 하고 있는 일을 묻는 말이야. 끝에 ing가 붙은 낱말을 찾아봐!'],
          ["A: What ___ you doing? / B: I'm reading.", 'are', ['is', 'am', 'do'], 'you와 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ["A: What are you doing? / B: I'm ___.", 'singing', ['sing', 'sings', 'sang'], "I'm 뒤에서 지금 하고 있는 일을 말할 때는 동작 낱말 끝에 무엇을 붙일까?", '그림을 보고', '🎤'],
          ["A: What are you doing? / B: I'm ___ a picture.", 'drawing', ['draw', 'draws', 'drew'], '지금 하고 있는 일이니까 동작 낱말 끝에 ing가 붙은 것을 골라!'],
          ["A: Are you sleeping? / B: No, I'm ___.", 'not', ['no', "don't", "isn't"], "아니라고 할 때 I'm 뒤에 붙이는 낱말을 떠올려 봐!"],
          ['A: What is Tom doing? / B: He ___ swimming.', 'is', ['am', 'are', 'be'], 'He와 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ["A: What are you doing? / B: I'm ___ TV.", 'watching', ['watch', 'watches', 'watched'], '지금 하고 있는 일이니까 ing가 붙은 모양을 찾아봐!'],
          ["A: What are you doing? / B: I'm ___.", 'dancing', ['danceing', 'dance', 'danced'], 'e로 끝나는 낱말에 ing를 붙일 때는 e를 어떻게 하는지 떠올려 봐!', '그림을 보고', '💃'],
        ],
        spell: [
          ['running', '달리는 중', ['runing', 'runnig', 'runnning']], ['swimming', '수영하는 중', ['swiming', 'swimmming', 'swimmeing']],
          ['dancing', '춤추는 중', ['danceing', 'dansing', 'dancin']], ['cooking', '요리하는 중', ['coocking', 'cookin', 'kooking']],
          ['sleeping', '자는 중', ['sleping', 'sleepping', 'sleepin']], ['writing', '쓰는 중', ['writeing', 'writting', 'wrighting']],
          ['reading', '읽는 중', ['reeding', 'readding', 'raeding']], ['drawing', '그리는 중', ['drawwing', 'drowing', 'draing']],
        ],
        order: [
          ['What are you doing?', '너는 무엇을 하고 있니'], ['He is playing soccer.', '그는 축구를 하고 있어'], ['Are you eating lunch?', '너는 점심을 먹고 있니'],
          ['I am washing my hands.', '나는 손을 씻고 있어'], ['They are watching TV.', '그들은 TV를 보고 있어'], ['I am cleaning my room.', '나는 내 방을 청소하고 있어'],
        ],
      }),
    ],
    qs: [
      { q: ask('What are you doing?'), ch: ["I'm cooking.", "I'm ten years old.", "It's Monday.", 'Nice to meet you.'], a: "I'm cooking.", h: '지금 무엇을 하고 있는지 묻는 말이야. 하고 있는 동작을 말하는 대답을 찾아보자!', tag: `${K15}.reply` },
      { q: '철자가 바른 낱말은 무엇일까요?', ch: ['swimming', 'swiming', 'swimeing', 'swimmming'], a: 'swimming', h: 'swim처럼 짧은 소리로 끝나는 낱말은 끝 글자를 한 번 더 쓰고 ing를 붙여!', tag: `${K15}.spelling` },
      { q: "그림을 보고 빈칸에 알맞은 말을 골라요. I'm ___.", v: big('🧹'), ch: ['cleaning', 'cooking', 'singing', 'sleeping'], a: 'cleaning', h: '그림 속 물건으로 무엇을 하는지 떠올려 봐!', tag: `${K15}.doing` },
    ],
    hunt: [
      ["'요리하는 중'에 맞는 낱말 팻말을 찾아라!", 'cooking', ['cleaning', 'reading', 'sleeping']],
      ['철자가 바른 낱말 팻말을 든 몬스터를 찾아라!', 'running', ['runing', 'runnig', 'runeing']],
      ["'I'm dancing.' 하고 말하는 그림을 든 몬스터를 찾아라!", '💃', ['🎤', '🍳', '📖', '😴']],
    ],
    pairs: pairsOf(V15), pairRel: '우리말과 영어',
  });

  /* =====================================================================
     1학기 6단원 · 시각 (정각 o'clock · 30분 thirty · It's time for ~)
     ===================================================================== */
  const K16 = '4-eng-1-6';
  const V16 = [
    ['', 'breakfast', '아침밥'], ['', 'lunch', '점심밥'], ['', 'dinner', '저녁밥'], ['', 'bed', '침대'],
    ['', 'school', '학교'], ['', 'class', '수업'], ['', 'clock', '시계'], ['', 'morning', '아침'],
    ['', 'night', '밤'], ['', 'homework', '숙제'], ['', 'get up', '일어나다'], ['', 'thirty', '30, 서른'],
  ];
  const clockOf = (h, half) => String.fromCodePoint((half ? 0x1F55C : 0x1F550) + h - 1);
  const timeEn = (h, half) => `It's ${NUM[h]} ${half ? 'thirty' : "o'clock"}.`;
  const timeKo = (h, half) => `${h}시${half ? ' 30분' : ''}`;
  const clockMaker = () => {
    const h = R(1, 12), half = R(0, 1), a = timeEn(h, half), next = (h % 12) + 1, prev = ((h + 10) % 12) + 1;
    const near = [timeEn(h, 1 - half), timeEn(next, half), timeEn(prev, half), timeEn(next, 1 - half)];
    const ko = timeKo(h, half);
    return R(0, 1)
      ? Q('시계를 보고 알맞은 대답을 골라요. What time is it?', withOthers(a, near), a, '짧은바늘이 가리키는 숫자를 먼저 읽어 봐. 긴바늘이 12에 있으면 정각, 6에 있으면 30분이야!', { v: big(clockOf(h, half)) })
      : Q(`지금은 ${ko}${kj(ko, '이에요', '예요')}. 'What time is it?'에 알맞은 대답은 무엇일까요?`, withOthers(a, near), a, "몇 시인지 숫자를 영어로 바꿔 봐. 정각이면 o'clock, 30분이면 thirty를 붙여!");
  };
  const TIME_FOR = [
    ['아침에 일어나서 밥을 먹을 시간이에요.', 'breakfast'], ['낮 12시, 점심을 먹을 시간이에요.', 'lunch'], ['저녁 6시, 가족과 저녁을 먹을 시간이에요.', 'dinner'],
    ['밤 9시, 이제 잠자리에 들 시간이에요.', 'bed'], ['아침 8시, 가방을 메고 학교에 갈 시간이에요.', 'school'], ['종이 울렸어요. 수업을 시작할 시간이에요.', 'class'],
  ];
  const timeForMaker = () => {
    const [sit, w] = pick(TIME_FOR), f = (x) => `It's time for ${x}.`;
    return Q(`${sit} 알맞은 말은 무엇일까요?`, withOthers(f(w), TIME_FOR.map((x) => f(x[1]))), f(w), "It's time for 뒤에 무엇을 할 시간인지 넣어. 상황에 맞는 낱말을 찾아봐!");
  };
  defineUnit(K16, {
    title: '시각',
    sc: [
      ['몇 시인지 물을 때는 What time is it? 하고 물어. 몇 시니? 라는 뜻이야.', { t: 'word', text: 'What time is it?', sub: `${clockOf(3, 0)} 몇 시니?` }],
      ["딱 정각일 때는 숫자 뒤에 o'clock을 붙여. It's three o'clock. 3시야!", { t: 'word', text: "It's three o'clock.", sub: `${clockOf(3, 0)} 3시` }],
      ["30분일 때는 숫자 뒤에 thirty를 붙이면 돼. It's seven thirty. 7시 30분이야.", { t: 'word', text: "It's seven thirty.", sub: `${clockOf(7, 1)} 7시 30분` }],
      ["무엇을 할 시간인지 말할 때는 It's time for ~. It's time for lunch! 점심 먹을 시간이야.", { t: 'list', items: ["🍳 It's time for breakfast.", "🍱 It's time for lunch.", "🛏️ It's time for bed."] }],
    ],
    gens: [
      G(K16, 'meaning', '일과 낱말 뜻', 1, meaning(V16)),
      G(K16, 'clock', '시각 말하기', 1, clockMaker),
      G(K16, 'time-for', '할 일 시간 말하기', 1, timeForMaker, replies([
        [ask('What time is it?'), "It's two o'clock.", ["It's Monday.", "It's sunny.", "I'm fine, thank you.", "It's my clock."]],
        [ask("It's time for lunch."), "Okay. Let's eat!", ['Good night.', 'Nice to meet you.', 'See you later.']],
        [ask('Is it time for bed?'), 'Yes, it is.', ['Yes, I am.', 'Yes, I do.', 'Yes, you are.'], { h: 'Is it으로 물으면 it과 짝꿍인 말로 대답해!' }],
      ])),
      ...STD(K16, {
        replies: [
          [ask('What time is it now?'), "It's ten thirty.", ["It's Friday.", "It's cloudy.", "It's my watch.", 'Yes, it is.']],
          [ask('What time do you get up?'), 'At seven.', ['On Monday.', 'In my room.', "I'm fine.", 'Yes, I do.'], { h: '몇 시에 일어나는지 묻고 있어. 시각을 말하는 대답을 찾아봐!' }],
          [ask("It's nine o'clock. It's time for bed."), 'Good night, Mom.', ['Good morning, Mom.', 'Nice to meet you.', "Let's play soccer."], { h: '잠자리에 들 때 가족에게 하는 인사를 떠올려 봐!' }],
          [ask('Is it time for school?'), "No, it isn't.", ["No, I'm not.", "No, I don't.", "No, you aren't."], { h: 'Is it으로 물으면 it과 짝꿍인 말로 대답해. 아니라고 할 때는 not이 붙어!' }],
        ],
        blanks: [
          ["A: What ___ is it? / B: It's ten o'clock.", 'time', ['day', 'color', 'name'], 'B가 시각을 알려 주었어. A는 무엇을 물어본 걸까?'],
          ["A: What time ___ it? / B: It's two o'clock.", 'is', ['are', 'am', 'do'], 'it과 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ["A: What time is it? / B: It's nine ___.", "o'clock", ['clock', "o'clocks", 'a clock'], '딱 정각일 때 숫자 뒤에 붙이는 말이야. 철자를 꼼꼼히 봐!'],
          ['A: What time is it? / B: ___ four thirty.', "It's", ['Its', 'It', 'Is'], '그것은 ~이다를 줄인 말이야. 작은 점(어퍼스트로피)이 있는지 잘 봐!'],
          ["A: It's twelve o'clock. / B: It's time ___ lunch.", 'for', ['to', 'at', 'in'], '무엇을 할 시간이라고 말할 때 time 뒤에 오는 낱말을 떠올려 봐!'],
          ["A: It's nine o'clock. It's time for ___. / B: Good night, Mom.", 'bed', ['lunch', 'school', 'breakfast'], 'B가 엄마에게 잘 자라는 인사를 했어. 무엇을 할 시간일까?'],
          ["A: Good morning! It's time for ___. / B: Yum! I love pancakes.", 'breakfast', ['bed', 'dinner', 'school'], '아침 인사를 하고 맛있는 음식을 먹으려 해. 아침에 먹는 밥을 떠올려 봐!'],
          ["A: What time is it? / B: It's eight o'clock. It's time for ___.", 'school', ['bed', 'lunch', 'dinner'], '그림 속 건물이 어디인지 떠올려 봐!', '그림을 보고', '🏫'],
        ],
        spell: [
          ['breakfast', '아침밥', ['brekfast', 'breakfest', 'braekfast']], ['lunch', '점심밥', ['lanch', 'lunck', 'lonch']],
          ['dinner', '저녁밥', ['dinnar', 'dinnor', 'dinerr']], ['morning', '아침', ['mornig', 'moning', 'morening']],
          ['homework', '숙제', ['homwork', 'homewerk', 'hoemwork']], ['clock', '시계', ['clok', 'klock', 'clockk']],
          ['thirty', '30, 서른', ['thurty', 'thirthy', 'tirty']], ['twelve', '12, 열둘', ['twelf', 'twleve', 'tweleve']],
        ],
        order: [
          ['What time is it?', '몇 시니'], ["It's time for lunch.", '점심 먹을 시간이야', ["It's for lunch time."]], ['I get up at seven.', '나는 7시에 일어나'],
          ['School starts at nine.', '학교는 9시에 시작해'], ['I go to bed at nine.', '나는 9시에 잠자리에 들어', ['I go at nine to bed.']], ['What time is it now?', '지금 몇 시니'],
        ],
      }),
    ],
    qs: [
      { q: '시계를 보고 알맞은 대답을 골라요. What time is it?', v: big(clockOf(3, 0)), ch: ["It's three o'clock.", "It's two o'clock.", "It's three thirty.", "It's four o'clock."], a: "It's three o'clock.", h: '짧은바늘이 가리키는 숫자를 읽어 봐. 긴바늘이 12에 있으면 정각이야!', tag: `${K16}.clock` },
      { q: '낮 12시, 점심을 먹을 시간이에요. 알맞은 말은 무엇일까요?', ch: ["It's time for lunch.", "It's time for bed.", "It's time for breakfast.", "It's time for school."], a: "It's time for lunch.", h: '점심밥을 영어로 무엇이라고 하는지 떠올려 봐!', tag: `${K16}.time-for` },
      { q: "'What time is it?'의 뜻은 무엇일까요?", ch: ['몇 시니?', '무슨 요일이니?', '몇 살이니?', '날씨가 어떠니?'], a: '몇 시니?', h: 'time은 시각이라는 뜻이야. 무엇을 묻는 말인지 생각해 봐!', tag: `${K16}.meaning` },
    ],
    hunt: [
      ["'It's six o'clock.'에 맞는 시계를 든 몬스터를 찾아라!", clockOf(6, 0), [clockOf(5, 0), clockOf(7, 0), clockOf(6, 1), clockOf(12, 0)]],
      ["'점심밥'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'lunch', ['dinner', 'breakfast', 'bed', 'school']],
      ["'It's time for bed.'에 어울리는 그림을 든 몬스터를 찾아라!", '🛏️', ['🍱', '🏫', '⚽', '🍳']],
    ],
    pairs: [[2, 0], [4, 0], [9, 0], [12, 0], [7, 1], [11, 1]].map(([h, half]) => [clockOf(h, half), `${NUM[h]} ${half ? 'thirty' : "o'clock"}`]), pairRel: '시계와 영어 시각',
  });

  /* =====================================================================
     2학기 1단원 · 물건의 위치 (in · on · under · next to)
     ===================================================================== */
  const K21 = '4-eng-2-1';
  const V21 = [
    ['', 'in', '안에'], ['', 'on', '위에'], ['', 'under', '아래에'], ['', 'next to', '옆에'],
    ['🛏️', 'bed', '침대'], ['🪑', 'chair', '의자'], ['', 'desk', '책상'], ['🛋️', 'sofa', '소파'],
    ['📦', 'box', '상자'], ['🎒', 'bag', '가방'], ['👟', 'shoe', '신발'], ['🚪', 'door', '문'], ['🧸', 'teddy bear', '곰 인형'],
  ];
  const THINGS21 = [['ball', '공'], ['cat', '고양이'], ['cap', '모자'], ['book', '책'], ['pencil', '연필'], ['shoe', '신발'], ['dog', '강아지'], ['teddy bear', '곰 인형']];
  const PLACES21 = [
    ['box', '상자', ['in', 'on', 'under', 'next to']], ['bed', '침대', ['on', 'under', 'next to']], ['desk', '책상', ['on', 'under', 'next to']],
    ['chair', '의자', ['on', 'under', 'next to']], ['sofa', '소파', ['on', 'under', 'next to']], ['table', '탁자', ['on', 'under', 'next to']], ['bag', '가방', ['in', 'next to']],
  ];
  const PREP_KO = { in: '안', on: '위', under: '아래', 'next to': '옆' };
  const PREPS = Object.keys(PREP_KO);
  const whereMaker = () => {
    const [obj, objKo] = pick(THINGS21), [place, placeKo, ok] = pick(PLACES21.filter((x) => x[0] !== obj)), prep = pick(ok);
    if (R(0, 1)) {
      const f = (x) => `It's ${x} the ${place}.`;
      return Q(`${objKo}${kj(objKo, '이', '가')} ${placeKo} ${PREP_KO[prep]}에 있어요. 'Where is the ${obj}?'에 알맞은 대답은 무엇일까요?`, withOthers(f(prep), PREPS.map(f)), f(prep), '우리말 문장에서 위치를 나타내는 말을 찾아봐. 그 말과 뜻이 같은 영어 낱말을 고르자!');
    }
    const f = (x) => `${placeKo} ${PREP_KO[x]}`;
    return Q(`${objKo}${kj(objKo, '은', '는')} 어디에 있을까요?`, withOthers(f(prep), PREPS.map(f)), f(prep), '위치를 나타내는 낱말의 뜻을 떠올려 봐. 영상에서 배운 네 가지 위치 낱말을 생각해 보자!', { p: `A: Where is the ${obj}? / B: It's ${prep} the ${place}.` });
  };
  defineUnit(K21, {
    title: '물건의 위치',
    sc: [
      ['물건이 어디 있는지 물을 때는 Where is ~? 하고 물어. Where is my shoe? 내 신발 어디 있니?', { t: 'word', text: 'Where is my shoe?', sub: '👟 내 신발 어디 있니?' }],
      ["대답은 It's 뒤에 위치를 나타내는 말을 써. in은 안에, on은 위에!", { t: 'pair', l: 'in 안에', r: 'on 위에' }],
      ['under는 아래에, next to는 옆에라는 뜻이야.', { t: 'pair', l: 'under 아래에', r: 'next to 옆에' }],
      ["It's under the desk. 책상 아래에 있어! 가구 이름 bed, chair, sofa도 함께 기억해.", { t: 'list', items: ["It's under the desk.", '🛏️ bed', '🪑 chair', '🛋️ sofa'] }],
    ],
    gens: [
      G(K21, 'meaning', '위치·가구 낱말', 1, meaning(V21), picture(V21, (w) => w, '그림에 알맞은 영어 낱말은 무엇일까요?', (s) => `영어 낱말 '${s}'에 알맞은 그림은 무엇일까요?`)),
      G(K21, 'where', '위치 묻고 답하기', 1, whereMaker),
      ...STD(K21, {
        replies: [
          [ask('Where is my shoe?'), "It's under the bed.", ["It's Monday.", "It's my shoe.", 'Yes, it is.', "It's three o'clock."]],
          [ask('Where is the cat?'), "It's on the sofa.", ["It's a cat.", "It's white.", 'I like cats.', "No, it isn't."]],
          [ask('Is the ball in the box?'), 'Yes, it is.', ['Yes, I am.', 'Yes, I do.', 'Yes, you are.'], { h: 'Is the ball로 물었으니 공을 it으로 바꿔 대답해!' }],
          [ask('Is my bag on the chair?'), "No, it isn't.", ["No, I'm not.", "No, I don't.", "No, you aren't."], { h: '가방은 물건이니 it으로 바꿔 대답해. 아니라고 할 때는 not이 붙어!' }],
          ['내 모자가 어디 있는지 물을 때 알맞은 말은 무엇일까요?', 'Where is my cap?', ['What is my cap?', 'Is this your cap?', 'Who is my cap?', 'This is my cap.'], { h: '어디에 있는지 물을 때 맨 앞에 오는 낱말을 떠올려 봐!' }],
        ],
        blanks: [
          ["A: ___ is my shoe? / B: It's under the desk.", 'Where', ['What', 'Who', 'When'], 'B가 위치를 알려 주었어. 어디를 뜻하는 낱말을 떠올려 봐!'],
          ["A: Where is my bag? / B: It's ___ the chair.", 'on', ['in', 'under', 'next'], '위를 뜻하는 위치 낱말을 떠올려 봐!', '가방은 의자 위에 있어요.'],
          ["A: Where ___ the cat? / B: It's on the sofa.", 'is', ['are', 'am', 'do'], '고양이 한 마리에 대해 묻고 있어. 짝꿍 말을 떠올려 봐!'],
          ["A: Where is the ball? / B: It's next ___ the box.", 'to', ['at', 'of', 'in'], '옆에라는 뜻은 두 낱말이 함께 다녀. 짝꿍 낱말을 떠올려 봐!'],
          ['A: Where is my cap? / B: ___ in the box.', "It's", ['Its', 'It', 'Is'], '그것은 ~에 있어를 줄인 말이야. 작은 점(어퍼스트로피)이 있는지 잘 봐!'],
          ["A: Where is my pencil? / B: It's under ___ desk.", 'the', ['an', 'is', 'at'], '가구 이름 앞에 붙는 작은 낱말을 떠올려 봐!'],
          ["A: Where is the cat? / B: It's ___ the box.", 'in', ['on', 'under', 'at'], '안을 뜻하는 위치 낱말을 떠올려 봐!', '고양이는 상자 안에 있어요.'],
          ["A: Where is my teddy bear? / B: It's ___ the bed.", 'under', ['on', 'in', 'at'], '아래를 뜻하는 위치 낱말을 떠올려 봐!', '곰 인형은 침대 아래에 있어요.'],
        ],
        spell: [
          ['under', '아래에', ['undr', 'ander', 'unber']], ['chair', '의자', ['chiar', 'cheir', 'chare']],
          ['desk', '책상', ['dask', 'desc', 'deks']], ['table', '탁자', ['tabel', 'teble', 'tabble']],
          ['sofa', '소파', ['sopa', 'soffa', 'sofe']], ['where', '어디에', ['wher', 'whare', 'wehre']],
          ['next', '옆의, 다음의', ['nexd', 'nekst', 'naxt']], ['shoe', '신발', ['sho', 'shue', 'shoee']],
        ],
        order: [
          ['Where is my shoe?', '내 신발은 어디에 있니'], ["It's under the desk.", '그것은 책상 아래에 있어'], ['The cat is on the bed.', '고양이는 침대 위에 있어', ['The bed is on the cat.']],
          ["It's next to the sofa.", '그것은 소파 옆에 있어'], ['My cap is in the box.', '내 모자는 상자 안에 있어', ['My box is in the cap.']], ['Is it on the table?', '그것은 탁자 위에 있니', ['Is the table on it?']],
        ],
      }),
    ],
    qs: [
      { q: "공이 상자 안에 있어요. 'Where is the ball?'에 알맞은 대답은 무엇일까요?", ch: ["It's in the box.", "It's on the box.", "It's under the box.", "It's next to the box."], a: "It's in the box.", h: '안을 뜻하는 위치 낱말을 떠올려 봐!', tag: `${K21}.where` },
      { q: "영어 'under', 우리말 뜻은 무엇일까요?", ch: ['아래에', '위에', '안에', '옆에'], a: '아래에', h: '책상 밑에 숨은 고양이를 떠올려 봐!', tag: `${K21}.meaning` },
      { p: "A: Where is my cap? / B: It's on the chair.", q: '모자는 어디에 있을까요?', ch: ['의자 위', '의자 아래', '의자 옆', '의자 안'], a: '의자 위', h: 'B의 대답에서 위치를 나타내는 낱말을 찾아 뜻을 떠올려 봐!', tag: `${K21}.where` },
    ],
    hunt: [
      ["'아래에'를 뜻하는 팻말을 든 몬스터를 찾아라!", 'under', ['on', 'in', 'next to']],
      ["'옆에'를 뜻하는 팻말을 든 몬스터를 찾아라!", 'next to', ['under', 'on', 'in']],
      ["'chair'에 맞는 그림을 든 몬스터를 찾아라!", '🪑', ['🛏️', '🛋️', '📦', '🚪']],
    ],
    pairs: pairsOf(V21), pairRel: '우리말과 영어',
  });

  /* =====================================================================
     2학기 2단원 · 요일
     ===================================================================== */
  const K22 = '4-eng-2-2';
  const V22 = [...T.days.map((d, i) => ['', d, T.daysKo[i]]), ['', 'today', '오늘'], ['', 'tomorrow', '내일'], ['', 'yesterday', '어제'], ['', 'weekend', '주말']];
  const dayOrderMaker = () => {
    const i = R(0, 6), next = R(0, 1), a = T.days[next ? (i + 1) % 7 : (i + 6) % 7];
    return Q(`'${T.days[i]}' 바로 ${next ? '다음' : '앞'}에 오는 요일은 무엇일까요?`, withOthers(a, T.days.filter((d) => d !== T.days[i])), a, `일요일부터 차례대로 영어 요일을 불러 봐. '${T.days[i]}' 바로 ${next ? '뒤' : '앞'}에 나오는 요일을 찾아보자!`);
  };
  const dayAnswerMaker = () => {
    const i = R(0, 6), f = (d) => `It's ${d}.`, a = f(T.days[i]), tom = f(T.days[(i + 1) % 7]);
    if (R(0, 1)) return Q(`오늘은 ${T.daysKo[i]}이에요. 'What day is it?'에 알맞은 대답은 무엇일까요?`, withOthers(a, T.days.map(f)), a, '우리말 요일 이름을 영어로 바꿔 보자. 요일을 차례대로 불러 봐!');
    return Q(`내일은 ${T.daysKo[(i + 1) % 7]}이에요. 'What day is it today?'에 알맞은 대답은 무엇일까요?`, [a, tom, ...shuffle(T.days.map(f).filter((x) => x !== a && x !== tom)).slice(0, 2)], a, '오늘은 내일보다 하루 앞선 요일이야. 요일 순서를 떠올려 봐!');
  };
  defineUnit(K22, {
    title: '요일',
    sc: [
      ['무슨 요일인지 물을 때는 What day is it? 하고 물어. 무슨 요일이니? 라는 뜻이야.', { t: 'word', text: 'What day is it?', sub: '📅 무슨 요일이니?' }],
      ["대답은 It's 뒤에 요일을 쓰면 돼. It's Friday. 금요일이야!", { t: 'word', text: "It's Friday.", sub: '금요일이야.' }],
      ['일주일 요일을 차례대로 불러 볼까? Sunday, Monday, Tuesday, Wednesday!', { t: 'list', items: ['Sunday 일요일', 'Monday 월요일', 'Tuesday 화요일', 'Wednesday 수요일'] }],
      ['이어서 Thursday, Friday, Saturday! 요일 이름은 언제나 큰 글자로 시작해.', { t: 'list', items: ['Thursday 목요일', 'Friday 금요일', 'Saturday 토요일'] }],
    ],
    gens: [
      G(K22, 'meaning', '요일 낱말 뜻', 1, meaning(V22)),
      G(K22, 'day-order', '요일 순서', 1, dayOrderMaker),
      G(K22, 'day', '무슨 요일인지 말하기', 1, dayAnswerMaker, replies([
        [ask('What day is it today?'), "It's Thursday.", ["It's sunny.", "It's three o'clock.", "I'm fine.", "It's my bag."]],
        [ask('Is it Monday today?'), 'Yes, it is.', ['Yes, I am.', 'Yes, I do.', 'Yes, you are.'], { h: 'Is it으로 물으면 it과 짝꿍인 말로 대답해!' }],
        [ask('Is it Friday?'), "No, it isn't.", ["No, I'm not.", "No, I don't.", "No, you aren't."], { h: 'Is it으로 물으면 it과 짝꿍인 말로 대답해. 아니라고 할 때는 not이 붙어!' }],
        [ask('What do you do on Sundays?'), 'I go swimming.', ["It's Sunday.", "I'm fine.", 'Yes, I do.', "It's sunny."], { h: '일요일마다 무엇을 하는지 묻고 있어. 하는 일을 말하는 대답을 찾아봐!' }],
      ])),
      ...STD(K22, {
        blanks: [
          ["A: What ___ is it? / B: It's Friday.", 'day', ['time', 'color', 'name'], 'B가 요일을 알려 주었어. A는 무엇을 물어본 걸까?'],
          ['A: What day is it? / B: ___ Monday.', "It's", ['Its', 'It', 'Is'], '그것은 ~이다를 줄인 말이야. 작은 점(어퍼스트로피)이 있는지 잘 봐!'],
          ["A: What day is it today? / B: It's Tuesday. / A: Then tomorrow is ___.", 'Wednesday', ['Monday', 'Thursday', 'Sunday'], '화요일 바로 다음 요일을 떠올려 봐!'],
          ['A: I play soccer ___ Sundays. / B: Me, too.', 'on', ['in', 'at', 'to'], '요일 앞에 쓰는 작은 낱말을 떠올려 봐!'],
          ["A: What day is it? / B: It's Friday. Tomorrow is ___!", 'Saturday', ['Thursday', 'Sunday', 'Monday'], '금요일 바로 다음 요일을 떠올려 봐!'],
          ["A: What day is it today? / B: It's ___.", 'Monday', ['Saturday', 'Tuesday', 'Sunday'], '일요일 바로 다음 날이야!', '어제는 일요일이었어요.'],
          ["A: What day ___ it? / B: It's Sunday.", 'is', ['are', 'am', 'do'], 'it과 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ['A: Do you have art class ___ Thursday? / B: Yes, I do.', 'on', ['in', 'at', 'of'], '요일 앞에 쓰는 작은 낱말을 떠올려 봐!'],
        ],
        spell: [
          ['Wednesday', '수요일', ['Wensday', 'Wednsday', 'Wedensday']], ['Tuesday', '화요일', ['Tusday', 'Teusday', 'Tuseday']],
          ['Thursday', '목요일', ['Thurday', 'Thersday', 'Thrusday']], ['Saturday', '토요일', ['Saterday', 'Satuday', 'Saturdy']],
          ['Friday', '금요일', ['Fryday', 'Firday', 'Fridy']], ['Sunday', '일요일', ['Sonday', 'Sundy', 'Sundey']],
          ['Monday', '월요일', ['Munday', 'Mondy', 'Mondey']], ['tomorrow', '내일', ['tomorow', 'tommorow', 'tomarrow']],
        ],
        order: [
          ['What day is it?', '무슨 요일이니'], ['I swim on Sundays.', '나는 일요일마다 수영해'], ["Let's swim on Saturday.", '토요일에 수영하자'],
          ['What day is it today?', '오늘은 무슨 요일이니'], ['I have art on Monday.', '나는 월요일에 미술 수업이 있어'], ['Is it Monday today?', '오늘이 월요일이니', ['Is it today Monday?', 'Is today it Monday?']],
        ],
      }),
    ],
    qs: [
      { q: ask('What day is it?'), ch: ["It's Friday.", "It's sunny.", "It's three o'clock.", "I'm fine."], a: "It's Friday.", h: 'day는 요일이라는 뜻이야. 요일 이름이 들어간 대답을 찾아볼까?', tag: `${K22}.day` },
      { q: "'Monday' 바로 다음에 오는 요일은 무엇일까요?", ch: ['Tuesday', 'Sunday', 'Wednesday', 'Thursday'], a: 'Tuesday', h: '월요일 다음은 우리말로 무슨 요일인지 먼저 떠올려 봐!', tag: `${K22}.day-order` },
      { q: "영어 'Thursday', 우리말 뜻은 무엇일까요?", ch: ['목요일', '화요일', '수요일', '금요일'], a: '목요일', h: '일요일부터 영어 요일을 차례대로 세어 봐. 다섯 번째 요일이야!', tag: `${K22}.meaning` },
    ],
    hunt: [
      ["'금요일'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'Friday', ['Monday', 'Sunday', 'Tuesday']],
      ["'Saturday' 다음 요일 팻말을 든 몬스터를 찾아라!", 'Sunday', ['Monday', 'Friday', 'Thursday']],
      ["철자가 바른 '수요일' 팻말을 든 몬스터를 찾아라!", 'Wednesday', ['Wensday', 'Wednsday', 'Wedensday']],
    ],
    pairs: V22.slice(0, 7).map(([, en, ko]) => [ko, en]), pairRel: '우리말과 영어 요일',
  });

  /* =====================================================================
     2학기 3단원 · 물건 주인 확인 (Is this your ~? / Yes, it is. / No, it isn't.)
     ===================================================================== */
  const K23 = '4-eng-2-3';
  const V23 = [
    ['🧢', 'cap', '모자'], ['🎒', 'bag', '가방'], ['☂️', 'umbrella', '우산'], ['⌚', 'watch', '손목시계'],
    ['👕', 'T-shirt', '티셔츠'], ['🧥', 'jacket', '재킷'], ['👗', 'dress', '원피스'], ['🧦', 'sock', '양말'],
    ['🧣', 'scarf', '목도리'], ['🧤', 'glove', '장갑'], ['📒', 'notebook', '공책'], ['', 'pencil case', '필통'],
  ];
  const MINE = (en, yes) => `친구가 '${en}' 하고 물었어요. 내 것이 ${yes ? '맞을' : '아닐'} 때 알맞은 대답은 무엇일까요?`;
  defineUnit(K23, {
    title: '물건 주인 확인',
    sc: [
      ['물건이 누구 것인지 확인할 때는 Is this your ~? 하고 물어. Is this your cap? 이거 네 모자니?', { t: 'word', text: 'Is this your cap?', sub: '🧢 이거 네 모자니?' }],
      ["내 것이 맞으면 Yes, it is. 아니면 No, it isn't. 하고 대답해.", { t: 'pair', l: 'Yes, it is.', r: "No, it isn't." }],
      ['옷과 소지품 이름도 알아보자. umbrella는 우산, watch는 손목시계, jacket은 재킷이야.', { t: 'list', items: ['☂️ umbrella', '⌚ watch', '🧥 jacket'] }],
      ["물건을 찾아 준 친구에게는 Thank you! 친구는 You're welcome. 천만에! 하고 답해.", { t: 'pair', l: 'Thank you.', r: "You're welcome." }],
    ],
    gens: [
      G(K23, 'meaning', '옷·소지품 낱말 뜻', 1, meaning(V23)),
      G(K23, 'whose', '주인인지 묻기', 1, picture(V23, (w) => `Is this your ${w}?`, '그림 속 물건이 친구 것인지 물어요. 알맞은 말은 무엇일까요?', (s) => `'${s}'에서 묻는 물건은 무엇일까요?`)),
      ...STD(K23, {
        replies: [
          [MINE('Is this your cap?', 1), 'Yes, it is.', ["No, it isn't.", 'Yes, I am.', 'Yes, you are.', 'Yes, I do.'], { h: '맞다고 할 때는 Yes로 시작해. 모자는 물건이니 it과 짝꿍인 말을 찾아봐!' }],
          [MINE('Is this your watch?', 0), "No, it isn't.", ['Yes, it is.', "No, I'm not.", "No, you aren't.", "No, I don't."], { h: '아니라고 할 때는 No로 시작해. 물건을 가리키는 it과 짝꿍인 말을 찾아봐!' }],
          [MINE('Is that your umbrella?', 1), 'Yes, it is.', ["No, it isn't.", 'Yes, I am.', 'Yes, I can.', 'Yes, you are.'], { h: '맞다고 할 때는 Yes로 시작해. 우산은 물건이니 it과 짝꿍인 말을 찾아봐!' }],
          [MINE('Is this your notebook?', 0), "No, it isn't.", ['Yes, it is.', "No, I'm not.", "No, I can't.", "No, you aren't."], { h: '아니라고 할 때는 No로 시작해. 공책은 물건이니 it과 짝꿍인 말을 찾아봐!' }],
          ['친구에게 이 가방이 친구 것인지 물을 때 알맞은 말은 무엇일까요?', 'Is this your bag?', ['This is my bag.', 'Where is my bag?', 'Is this my bag?', 'How much is it?'], { h: '상대방의 것인지 물을 때는 너의를 뜻하는 낱말이 들어가!' }],
          [ask('Thank you.'), "You're welcome.", ['Yes, it is.', "I'm sorry.", 'Nice to meet you.', 'Me, too.'], { h: '고맙다는 말에 천만에 하고 답하는 표현을 떠올려 봐!' }],
        ],
        blanks: [
          ['A: Is this ___ cap? / B: Yes, it is.', 'your', ['you', "you're", 'are'], '너의를 뜻하는 낱말을 떠올려 봐!'],
          ['A: Is this your bag? / B: Yes, it ___.', 'is', ['are', 'am', "isn't"], '맞다고 대답했으니 it과 짝꿍인 말을 그대로 써!'],
          ['A: Is this your watch? / B: No, it ___.', "isn't", ['is', "aren't", 'not'], '아니라고 대답했으니 it과 짝꿍인 말에 not을 붙여 줄인 모양을 찾아봐!'],
          ["A: ___ this your umbrella? / B: No, it isn't.", 'Is', ['Are', 'Am', 'Do'], 'this와 함께 쓰는 짝꿍 말로 시작하는 질문이야!'],
          ["A: Is this your jacket? / B: Yes, it is. Thank you. / A: You're ___.", 'welcome', ['well', 'sorry', 'come'], '고맙다는 말에 천만에 하고 답하는 표현을 떠올려 봐!'],
          ["A: Is this your notebook? / B: No, it isn't. It's ___.", "Mina's", ['Mina', 'Minas', 'Mina is'], '미나의 것이라고 말할 때 이름 뒤에 무엇을 붙이는지 떠올려 봐!'],
          ['A: Is that your sock? / B: Yes, ___ is.', 'it', ['he', 'she', 'you'], '양말은 물건이야. 물건을 가리키는 낱말을 찾아봐!'],
        ],
        spell: [
          ['umbrella', '우산', ['umbrela', 'umbralla', 'unbrella']], ['jacket', '재킷', ['jaket', 'jackit', 'jackat']],
          ['watch', '손목시계', ['wach', 'whatch', 'watsh']], ['scarf', '목도리', ['scarp', 'skarf', 'scraf']],
          ['glove', '장갑', ['glov', 'gluve', 'golve']], ['notebook', '공책', ['notbook', 'notebok', 'nootbook']],
          ['sock', '양말', ['sok', 'sokc', 'soke']], ['dress', '원피스', ['dres', 'drees', 'dreess']],
        ],
        order: [
          ['Is this your cap?', '이것은 네 모자니', ['Is your cap this?']], ['This is my umbrella.', '이것은 내 우산이야'], ['Is that your watch?', '저것은 네 손목시계니', ['Is your watch that?']],
          ["It's not my bag.", '그것은 내 가방이 아니야'], ['Is this your new jacket?', '이것은 네 새 재킷이니', ['Is your new jacket this?']], ['This is not my scarf.', '이것은 내 목도리가 아니야'],
        ],
      }),
    ],
    qs: [
      { q: '친구에게 이 모자가 친구 것인지 물을 때 알맞은 말은 무엇일까요?', ch: ['Is this your cap?', 'This is my cap.', 'Where is my cap?', 'Is this my cap?'], a: 'Is this your cap?', h: '상대방의 것인지 묻는 말에는 너의를 뜻하는 낱말이 들어가!', tag: `${K23}.reply` },
      { q: MINE('Is this your bag?', 0), ch: ["No, it isn't.", 'Yes, it is.', "No, I'm not.", 'Yes, I am.'], a: "No, it isn't.", h: '아니라고 할 때는 No로 시작해. 가방은 물건이니 it과 짝꿍인 말을 찾아봐!', tag: `${K23}.reply` },
      { q: '그림 속 물건의 영어 이름은 무엇일까요?', v: big('☂️'), ch: ['umbrella', 'watch', 'jacket', 'scarf'], a: 'umbrella', h: '비 오는 날 쓰는 물건이야. 영상에서 배운 이름을 떠올려 봐!', tag: `${K23}.meaning` },
    ],
    hunt: [
      ["'우산'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'umbrella', ['watch', 'jacket', 'scarf']],
      ["'Is this your watch?'의 watch 그림을 든 몬스터를 찾아라!", '⌚', ['🧢', '☂️', '🧦', '🧣']],
      ["'No, it ___.' 빈칸 팻말을 든 몬스터를 찾아라!", "isn't", ['is', "aren't", 'not']],
    ],
    pairs: pairsOf(V23), pairRel: '우리말과 영어',
  });

  /* =====================================================================
     2학기 4단원 · 가격 묻기 (How much is it? · hundred · thousand)
     ===================================================================== */
  const K24 = '4-eng-2-4';
  const V24 = [
    ['✏️', 'pencil', '연필'], ['', 'eraser', '지우개'], ['📏', 'ruler', '자'], ['📒', 'notebook', '공책'],
    ['🍞', 'bread', '빵'], ['🥛', 'milk', '우유'], ['🧸', 'teddy bear', '곰 인형'], ['⚽', 'ball', '공'],
    ['', 'hundred', '백(100)'], ['', 'thousand', '천(1,000)'], ['', 'money', '돈'], ['', 'price', '가격'],
  ];
  // [우리말, 영어, 그림, 비싼 물건이면 1]
  const SHOP = [
    ['연필', 'pencil', '✏️', 0], ['지우개', 'eraser', '', 0], ['자', 'ruler', '📏', 0], ['사과', 'apple', '🍎', 0], ['바나나', 'banana', '🍌', 0], ['우유', 'milk', '🥛', 0],
    ['공책', 'notebook', '📒', 1], ['빵', 'bread', '🍞', 1], ['모자', 'cap', '🧢', 1], ['공', 'ball', '⚽', 1], ['곰 인형', 'teddy bear', '🧸', 1], ['아이스크림', 'ice cream', '🍦', 1],
  ];
  const numWord = (n) => [n >= 1000 ? `${NUM[Math.floor(n / 1000)]} thousand` : '', n % 1000 ? `${NUM[(n % 1000) / 100]} hundred` : ''].filter(Boolean).join(' ');
  const nearPrices = (n) => {
    const a = Math.floor(n / 1000), b = (n % 1000) / 100;
    return uniq([n * 10, n / 10, n + 100, n - 100, n + 1000, n - 1000, a && b ? b * 1000 + a * 100 : 0])
      .map(Number).filter((x) => x >= 100 && x % 100 === 0 && x !== n && x < 100000);
  };
  const priceChoices = (n, f) => [f(n), ...shuffle(nearPrices(n)).slice(0, 3).map(f)];
  const numReadMaker = () => {
    if (R(0, 1)) {
      const n = pick([R(1, 9) * 100, R(1, 9) * 1000, R(1, 9) * 1000 + R(1, 9) * 100]), f = (x) => `${won(x)}원`;
      return Q(`영어 '${numWord(n)} won', 얼마일까요?`, priceChoices(n, f), f(n), 'thousand는 천, hundred는 백이야. 천이 몇 개, 백이 몇 개인지 차례대로 세어 봐!');
    }
    const a = R(1, 9), big1 = R(0, 1), unit = big1 ? 'thousand' : 'hundred', other = big1 ? 'hundred' : 'thousand', n = a * (big1 ? 1000 : 100);
    const b = pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== a)), w = (k, u) => `${NUM[k]} ${u} won`;
    return Q(`${won(n)}원, 영어로 바르게 읽은 것은 무엇일까요?`, [w(a, unit), w(a, other), w(b, unit), w(b, other)], w(a, unit), '0이 두 개면 백, 세 개면 천이야. 0의 개수를 먼저 세어 봐!');
  };
  const priceMaker = () => {
    const [ko, en, e, pricey] = pick(SHOP);
    const n = pricey ? R(1, 9) * 1000 + pick([0, R(1, 9) * 100]) : pick([R(1, 9) * 100, 1000 + R(1, 9) * 100]);
    if (R(0, 1)) {
      const f = (x) => `It's ${won(x)} won.`;
      return Q(`${ko} 가격표에 ${won(n)}원이라고 쓰여 있어요. 'How much is it?'에 알맞은 대답은 무엇일까요?`, priceChoices(n, f), f(n), '가격표의 숫자를 그대로 읽어 봐. 0의 개수가 맞는지 꼭 확인하자!', e ? { v: big(e) } : {});
    }
    const f = (x) => `${won(x)}원`;
    return Q(`${ko}${kj(ko, '은', '는')} 얼마일까요?`, priceChoices(n, f), f(n), 'thousand는 천, hundred는 백이야. B가 말한 수를 앞에서부터 차례대로 숫자로 바꿔 봐!', { p: `A: How much is this ${en}? / B: It's ${numWord(n)} won.` });
  };
  defineUnit(K24, {
    title: '가격 묻기',
    sc: [
      ['물건값을 물을 때는 How much is it? 얼마예요? 하고 물어.', { t: 'word', text: 'How much is it?', sub: '🏷️ 얼마예요?' }],
      ["대답은 It's 500 won. 500원이에요! 우리 돈 원은 영어로도 won이라고 해.", { t: 'word', text: "It's 500 won.", sub: '500원이에요.' }],
      ['100은 one hundred, 500은 five hundred! hundred는 백이야.', { t: 'list', items: ['100 one hundred', '500 five hundred', '900 nine hundred'] }],
      ['1,000은 one thousand, 3,000은 three thousand! thousand는 천이야.', { t: 'list', items: ['1,000 one thousand', '3,000 three thousand', '5,000 five thousand'] }],
    ],
    gens: [
      G(K24, 'meaning', '물건 낱말', 1, meaning(V24), picture(V24, (w) => w, '그림에 알맞은 영어 낱말은 무엇일까요?', (s) => `영어 낱말 '${s}'에 알맞은 그림은 무엇일까요?`)),
      G(K24, 'number', '큰 수 읽기', 2, numReadMaker),
      G(K24, 'price', '가격 묻고 답하기', 1, priceMaker, replies([
        [ask('How much is it?'), "It's 700 won.", ["It's seven o'clock.", "It's Monday.", "I'm seven.", 'Yes, it is.']],
        [ask('How much is this ball?'), "It's 3,000 won.", ["It's a ball.", "It's round.", "It's my ball.", "It's three o'clock."]],
        ["가게 주인이 'It's 1,000 won.' 하고 말했어요. 돈을 내면서 할 말로 알맞은 것은 무엇일까요?", 'Here you are.', ["You're welcome.", 'Nice to meet you.', 'Good night.', 'How much is it?'], { h: '물건이나 돈을 건넬 때 여기 있어요 하고 말하는 표현을 떠올려 봐!' }],
        ['가게에서 모자의 가격을 물을 때 알맞은 말은 무엇일까요?', 'How much is this cap?', ['How old is this cap?', 'Where is this cap?', 'Is this your cap?', 'What color is it?'], { h: '값을 물을 때 How 뒤에 오는 낱말을 떠올려 봐!' }],
      ])),
      ...STD(K24, {
        blanks: [
          ["A: How ___ is it? / B: It's 700 won.", 'much', ['many', 'old', 'long'], '값을 물을 때 How 뒤에 쓰는 낱말을 떠올려 봐!'],
          ["A: How much ___ it? / B: It's 300 won.", 'is', ['are', 'am', 'do'], 'it과 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ['A: How much is this pencil? / B: ___ 200 won.', "It's", ['Its', 'It', 'Is'], '그것은 ~이다를 줄인 말이야. 작은 점(어퍼스트로피)이 있는지 잘 봐!'],
          ["A: How much is it? / B: It's five ___ won.", 'thousand', ['hundred', 'thousands', 'hundreds'], '5,000은 0이 세 개야. 천을 뜻하는 낱말을 떠올려 봐!', '가격은 5,000원이에요.'],
          ["A: How much is it? / B: It's eight ___ won.", 'hundred', ['thousand', 'hundreds', 'thousands'], '800은 0이 두 개야. 백을 뜻하는 낱말을 떠올려 봐!', '가격은 800원이에요.'],
          ["A: How much is it? / B: It's 1,000 won. / A: Here you ___.", 'are', ['is', 'am', 'be'], '돈을 건네며 여기 있어요 하고 말하는 표현을 떠올려 봐!'],
          ["A: ___ much is this cap? / B: It's 9,000 won.", 'How', ['What', 'Who', 'Where'], '얼마나를 뜻하도록 much 앞에 오는 낱말을 떠올려 봐!'],
          ["A: How much is this ___? / B: It's 500 won.", 'pencil', ['ruler', 'notebook', 'eraser'], '그림 속 물건의 영어 이름을 떠올려 봐!', '그림을 보고', '✏️'],
        ],
        spell: [
          ['hundred', '백(100)', ['hundered', 'hundrid', 'handred']], ['thousand', '천(1,000)', ['thousend', 'tousand', 'thausand']],
          ['eraser', '지우개', ['erasor', 'erazer', 'eraer']], ['ruler', '자', ['ruller', 'rular', 'roler']],
          ['much', '많이, 얼마나', ['mach', 'mutch', 'muhc']], ['money', '돈', ['mony', 'manay', 'monye']],
          ['pencil', '연필', ['pensil', 'pencel', 'pencle']], ['price', '가격', ['pric', 'prais', 'pryce']],
        ],
        order: [
          ['How much is it?', '그것은 얼마니'], ["It's five hundred won.", '그것은 500원이야'], ['How much is this cap?', '이 모자는 얼마니'],
          ['The pencil is 300 won.', '그 연필은 300원이야'], ["It's two thousand won.", '그것은 2,000원이야'], ['How much is the milk?', '그 우유는 얼마니'],
        ],
      }),
    ],
    qs: [
      { q: "'How much is it?'의 뜻은 무엇일까요?", ch: ['얼마예요?', '몇 시예요?', '몇 살이에요?', '어디 있어요?'], a: '얼마예요?', h: '가게에서 물건을 살 때 자주 하는 말이야. much가 들어 있다는 걸 기억해!', tag: `${K24}.price` },
      { q: "영어 'three thousand won', 얼마일까요?", ch: ['3,000원', '300원', '30,000원', '3,300원'], a: '3,000원', h: 'thousand는 천이야. 천이 몇 개인지 세어 봐!', tag: `${K24}.number` },
      { q: "연필 한 자루는 500원이에요. 'How much is it?'에 알맞은 대답은 무엇일까요?", ch: ["It's 500 won.", "It's 50 won.", "It's 5,000 won.", "It's five o'clock."], a: "It's 500 won.", h: '가격을 묻는 말이야. 숫자와 0의 개수를 꼼꼼히 확인해 봐!', tag: `${K24}.price` },
    ],
    hunt: [
      ["'백(100)'을 뜻하는 영어 팻말을 찾아라!", 'hundred', ['thousand', 'ten', 'twenty']],
      ["'one thousand'를 숫자로 쓴 팻말을 찾아라!", '1,000', ['100', '10,000', '10']],
      ["'eraser'에 맞는 우리말 팻말을 든 몬스터를 찾아라!", '지우개', ['연필', '공책', '필통']],
    ],
    pairs: [100, 300, 500, 1000, 2000, 5000].map((n) => [won(n), numWord(n)]), pairRel: '숫자와 영어',
  });

  /* =====================================================================
     2학기 5단원 · 사람에 대해 묻기 (Who is she? · 직업)
     ===================================================================== */
  const K25 = '4-eng-2-5';
  const V25 = [
    ['🧑‍🏫', 'teacher', '선생님'], ['🧑‍⚕️', 'doctor', '의사'], ['🧑‍🍳', 'cook', '요리사'], ['👮', 'police officer', '경찰관'],
    ['🧑‍🚒', 'firefighter', '소방관'], ['🧑‍🌾', 'farmer', '농부'], ['🧑‍🎤', 'singer', '가수'], ['🧑‍✈️', 'pilot', '조종사'],
    ['🧑‍🔬', 'scientist', '과학자'], ['', 'nurse', '간호사'], ['', 'writer', '작가'], ['', 'dancer', '무용가'],
  ];
  const JOBS25 = [
    ['아픈 사람을 진찰하고 치료해요.', 'doctor'], ['병원에서 환자를 돌보고 의사를 도와요.', 'nurse'], ['학교에서 학생들을 가르쳐요.', 'teacher'],
    ['식당에서 맛있는 음식을 만들어요.', 'cook'], ['불을 끄고 위험에 빠진 사람을 구해요.', 'firefighter'], ['마을을 지키고 길을 잃은 사람을 도와요.', 'police officer'],
    ['논밭에서 곡식과 채소를 길러요.', 'farmer'], ['무대에서 노래를 불러요.', 'singer'], ['비행기를 조종해요.', 'pilot'],
    ['실험을 하며 새로운 것을 연구해요.', 'scientist'], ['재미있는 이야기책을 써요.', 'writer'], ['무대에서 멋지게 춤을 춰요.', 'dancer'],
  ];
  const jobMaker = () => {
    const [desc, job] = pick(JOBS25);
    return Q(`${desc} 이 사람의 직업은 영어로 무엇일까요?`, withOthers(job, JOBS25.map((x) => x[1])), job, '설명을 읽고 우리말 직업 이름을 먼저 떠올려 봐. 그다음 영어 낱말을 찾아보자!');
  };
  defineUnit(K25, {
    title: '사람에 대해 묻기',
    sc: [
      ['누구인지 물을 때는 여자면 Who is she? 남자면 Who is he? 하고 물어.', { t: 'pair', l: 'Who is she?', r: 'Who is he?' }],
      ["대답은 여자면 She's, 남자면 He's로 시작해. She's my sister. 그 아이는 내 동생이야!", { t: 'word', text: "She's my sister.", sub: '👧 그 아이는 내 동생이야.' }],
      ['직업 이름도 알아볼까? teacher는 선생님, doctor는 의사, cook은 요리사야.', { t: 'list', items: ['🧑‍🏫 teacher', '🧑‍⚕️ doctor', '🧑‍🍳 cook'] }],
      ["직업을 말할 때는 앞에 a를 붙여. He's a pilot. 그는 조종사야!", { t: 'word', text: "He's a pilot.", sub: '🧑‍✈️ 그는 조종사야.' }],
    ],
    gens: [
      G(K25, 'meaning', '직업 낱말', 1, meaning(V25), picture(V25, (w) => w, '그림 속 사람의 직업은 영어로 무엇일까요?', (s) => `'${s}'에 알맞은 그림은 무엇일까요?`)),
      G(K25, 'job', '직업 알아맞히기', 1, jobMaker),
      ...STD(K25, {
        replies: [
          [ask('Who is she?'), "She's my sister.", ["He's my brother.", "It's my bag.", "I'm fine.", 'Yes, she is.'], { h: '누구인지 묻는 말이야. 여자 한 사람이 누구인지 알려 주는 대답을 찾아봐!' }],
          [ask('Who is he?'), "He's my uncle.", ["She's my aunt.", "It's under the desk.", 'Yes, it is.', 'Yes, he is.'], { h: '누구인지 묻는 말이야. 남자 한 사람이 누구인지 알려 주는 대답을 찾아봐!' }],
          [ask('Who is that girl?'), "She's my cousin.", ["He's my cousin.", "It's my cap.", "No, it isn't.", 'Yes, she is.'], { h: '여자아이가 누구인지 묻고 있어. 여자를 가리키는 말로 시작하는 대답을 찾아봐!' }],
          [ask('Is she a teacher?'), 'Yes, she is.', ['Yes, he is.', 'Yes, it is.', 'Yes, I am.'], { h: 'Is she로 물었으니 she를 그대로 써서 대답해!' }],
          [ask('Is he a doctor?'), "No, he isn't.", ["No, she isn't.", "No, it isn't.", "No, I'm not."], { h: 'Is he로 물었으니 he를 그대로 써서 대답해. 아니라고 할 때는 not이 붙어!' }],
          ['저 여자분이 누구인지 물을 때 알맞은 말은 무엇일까요?', 'Who is she?', ['Who is he?', 'What is it?', 'Where is she?', 'How is she?'], { h: '누구를 뜻하는 낱말과 여자를 가리키는 낱말이 함께 들어간 질문을 찾아봐!' }],
        ],
        blanks: [
          ["A: ___ is she? / B: She's my aunt.", 'Who', ['What', 'Where', 'How'], 'B가 그 사람이 누구인지 알려 주었어. 누구를 뜻하는 낱말을 떠올려 봐!'],
          ['A: Who is he? / B: ___ my grandpa.', "He's", ["She's", "It's", "I'm"], '할아버지는 남자야. 남자를 가리키는 말을 줄인 모양을 찾아봐!'],
          ["A: Who is she? / B: She's my ___. She's my mom's sister.", 'aunt', ['uncle', 'cousin', 'grandma'], '엄마의 자매는 나에게 누구일까? 우리말로 먼저 떠올려 봐!'],
          ["A: Who ___ he? / B: He's my brother.", 'is', ['are', 'am', 'do'], 'he와 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ['A: Is he a pilot? / B: Yes, he ___.', 'is', ['are', 'am', 'does'], 'he와 함께 쓰는 짝꿍 말을 떠올려 봐!'],
          ["A: Who is that man? / B: He's a ___. He makes food.", 'cook', ['doctor', 'farmer', 'singer'], '음식을 만드는 일을 하는 사람을 떠올려 봐!'],
          ["A: Is your dad a doctor? / B: No, he isn't. He's a ___.", 'firefighter', ['teacher', 'pilot', 'farmer'], '그림 속 사람이 입은 옷과 모자를 잘 봐!', '그림을 보고', '🧑‍🚒'],
          ["A: Who is she? / B: She's my sister. She's ___ nurse.", 'a', ['an', 'is', 'are'], '직업 이름 앞에 붙는 작은 낱말이야. nurse는 자음으로 시작해!'],
        ],
        spell: [
          ['teacher', '선생님', ['teecher', 'techer', 'teachar']], ['doctor', '의사', ['docter', 'doktor', 'dactor']],
          ['nurse', '간호사', ['nerse', 'nurs', 'nuers']], ['farmer', '농부', ['farmar', 'fermer', 'famer']],
          ['pilot', '조종사', ['pilet', 'pirot', 'pailot']], ['singer', '가수', ['sinjer', 'singger', 'singar']],
          ['cousin', '사촌', ['cousen', 'cusin', 'couzin']], ['scientist', '과학자', ['sientist', 'scientst', 'scientiste']],
        ],
        order: [
          ['Who is that girl?', '저 여자아이는 누구니'], ['She is my aunt.', '그분은 우리 이모야'], ['He is a police officer.', '그는 경찰관이야'],
          ['Is he your uncle?', '그분은 너희 삼촌이니', ['Is your uncle he?']], ['My mom is a doctor.', '우리 엄마는 의사야', ['My doctor is a mom.']], ['Who is that tall man?', '저 키 큰 남자는 누구니'],
        ],
      }),
    ],
    qs: [
      { q: ask('Who is she?'), ch: ["She's my sister.", "He's my brother.", "It's my cap.", 'Yes, she is.'], a: "She's my sister.", h: '누구인지 묻는 말에는 Yes나 No로 대답하지 않아. 여자를 가리키는 말로 시작하는 대답을 찾아봐!', tag: `${K25}.reply` },
      { q: '아픈 사람을 진찰하고 치료해요. 이 사람의 직업은 영어로 무엇일까요?', ch: ['doctor', 'farmer', 'pilot', 'singer'], a: 'doctor', h: '병원에서 만나는 사람을 떠올려 봐!', tag: `${K25}.job` },
      { q: '그림 속 사람의 직업은 영어로 무엇일까요?', v: big('🧑‍🚒'), ch: ['firefighter', 'police officer', 'farmer', 'cook'], a: 'firefighter', h: '불이 났을 때 달려오는 사람이야!', tag: `${K25}.meaning` },
    ],
    hunt: [
      ["'선생님'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'teacher', ['doctor', 'farmer', 'singer']],
      ["'pilot'에 맞는 그림을 든 몬스터를 찾아라!", '🧑‍✈️', ['🧑‍🍳', '👮', '🧑‍🌾', '🧑‍🎤']],
      ['여자 한 사람을 소개할 때 쓰는 말 팻말을 찾아라!', "She's", ["He's", "It's", "I'm"]],
    ],
    pairs: pairsOf(V25), pairRel: '우리말과 영어',
  });

  /* =====================================================================
     2학기 6단원 · 일상 활동 (I ride my bike. · I play the piano.)
     ===================================================================== */
  const K26 = '4-eng-2-6';
  const V26 = [
    ['🚲', 'ride my bike', '자전거를 타다'], ['🎹', 'play the piano', '피아노를 치다'], ['🎻', 'play the violin', '바이올린을 켜다'], ['🎸', 'play the guitar', '기타를 치다'],
    ['📚', 'read books', '책을 읽다'], ['🎨', 'draw pictures', '그림을 그리다'], ['🐕', 'walk my dog', '개를 산책시키다'], ['📺', 'watch TV', '텔레비전을 보다'],
    ['🧹', 'clean my room', '내 방을 청소하다'], ['🎮', 'play games', '게임을 하다'], ['', 'do my homework', '숙제를 하다'], ['', 'go swimming', '수영하러 가다'],
  ];
  defineUnit(K26, {
    title: '일상 활동',
    sc: [
      ['내가 자주 하는 일을 말할 때는 I 뒤에 동작을 써. I ride my bike. 나는 자전거를 타.', { t: 'word', text: 'I ride my bike.', sub: '🚲 나는 자전거를 타.' }],
      ['악기를 연주할 때는 play the 뒤에 악기 이름을 써. I play the piano!', { t: 'list', items: ['🎹 play the piano', '🎸 play the guitar', '🎻 play the violin'] }],
      ['운동할 때는 the 없이 play soccer, play baseball이라고 말해.', { t: 'pair', l: 'play the piano', r: 'play soccer' }],
      ['What do you do after school? 하고 물으면 I read books. 처럼 대답해 봐.', { t: 'word', text: 'What do you do after school?', sub: '📚 I read books.' }],
    ],
    gens: [
      G(K26, 'meaning', '일상 활동 표현 뜻', 1, meaning(V26)),
      G(K26, 'daily', '나의 일상 말하기', 1, picture(V26, (w) => `I ${w}.`, '그림을 보고 나의 일상을 바르게 말한 것은 무엇일까요?', (s) => `'${s}'에 알맞은 그림은 무엇일까요?`)),
      ...STD(K26, {
        replies: [
          [ask('What do you do after school?'), 'I play the piano.', ["It's after school.", "I'm fine.", 'Yes, I do.', "It's a piano."]],
          [ask('What do you do on weekends?'), 'I ride my bike.', ["It's Saturday.", "No, I don't.", "It's my bike.", "I'm ten."]],
          [ask('Do you play the violin?'), 'Yes, I do.', ['Yes, I am.', 'Yes, it is.', 'Yes, you are.'], { h: 'Do you로 물으면 I와 함께 무엇으로 대답하는지 떠올려 봐!' }],
          [ask('Do you walk your dog?'), "No, I don't.", ["No, I'm not.", "No, it isn't.", "No, you aren't."], { h: 'Do you로 물으면 아니라고 할 때 I 뒤에 무엇이 오는지 떠올려 봐!' }],
          [ask('What do you do in the evening?'), 'I read books.', ["It's seven o'clock.", "It's evening.", 'Yes, I do.', "I'm tired."]],
        ],
        blanks: [
          ['A: What do you do after school? / B: I ___ my bike.', 'ride', ['play', 'read', 'walk'], '자전거를 탄다고 말할 때 쓰는 동작 낱말을 떠올려 봐!'],
          ['A: What do you do on Sundays? / B: I play ___ piano.', 'the', ['an', 'in', 'at'], '악기 이름 앞에 붙는 작은 낱말을 떠올려 봐!'],
          ['A: What do you do after school? / B: I ___ soccer.', 'play', ['ride', 'read', 'go'], '운동 경기를 한다고 할 때 쓰는 동작 낱말을 떠올려 봐!'],
          ['A: What do you do in the morning? / B: I ___ my dog.', 'walk', ['ride', 'play', 'read'], '개를 데리고 산책한다고 할 때 쓰는 낱말을 떠올려 봐!'],
          ['A: What do you do in the library? / B: I ___ books.', 'read', ['ride', 'play', 'watch'], '도서관에서 책으로 하는 일을 떠올려 봐!'],
          ['A: Do you play the guitar? / B: Yes, I ___.', 'do', ['am', 'is', 'are'], '질문을 시작한 낱말을 다시 써서 대답해!'],
          ["A: Do you ride a bike? / B: No, I ___.", "don't", ["isn't", 'not', "doesn't"], '아니라고 할 때 I 뒤에 오는 줄인 말을 떠올려 봐!'],
          ['A: What do you do after dinner? / B: I ___ TV.', 'watch', ['read', 'ride', 'walk'], '텔레비전을 본다고 할 때 쓰는 낱말을 떠올려 봐!'],
        ],
        spell: [
          ['bike', '자전거', ['bicke', 'baik', 'bikk']], ['piano', '피아노', ['pieno', 'pianno', 'paino']],
          ['violin', '바이올린', ['violen', 'vilin', 'biolin']], ['guitar', '기타', ['gitar', 'guiter', 'quitar']],
          ['ride', '타다', ['ryde', 'raide', 'ridde']], ['walk', '걷다, 산책시키다', ['wolk', 'wark', 'wauk']],
          ['read', '읽다', ['raed', 'redd', 'reead']], ['draw', '그리다', ['darw', 'drau', 'drawe']],
        ],
        order: [
          ['I ride my bike.', '나는 자전거를 타'], ['I play the piano.', '나는 피아노를 쳐'], ['I walk my dog.', '나는 우리 개를 산책시켜'],
          ['I watch TV at night.', '나는 밤에 텔레비전을 봐'], ['Do you play the violin?', '너는 바이올린을 켜니'], ['I play soccer with Tom.', '나는 Tom과 축구를 해'],
        ],
      }),
    ],
    qs: [
      { q: "'I play the piano.'에 알맞은 그림은 무엇일까요?", ch: ['🎹', '🎸', '🎻', '🚲'], a: '🎹', h: 'piano가 어떤 악기인지 떠올려 봐. 건반이 있는 악기야!', tag: `${K26}.daily` },
      { q: '빈칸에 알맞은 말은 무엇일까요? I ___ my bike every day.', ch: ['ride', 'play', 'read', 'watch'], a: 'ride', h: '자전거를 탄다고 할 때 쓰는 동작 낱말을 떠올려 봐!', tag: `${K26}.blank` },
      { q: "'Do you walk your dog?' 아니라고 할 때 알맞은 대답은 무엇일까요?", ch: ["No, I don't.", "No, I'm not.", "No, it isn't.", 'Yes, I do.'], a: "No, I don't.", h: 'Do you로 물으면 아니라고 할 때 No로 시작하고 not이 들어간 줄인 말을 써!', tag: `${K26}.reply` },
    ],
    hunt: [
      ["'피아노를 치다'의 피아노 그림을 든 몬스터를 찾아라!", '🎹', ['🎸', '🎻', '🥁', '🎺']],
      ["'I ___ my bike.' 빈칸 팻말을 든 몬스터를 찾아라!", 'ride', ['play', 'read', 'walk']],
      ["'책을 읽다'를 영어로 쓴 팻말을 찾아라!", 'read books', ['ride bikes', 'play games', 'watch TV']],
    ],
    pairs: V26.slice(0, 8).map(([e, en]) => [e, en]), pairRel: '그림과 영어 표현',
  });
})();

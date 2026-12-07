/* 별빛 학습지 — 6학년 영어 진도 단원 (1학기 6단원 · 2학기 6단원) */
'use strict';
/* 3~6학년 영어 교과서는 출판사마다 단원이 달라서, 2022 개정 교과서(미래엔·동아)에 공통으로 나오는
   주제로 단원을 짰습니다. 자기소개·서수, You should ~, 날짜, Do you know about ~?, How much ~?,
   Why ~? Because ~, 길 안내, 비교급, 의견, How often ~?, How about -ing?, be going to 를 다룹니다.
   문장·대화·지문·힌트는 모두 자체 집필. 전역 이름을 만들지 않도록 파일 전체를 즉시 실행 함수 안에 둡니다.
   단원 수가 많아 한 파일에 둠 (12단원이 공통 도우미를 함께 씁니다). */
(() => {
  /* ---------- 공통 도우미 ---------- */
  const pickN = (arr, n) => shuffle(arr).slice(0, n);
  const REPLY_Q = 'A의 말에 이어질 B의 대답으로 알맞은 것은 무엇일까요?';
  const BLANK_Q = '대화의 빈칸에 들어갈 알맞은 말은 무엇일까요?';
  const H = {
    meanEK: '낱말을 소리 내어 읽어 보고, 영상에서 배운 장면을 떠올려 봐!',
    meanKE: '보기 낱말을 하나씩 소리 내어 읽으며 우리말 뜻과 맞는지 견주어 봐!',
    spell: '낱말을 천천히 소리 내어 읽으며 글자를 하나씩 짚어 봐. 빠지거나 바뀐 글자가 없는지 살펴보자!',
    order: '영어 문장은 보통 누가, 어떻게 하는지, 무엇을 순서로 써. 우리말 뜻을 떠올리며 낱말 순서를 하나씩 확인해 봐!',
    orderQ: '묻는 문장은 묻는 낱말이 맨 앞에 와. 그다음 낱말 순서를 우리말 뜻과 견주어 차근차근 살펴봐!',
  };

  // 틀린 철자 만들기: 첫 글자는 그대로 두고 이웃 글자 자리 바꾸기 · 한 글자 빼기 · 자음 겹치기 · 모음 바꾸기
  // 이렇게 만들다 보면 우연히 진짜 낱말(뜻이 다른 낱말·어린이에게 맞지 않는 말)이 나오므로 보기에서 뺌
  const VOW = 'aeiou';
  const REAL_WORDS = new Set(('shit sucks sicks sacks sock socs short skit hubby hippy pans pant pats pints punts place glove tried tied tire bred bared '
    + 'bore bring baring boing prod sacred scored scare scarred thank thin thunk tink plan plat tent eight forth fist Jane Juno moth lean fiver baker').split(' '));
  function misspell(w) {
    const out = new Set();
    for (let i = 1; i < w.length; i++) {
      const c = w[i], nx = w[i + 1];
      if (nx && nx !== c) out.add(w.slice(0, i) + nx + c + w.slice(i + 2));
      if (w.length > 4) out.add(w.slice(0, i) + w.slice(i + 1));
      if (!VOW.includes(c) && w[i - 1] !== c && nx !== c) out.add(w.slice(0, i) + c + w.slice(i));
      if (VOW.includes(c)) [...VOW].filter((v) => v !== c).forEach((v) => out.add(w.slice(0, i) + v + w.slice(i + 1)));
    }
    out.delete(w);
    return [...out].filter((x) => !REAL_WORDS.has(x));
  }

  // 낱말 뜻: vocab = [[영어, 우리말], ...]
  const meaningQ = (vocab) => {
    const [en, ko] = pick(vocab);
    return R(0, 1)
      ? Q(`영어 '${en}', 우리말 뜻은 무엇일까요?`, withOthers(ko, vocab.map((x) => x[1])), ko, H.meanEK)
      : Q(`'${ko}'${kj(ko, '을', '를')} 뜻하는 영어 표현은 무엇일까요?`, withOthers(en, vocab.map((x) => x[0])), en, H.meanKE);
  };
  // 바른 철자: spell = 영어 낱말 목록 (뜻은 vocab 에서 찾음)
  const spellQ = (vocab, spell) => {
    const en = pick(spell), ko = vocab.find((x) => x[0] === en)[1];
    return Q(`'${ko}'${kj(ko, '을', '를')} 뜻하는 영어 낱말의 바른 철자는 무엇일까요?`, [en, ...pickN(misspell(en), 3)], en, H.spell);
  };
  // 알맞은 대답: [A의 말, 정답, 오답들(3개 이상), 힌트?]
  const replyQ = ([a, ans, w, h], hint) => Q(REPLY_Q, [ans, ...pickN(w, 3)], ans, h || hint, { p: `A: ${a}` });
  // 대화 빈칸: [대화, 정답, 오답들, 힌트]
  const blankQ = ([p, ans, w, h]) => Q(BLANK_Q, [ans, ...pickN(w, 3)], ans, h, { p });
  // 문장 순서: [영어 문장(4낱말 이상), 우리말 뜻, 뜻은 달라도 말이 되는 순서(오답에서 뺌)?]
  // 첫 낱말은 그대로 두고 나머지 낱말 순서만 바꿔 오답을 만듦
  const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
  const KEEP_CAP = /^(I|I'm|Tom|Amy|Ben|Mina|Jiho|Hangeul|City|Hall|Chuseok|Jeju)$/;
  const lowFirst = (t) => (KEEP_CAP.test(t) ? t : t[0].toLowerCase() + t.slice(1));
  const orderQ = ([s, ko, bad = []]) => {
    const end = s.slice(-1), [first, ...rest] = s.slice(0, -1).split(' ');
    const wrongs = perms(rest).map((p) => `${first} ${p.join(' ')}${end}`).filter((x) => x !== s && !bad.includes(x));
    let cards = shuffle([first, ...rest].map((t, i) => (i ? t : lowFirst(t))));
    for (let k = 0; k < 5 && cards[0] === lowFirst(first); k++) cards = shuffle(cards);
    return Q(`'${ko}'라는 뜻이 되도록 낱말을 바르게 배열한 문장은 무엇일까요? (${cards.join(', ')})`, withOthers(s, wrongs), s, end === '?' ? H.orderQ : H.order);
  };
  // 짧은 독해: reads = [[지문, [[문제, 정답, 오답들, 힌트], ...]], ...]
  const readQ = (reads) => {
    const [p, qs] = pick(reads), [q, a, w, h] = pick(qs);
    return Q(q, [a, ...pickN(w, 3)], a, h, { p });
  };
  // 생성기 하나에 손으로 쓴 문항과 숫자를 바꿔 가며 만드는 문항(x)을 반반 섞음
  const half = (x, base) => () => (x && R(0, 1) ? x() : base());

  /* 단원 등록: 낱말 뜻 · 철자 · 알맞은 대답 · 대화 빈칸 · 문장 순서 · 짧은 독해 (6개 생성기) */
  function unit(key, d) {
    const gens = [
      { tag: `${key}.meaning`, label: d.vocabLabel, diff: 1, make: () => meaningQ(d.vocab) },
      { tag: `${key}.spelling`, label: d.spellLabel || '바른 철자', diff: 2, make: d.spell ? half(d.spellX, () => spellQ(d.vocab, d.spell)) : d.spellX },
      { tag: `${key}.reply`, label: '알맞은 대답', diff: 1, make: half(d.replyX, () => replyQ(pick(d.replies), d.replyHint)) },
      { tag: `${key}.blank`, label: '대화 빈칸', diff: 2, make: half(d.blankX, () => blankQ(pick(d.blanks))) },
      { tag: `${key}.order`, label: '문장 순서', diff: 2, make: () => orderQ(pick(d.order)) },
      { tag: `${key}.reading`, label: '짧은 독해', diff: 3, make: () => readQ(d.reads) },
    ];
    defineUnit(key, {
      title: d.title, sc: d.sc, gens,
      qs: d.qs.map((q) => (q.tag ? { ...q, tag: `${key}.${q.tag}` } : q)),
      hunt: d.hunt, pairs: d.pairs, pairRel: d.pairRel,
    });
  }

  /* ---------- 수·날짜 도우미 ---------- */
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const numWord = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''));
  const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  const ordSuf = (d) => (d % 100 >= 11 && d % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[d % 10] || 'th'));
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // 헷갈리기 쉬운 달 (March·May, June·July 등)
  const MONTH_MIX = { March: 'May', May: 'March', June: 'July', July: 'June', January: 'June', August: 'April', April: 'August', September: 'November', November: 'September', October: 'December', December: 'October', February: 'January' };

  /* =====================================================================
     1학기 1단원 · 6학년 자기소개 (학년·취미, 서수)
     ===================================================================== */
  unit('6-eng-1-1', {
    title: '6학년 자기소개',
    sc: [
      ["6학년이 된 걸 축하해! 새 친구에게 영어로 나를 소개해 볼까? I'm in the sixth grade. 나는 6학년이야.", { t: 'word', text: "I'm in the sixth grade.", sub: '나는 6학년이야.' }],
      ['몇 번째인지 말할 때는 서수를 써. first, second, third, 그다음은 fourth, fifth, sixth!', { t: 'list', items: ['1st first', '2nd second', '3rd third', '4th fourth', '5th fifth', '6th sixth'] }],
      ['좋아하는 것을 말할 땐 I like 다음에 동사에 -ing 꼬리를 붙인 말을 써도 돼. I like reading. 나는 책 읽기를 좋아해.', { t: 'list', items: ['📚 I like reading.', '💃 I like dancing.', '🍳 I like cooking.'] }],
      ["취미를 물을 땐 What's your hobby? 대답은 My hobby is drawing. 처럼 해!", { t: 'pair', l: "What's your hobby?", r: 'My hobby is drawing.' }],
    ],
    vocabLabel: '학년과 취미 낱말',
    vocab: [['grade', '학년'], ['hobby', '취미'], ['reading', '책 읽기'], ['drawing', '그림 그리기'], ['dancing', '춤추기'], ['cooking', '요리하기'], ['singing', '노래하기'], ['swimming', '수영하기'], ['classmate', '반 친구'], ['favorite', '가장 좋아하는'], ['first', '첫 번째'], ['second', '두 번째'], ['third', '세 번째'], ['fourth', '네 번째'], ['fifth', '다섯 번째'], ['sixth', '여섯 번째']],
    spellLabel: '서수와 철자',
    spell: ['hobby', 'reading', 'drawing', 'dancing', 'cooking', 'swimming', 'classmate', 'favorite', 'second', 'third', 'sixth', 'fifth'],
    // 숫자 표기(3rd)를 보고 서수 낱말 고르기
    spellX: () => {
      const n = R(1, 12), ans = ORD[n], card = ONES[n];
      const pool = [card, `${card}th`, ORD[n === 12 ? 11 : n + 1], ...shuffle(misspell(ans))].filter((x) => x !== ans);
      return Q(`'${n}${ordSuf(n)}', 영어 낱말로 바르게 쓴 것은 무엇일까요?`, [ans, ...uniq(pool).slice(0, 3)], ans, '숫자 뒤에 붙은 글자(st, nd, rd, th)를 보고 몇 번째인지 먼저 떠올려 봐. 숫자 이름과 모양이 조금 다른 서수도 있어!');
    },
    replyHint: 'A가 무엇을 묻는지 먼저 생각해 봐. 학년, 취미, 나이, 나라 중 무엇을 묻는지 찾아보자!',
    replies: [
      ['What grade are you in?', "I'm in the sixth grade.", ["I'm twelve years old.", 'I like reading.', "I'm from Korea.", 'Nice to meet you.']],
      ["What's your hobby?", 'My hobby is cooking.', ["I'm in the sixth grade.", "I'm from Canada.", 'Yes, I am.', "I'm fine, thank you."]],
      ['What do you like to do?', 'I like dancing.', ["I'm in the fifth grade.", "No, I don't.", "It's my book.", 'Nice to meet you, too.']],
      ['Nice to meet you.', 'Nice to meet you, too.', ["I'm good at singing.", 'Yes, I do.', 'My hobby is reading.', "That's too bad."]],
      ['How old are you?', "I'm twelve years old.", ["I'm in Class 3.", "I'm from Korea.", 'I like swimming.', "It's sunny."]],
      ['Where are you from?', "I'm from Canada.", ["I'm in the sixth grade.", 'I like drawing.', "I'm twelve years old.", "It's on the desk."]],
      ['Are you good at singing?', 'Yes, I am.', ['Yes, I do.', "No, I don't.", "It's my hobby.", "I'm twelve."], 'Are you로 물었으니 대답에도 같은 종류의 동사를 써야 해!'],
      ['Do you like swimming?', 'Yes, I do.', ['Yes, I am.', "No, I'm not.", "I'm in the sixth grade.", "It's Monday."], 'Do you로 물었으니 대답에도 같은 동사를 써야 해!'],
    ],
    blanks: [
      ["A: What grade are you in? / B: I'm in the ___ grade.", 'sixth', ['six', 'sixteen', 'sixty'], '몇 학년인지 말할 때는 숫자 이름이 아니라 몇 번째인지 나타내는 말을 써!'],
      ["A: What's your hobby? / B: My hobby ___ reading.", 'is', ['are', 'am', 'do'], '주어 My hobby는 하나뿐이야. 알맞은 be동사를 골라 봐!'],
      ["A: Hi, I'm Mina. Nice to ___ you. / B: Hi, Mina. I'm Jun.", 'meet', ['meat', 'met', 'meets'], '처음 만난 사람에게 반갑다고 하는 인사를 떠올려 봐. 소리가 같은 낱말도 있으니 철자를 잘 봐!'],
      ["A: Where are you from? / B: I'm ___ Canada.", 'from', ['to', 'at', 'of'], '질문에 쓰인 낱말을 대답에서도 그대로 쓰면 돼!'],
      ['A: What do you like to do? / B: I like ___. I read books every day.', 'reading', ['dancing', 'swimming', 'cooking'], 'B의 두 번째 문장에서 매일 무엇을 하는지 살펴봐!'],
      ['A: Are you good at drawing? / B: Yes, I ___. I want to be an artist.', 'am', ['do', 'is', 'are'], '질문이 Are you로 시작하면 대답도 같은 종류의 동사로 해!'],
      ['A: Who is the new student? / B: She is my new ___. Her name is Mia.', 'classmate', ['teacher', 'grandma', 'brother'], '새로 온 학생이라고 했지? 같은 반에서 함께 공부하는 친구를 뭐라고 하는지 떠올려 봐!'],
    ],
    order: [
      ["I'm in the sixth grade.", '나는 6학년이야'], ['What grade are you in?', '너는 몇 학년이니'], ['I like drawing pictures.', '나는 그림 그리기를 좋아해'],
      ["I'm good at dancing.", '나는 춤을 잘 춰'], ['I want to be a cook.', '나는 요리사가 되고 싶어'], ['What do you like to do?', '너는 무엇을 하는 것을 좋아하니'],
    ],
    reads: [
      ["Hi, I'm Yuna. I'm in the sixth grade. I like cooking. I often make sandwiches for my family.", [
        ['유나는 몇 학년일까요?', '6학년', ['4학년', '5학년', '3학년'], 'grade라는 낱말이 나오는 문장을 찾아봐!'],
        ['유나가 좋아하는 것은 무엇일까요?', '요리하기', ['춤추기', '수영하기', '그림 그리기'], 'I like 뒤에 오는 말을 찾아봐!'],
        ['유나가 가족을 위해 만드는 것은 무엇일까요?', '샌드위치', ['피자', '김밥', '쿠키'], 'for my family 앞에 나오는 낱말을 살펴봐!'],
      ]],
      ["Hello, my name is Ben. I'm from Canada. I'm twelve years old. My hobby is playing soccer. I play it every Saturday.", [
        ['벤은 어느 나라에서 왔을까요?', '캐나다', ['미국', '영국', '호주'], "I'm from 뒤에 오는 나라 이름을 찾아봐!"],
        ['벤의 취미는 무엇일까요?', '축구하기', ['야구하기', '수영하기', '책 읽기'], 'My hobby is 뒤를 읽어 봐!'],
        ['벤은 언제 취미 활동을 할까요?', '토요일마다', ['일요일마다', '매일', '금요일마다'], '마지막 문장에서 요일을 나타내는 낱말을 찾아봐!'],
      ]],
      ['This is my classmate Jimin. She is good at drawing. She draws cats and dogs very well. She wants to be an artist.', [
        ['지민이가 잘하는 것은 무엇일까요?', '그림 그리기', ['노래하기', '요리하기', '춤추기'], 'good at 뒤에 오는 말을 찾아봐!'],
        ['지민이의 장래 희망은 무엇일까요?', '화가', ['요리사', '가수', '의사'], 'wants to be 뒤의 낱말을 읽어 봐!'],
        ['지민이는 글쓴이와 어떤 사이일까요?', '반 친구', ['언니', '선생님', '이웃'], '첫 문장에서 my 뒤에 오는 낱말을 살펴봐!'],
      ]],
    ],
    qs: [
      { q: "'세 번째'를 뜻하는 영어 낱말은 무엇일까요?", ch: ['third', 'three', 'thirty', 'thirteen'], a: 'third', h: '몇 번째인지 나타내는 말은 숫자 이름과 모양이 조금 달라. 3rd의 끝 글자를 떠올려 봐!', tag: 'spelling' },
      { p: 'A: What grade are you in?', q: REPLY_Q, ch: ["I'm in the sixth grade.", "I'm twelve years old.", 'I like reading.', 'Yes, I am.'], a: "I'm in the sixth grade.", h: 'grade는 학년이라는 뜻이야. 학년을 말하는 대답을 찾아봐!', tag: 'reply' },
      { q: "'I like dancing.'의 뜻은 무엇일까요?", ch: ['나는 춤추기를 좋아해.', '나는 노래하기를 좋아해.', '나는 춤을 잘 못 춰.', '나는 춤추고 있어.'], a: '나는 춤추기를 좋아해.', h: 'like는 좋아한다는 뜻이야. dancing이 무엇을 하는 건지 떠올려 봐!' },
    ],
    hunt: [
      ["'여섯 번째'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'sixth', ['six', 'sixty', 'sixteen']],
      ["'취미'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'hobby', ['happy', 'grade', 'habit']],
      ["'반 친구'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'classmate', ['classroom', 'teacher', 'class']],
    ],
    pairs: [['first', '첫 번째'], ['second', '두 번째'], ['third', '세 번째'], ['fourth', '네 번째'], ['fifth', '다섯 번째'], ['sixth', '여섯 번째']], pairRel: '영어 서수와 뜻',
  });

  /* =====================================================================
     1학기 2단원 · 아픈 곳과 조언 (What's wrong? · I have a ~. · You should ~.)
     ===================================================================== */
  // [아픈 곳, 동사원형, -s, 과거형, -ing, 뒷말]
  const ADVICE = [
    ['a cold', 'get', 'gets', 'got', 'getting', 'some rest'], ['a fever', 'see', 'sees', 'saw', 'seeing', 'a doctor'],
    ['a toothache', 'see', 'sees', 'saw', 'seeing', 'a dentist'], ['a cough', 'drink', 'drinks', 'drank', 'drinking', 'warm water'],
    ['a stomachache', 'take', 'takes', 'took', 'taking', 'some medicine'], ['a headache', 'go', 'goes', 'went', 'going', 'to bed early'],
    ['a sore throat', 'drink', 'drinks', 'drank', 'drinking', 'warm tea'], ['a fever', 'stay', 'stays', 'stayed', 'staying', 'home'],
  ];
  unit('6-eng-1-2', {
    title: '아픈 곳과 조언',
    sc: [
      ["친구가 아파 보이면 What's wrong? 하고 물어봐. 어디가 안 좋니? 라는 뜻이야.", { t: 'word', text: "What's wrong?", sub: '🤒 어디가 안 좋니?' }],
      ['아픈 곳은 I have a 다음에 말해. 머리가 아프면 headache, 배가 아프면 stomachache, 이가 아프면 toothache!', { t: 'list', items: ['🤕 headache 두통', '🤢 stomachache 복통', '🦷 toothache 치통'] }],
      ['열은 fever, 감기는 cold, 기침은 cough야. I have a cold. 나는 감기에 걸렸어.', { t: 'list', items: ['🌡️ fever 열', '🤧 cold 감기', '😷 cough 기침'] }],
      ['조언할 때는 You should 다음에 동사원형! You should get some rest. 좀 쉬는 게 좋겠어.', { t: 'word', text: 'You should + 동사원형', sub: '🛌 You should get some rest.' }],
      ['병원에 가 보라고 할 땐 You should see a doctor. 이가 아프면 You should see a dentist.', { t: 'pair', l: '🤒 see a doctor', r: '🦷 see a dentist' }],
    ],
    vocabLabel: '증상과 조언 낱말',
    vocab: [['headache', '두통'], ['stomachache', '복통'], ['toothache', '치통'], ['fever', '열'], ['cold', '감기'], ['cough', '기침'], ['runny nose', '콧물'], ['sore throat', '목이 아픔'], ['medicine', '약'], ['dentist', '치과 의사'], ['doctor', '의사'], ['rest', '휴식']],
    spell: ['headache', 'stomachache', 'toothache', 'fever', 'cough', 'medicine', 'dentist', 'doctor'],
    replyHint: 'A가 어디가 아픈지 묻는지, 아프다고 말하는지 먼저 살펴봐. 그에 어울리는 대답을 찾아보자!',
    replies: [
      ["What's wrong?", 'I have a headache.', ['You should rest.', 'Yes, I do.', "That's a good idea.", 'Nice to meet you.']],
      ["You look sick. What's wrong?", 'I have a sore throat.', ['I like singing.', "You're welcome.", 'I feel great.', 'See you tomorrow.']],
      ['I have a fever.', 'You should see a doctor.', ["That's great!", "Let's play soccer.", 'Nice to meet you.', 'Me, too. I like it.']],
      ['I have a cold.', "That's too bad.", ['Good for you!', "Yes, it's cold.", 'Thank you.', "It's my hobby."], '친구가 감기에 걸렸대. 걱정해 주는 말을 찾아봐!'],
      ['I have a stomachache.', 'Take some medicine.', ['Eat more pizza.', 'I like your shirt.', 'Happy birthday!', "It's a toothache."]],
      ['I have a cough.', 'Drink some warm water.', ['Eat some ice cream.', 'Run outside now.', "That's my hobby.", 'You look great.']],
      ['You should get some rest.', 'Okay, thank you.', ["You're welcome.", 'Yes, I am.', 'Nice to meet you.', 'Happy birthday!'], '조언을 들었을 때 하는 말을 떠올려 봐!'],
      ['How do you feel now?', 'I feel much better.', ['I have a hobby.', "It's on Monday.", 'I like cats.', 'Yes, I can.']],
    ],
    blanks: [
      ["A: What's ___? / B: I have a headache.", 'wrong', ['right', 'time', 'fine'], '어디가 안 좋은지 물어볼 때 쓰는 표현을 떠올려 봐!'],
      ['A: I have a fever. / B: You ___ see a doctor.', 'should', ['are', 'am', 'is'], '어떻게 하는 게 좋겠다고 조언하는 말이 들어가야 해!'],
      ['A: I have a toothache. / B: You should see a ___.', 'dentist', ['teacher', 'singer', 'pilot'], '이가 아플 때 찾아가는 사람을 떠올려 봐!'],
      ["A: What's wrong? / B: I have a ___. My head hurts.", 'headache', ['toothache', 'stomachache', 'backache'], 'B의 두 번째 문장에서 아픈 곳이 어디인지 찾아봐!'],
      ['A: You should take some medicine. / B: Okay, ___ you.', 'thank', ['think', 'thanks', 'tank'], '고맙다고 말하는 표현을 떠올려 봐. 철자를 잘 봐!'],
      ['A: How do you ___ now? / B: I feel much better.', 'feel', ['fall', 'fill', 'feels'], 'B의 대답 속 동사를 살펴봐. 질문에도 같은 동사를 써!'],
      ['A: I have a ___. / B: Oh, you should go to the dentist.', 'toothache', ['headache', 'fever', 'cold'], '치과에 가라고 했지? 어디가 아플 때 치과에 가는지 떠올려 봐!'],
    ],
    // should 뒤 동사원형 고르기
    blankX: () => {
      const [ill, base, s, past, ing, rest] = pick(ADVICE);
      return Q(BLANK_Q, [base, s, past, ing], base, 'should 뒤에는 동사에 아무것도 붙이지 않은 원래 모양이 와!', { p: `A: I have ${ill}. / B: You should ___ ${rest}.` });
    },
    order: [
      ['I have a headache.', '나는 머리가 아파'], ['You should see a doctor.', '너는 병원에 가 보는 게 좋겠어'], ["What's wrong with you?", '너 어디가 안 좋니'],
      ['I have a sore throat.', '나는 목이 아파'], ['Drink some warm water.', '따뜻한 물을 좀 마셔'], ['I have a high fever.', '나는 열이 많이 나'],
    ],
    reads: [
      ['Minho has a cold. He has a fever, a runny nose, and a sore throat. His mom says, "You should drink warm water." So Minho drinks warm water and goes to bed early.', [
        ['민호는 어떤 병에 걸렸을까요?', '감기', ['치통', '복통', '두통'], '첫 문장의 마지막 낱말을 살펴봐!'],
        ['엄마가 민호에게 한 조언은 무엇일까요?', '따뜻한 물 마시기', ['아이스크림 먹기', '밖에서 뛰어놀기', '일찍 일어나기'], 'You should 뒤에 오는 말을 찾아봐!'],
        ['민호에게 나타난 증상이 아닌 것은 무엇일까요?', '기침', ['열', '콧물', '목이 아픔'], '두 번째 문장의 has 뒤에 나오는 증상을 하나씩 짚어 봐!'],
      ]],
      ['Sora ate too much pizza at the party. Now she has a stomachache. Her teacher says, "You should not eat too much." Sora takes some medicine.', [
        ['소라는 어디가 아플까요?', '배', ['머리', '이', '목'], 'Now she has 뒤에 오는 낱말을 살펴봐!'],
        ['소라가 아프게 된 까닭은 무엇일까요?', '피자를 많이 먹어서', ['비를 맞아서', '늦게 자서', '많이 뛰어서'], '첫 문장에서 소라가 파티에서 한 일을 찾아봐!'],
        ['소라는 마지막에 무엇을 할까요?', '약을 먹는다', ['병원에 간다', '피자를 먹는다', '잠을 잔다'], '마지막 문장의 takes 뒤를 읽어 봐!'],
      ]],
      ["Tom: What's wrong, Jiho? / Jiho: I have a toothache. / Tom: That's too bad. You should see a dentist. / Jiho: Okay, thanks.", [
        ['지호는 어디가 아플까요?', '이', ['배', '머리', '다리'], 'Jiho가 처음 한 말을 살펴봐!'],
        ['톰이 지호에게 한 조언은 무엇일까요?', '치과에 가기', ['약 먹기', '푹 자기', '물 마시기'], 'You should 뒤에 오는 말을 찾아봐!'],
      ]],
    ],
    qs: [
      { q: "'I have a headache.'의 뜻은 무엇일까요?", ch: ['나는 머리가 아파.', '나는 배가 아파.', '나는 이가 아파.', '나는 열이 나.'], a: '나는 머리가 아파.', h: 'head는 머리라는 뜻이야. ache는 아픔이지!' },
      { p: 'A: I have a fever.', q: REPLY_Q, ch: ['You should see a doctor.', "That's great!", "Let's go swimming.", 'Me, too. I like it.'], a: 'You should see a doctor.', h: '열이 나는 친구에게 해 줄 알맞은 조언을 찾아봐!', tag: 'reply' },
      { q: '빈칸에 알맞은 말은 무엇일까요? You should ___ some medicine.', ch: ['take', 'takes', 'took', 'taking'], a: 'take', h: 'should 뒤에는 동사의 원래 모양이 와. 꼬리가 붙지 않은 말을 찾아봐!', tag: 'blank' },
    ],
    hunt: [
      ["'두통'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'headache', ['toothache', 'fever', 'cough']],
      ["'치과 의사'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'dentist', ['doctor', 'teacher', 'nurse']],
      ['조언할 때 쓰는 낱말 팻말을 든 몬스터를 찾아라!', 'should', ['wrong', 'have', 'feel']],
    ],
    pairs: [['headache', '두통'], ['stomachache', '복통'], ['toothache', '치통'], ['fever', '열'], ['cold', '감기'], ['cough', '기침'], ['medicine', '약']], pairRel: '증상 낱말과 뜻',
  });

  /* =====================================================================
     1학기 3단원 · 날짜와 일정 (When is your birthday? · 달 이름 · 서수 날짜)
     ===================================================================== */
  // [영어 이름, 우리말 이름, 월, 일]
  const DAYS = [['Christmas', '크리스마스', 12, 25], ['Hangeul Day', '한글날', 10, 9], ["Children's Day", '어린이날', 5, 5], ["Teachers' Day", '스승의 날', 5, 15], ["New Year's Day", '새해 첫날', 1, 1], ['Liberation Day', '광복절', 8, 15]];
  const dateStr = (m, d) => `${MONTHS[m - 1]} ${d}${ordSuf(d)}`;
  const otherDay = (d) => pick([d + 10, d - 10, d + 1, d - 1].filter((x) => x >= 1 && x <= 28 && x !== d));
  unit('6-eng-1-3', {
    title: '날짜와 일정',
    sc: [
      ['생일이 언제인지 물을 땐 When is your birthday? 언제는 영어로 when이야.', { t: 'word', text: 'When is your birthday?', sub: '🎂 네 생일은 언제니?' }],
      ['달 이름은 언제나 대문자로 시작해. January, February, March, April, May, June!', { t: 'list', items: ['1월 January', '2월 February', '3월 March', '4월 April', '5월 May', '6월 June'] }],
      ['July, August, September, October, November, December. 이렇게 열두 달이야.', { t: 'list', items: ['7월 July', '8월 August', '9월 September', '10월 October', '11월 November', '12월 December'] }],
      ['날짜는 몇 번째 날인지 서수로 말해. 1일은 1st, 2일은 2nd, 3일은 3rd, 나머지는 대부분 th를 붙여. 11일, 12일, 13일은 th야!', { t: 'list', items: ['1st first', '2nd second', '3rd third', '5th fifth', '12th twelfth', '21st twenty-first'] }],
      ["그래서 It's May 5th. 라고 하면 5월 5일이라는 뜻이야.", { t: 'word', text: "It's May 5th.", sub: '🎈 5월 5일이야.' }],
    ],
    vocabLabel: '달 이름',
    vocab: MONTHS.map((m, i) => [m, `${i + 1}월`]),
    spellLabel: '날짜 쓰기와 철자',
    spell: MONTHS.filter((m) => m !== 'May'),
    spellX: () => {
      const d = R(1, 31), ans = `${d}${ordSuf(d)}`;
      return Q(`날짜를 쓸 때 ${d}일은 어떻게 쓸까요?`, [ans, ...['st', 'nd', 'rd', 'th'].map((s) => `${d}${s}`)], ans, '끝자리 숫자를 서수로 어떻게 읽는지 떠올려 봐. 11, 12, 13은 특별하니 조심해!');
    },
    replyHint: 'When은 언제냐고 묻는 말이야. 질문의 첫 낱말을 잘 보고 알맞게 대답한 것을 찾아봐!',
    replies: [
      ['When is your birthday?', "It's July 10th.", ["It's my cake.", 'Happy birthday!', "It's sunny.", "I'm twelve years old."]],
      ["What's the date today?", "It's March 2nd.", ["It's cloudy.", "It's my pencil.", "I'm in the sixth grade.", 'Yes, it is.'], 'date는 날짜라는 뜻이야. 날짜를 말한 대답을 찾아봐!'],
      ['When is the school festival?', "It's on October 15th.", ["It's in the gym.", "It's very fun.", 'Yes, I do.', 'I like festivals.']],
      ['My birthday is May 5th. When is yours?', "It's December 3rd.", ['Yes, it is.', 'Happy birthday!', 'I have a cold.', 'Me, too. I like May.']],
      ['Can you come to my party on Friday?', 'Sure, I can.', ["It's Friday.", 'Yes, I do.', 'No, I am not.', "It's May 5th."], 'Can you로 물었으니 대답에도 같은 낱말을 써야 해!'],
      ["When is Children's Day?", "It's May 5th.", ["It's June 6th.", 'Yes, it is.', "It's for children.", "It's on Sunday."], '어린이날이 몇 월 며칠인지 떠올려 봐!'],
    ],
    // 생일 날짜를 보고 알맞은 대답 고르기 (달·날짜·서수 꼬리 중 하나가 틀린 오답)
    replyX: () => {
      const m = R(1, 12), d = R(1, 28), M = MONTHS[m - 1], ans = `It's ${dateStr(m, d)}.`;
      const wrongs = [`It's ${MONTH_MIX[M]} ${d}${ordSuf(d)}.`, `It's ${dateStr(m, otherDay(d))}.`, `It's ${M} ${d}${pick(['st', 'nd', 'rd', 'th'].filter((s) => s !== ordSuf(d)))}.`];
      return Q(`생일이 ${m}월 ${d}일인 친구가 'When is your birthday?'에 알맞게 대답한 것은 무엇일까요?`, [ans, ...wrongs], ans, '먼저 우리말 달을 영어 달 이름으로 바꾸고, 날짜는 서수로 읽어 봐!');
    },
    blanks: [
      ["A: ___ is your birthday? / B: It's April 7th.", 'When', ['Where', 'Who', 'How'], '날짜로 대답했지? 때를 묻는 의문사를 떠올려 봐!'],
      ["A: When is your birthday? / B: It's ___ 3rd. It's in summer.", 'August', ['January', 'March', 'December'], '여름에 있는 달을 떠올려 봐!'],
      ["A: When is your birthday? / B: It's in winter. It's ___ 24th.", 'December', ['May', 'July', 'April'], '겨울에 있는 달을 떠올려 봐!'],
      ["A: What's the ___ today? / B: It's June 1st.", 'date', ['time', 'weather', 'name'], '날짜로 대답했어. 날짜를 뜻하는 낱말을 골라 봐!'],
      ["A: When is the sports day? / B: It's ___ May 20th.", 'on', ['in', 'at', 'to'], '날짜 앞에 쓰는 짧은 낱말을 떠올려 봐!'],
      ["A: When is Hangeul Day? / B: It's October ___.", '9th', ['9st', '19th', 'nine'], '한글날이 10월 며칠인지 떠올리고, 날짜를 서수로 써 봐!'],
    ],
    // 기념일 날짜의 달 이름 · 서수 날짜 채우기
    blankX: () => {
      const [en, ko, m, d] = pick(DAYS), M = MONTHS[m - 1], intro = `${ko}${kj(ko, '은', '는')} ${m}월 ${d}일이에요.`;
      if (R(0, 1)) return Q(`${intro} ${BLANK_Q}`, [M, MONTH_MIX[M], ...pickN(MONTHS.filter((x) => x !== M && x !== MONTH_MIX[M]), 2)], M, '우리말 달을 영어 달 이름으로 바꿔 봐. 첫째 달부터 차례로 세어 보면 쉬워!', { p: `A: When is ${en}? / B: It's ___ ${d}${ordSuf(d)}.` });
      const ans = `${d}${ordSuf(d)}`;
      return Q(`${intro} ${BLANK_Q}`, [ans, ...['st', 'nd', 'rd', 'th'].map((s) => `${d}${s}`)], ans, '날짜는 서수로 써. 끝자리 숫자를 어떻게 읽는지 떠올려 봐!', { p: `A: When is ${en}? / B: It's ${M} ___.` });
    },
    order: [
      ['When is your birthday?', '네 생일은 언제니'], ["What's the date today?", '오늘은 며칠이니'], ['The party is on Friday.', '파티는 금요일에 있어'],
      ['Please come to my party.', '내 파티에 와 줘'], ['Happy birthday to you!', '생일 축하해'], ['My birthday is in May.', '내 생일은 5월에 있어'],
    ],
    reads: [
      ["Today is March 2nd. It's my first day in the sixth grade. My new teacher is very kind. My birthday is next week. It's March 9th.", [
        ['오늘은 몇 월 며칠일까요?', '3월 2일', ['3월 9일', '2월 3일', '5월 2일'], '첫 문장의 Today is 뒤를 읽어 봐!'],
        ['글쓴이의 생일은 언제일까요?', '3월 9일', ['3월 2일', '9월 3일', '5월 9일'], 'birthday가 나오는 문장 다음 문장을 읽어 봐!'],
        ['글쓴이는 몇 학년이 되었을까요?', '6학년', ['5학년', '2학년', '3학년'], 'grade 앞에 오는 서수를 찾아봐!'],
      ]],
      ["Our school festival is on October 15th. We will sing and dance. My class will make a short movie. I can't wait!", [
        ['학교 축제는 언제일까요?', '10월 15일', ['10월 5일', '5월 15일', '12월 15일'], 'festival 뒤에 나오는 날짜를 찾아봐!'],
        ['글쓴이의 반이 축제에서 할 일은 무엇일까요?', '짧은 영화 만들기', ['연극 하기', '음식 팔기', '그림 전시하기'], 'My class로 시작하는 문장을 읽어 봐!'],
      ]],
      ["A: When is your birthday, Mina? / B: It's August 21st. / A: Really? My birthday is August 22nd! / B: Wow, our birthdays are very close.", [
        ['미나의 생일은 언제일까요?', '8월 21일', ['8월 22일', '10월 21일', '8월 12일'], 'Mina가 처음 대답한 문장을 살펴봐!'],
        ['A의 생일은 언제일까요?', '8월 22일', ['8월 21일', '8월 2일', '12월 22일'], 'Really? 뒤에 나오는 날짜를 읽어 봐!'],
      ]],
    ],
    qs: [
      { q: "'10월'을 뜻하는 영어 표현은 무엇일까요?", ch: ['October', 'August', 'November', 'December'], a: 'October', h: '영어 달 이름을 첫째 달부터 손가락으로 세어 봐!' },
      { q: '날짜를 쓸 때 3일은 어떻게 쓸까요?', ch: ['3rd', '3th', '3st', '3nd'], a: '3rd', h: 'third를 줄여 쓰면 끝 두 글자가 남아!', tag: 'spelling' },
      { p: 'A: When is your birthday?', q: REPLY_Q, ch: ["It's November 11th.", "It's rainy today.", "I'm twelve years old.", 'Yes, I like cake.'], a: "It's November 11th.", h: 'When은 언제냐고 묻는 말이야. 날짜로 대답한 것을 찾아봐!', tag: 'reply' },
    ],
    hunt: [
      ["'5월'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'May', ['March', 'June', 'July']],
      ['날짜 3일을 바르게 쓴 팻말을 든 몬스터를 찾아라!', '3rd', ['3th', '3st', '3nd']],
      ['때를 묻는 의문사 팻말을 든 몬스터를 찾아라!', 'When', ['Where', 'Who', 'What']],
    ],
    pairs: [['January', '1월'], ['February', '2월'], ['March', '3월'], ['May', '5월'], ['July', '7월'], ['August', '8월'], ['October', '10월'], ['December', '12월']], pairRel: '영어 달 이름과 뜻',
  });

  /* =====================================================================
     1학기 4단원 · 알고 있는 것 말하기 (Do you know about ~? · 우리 문화와 전통)
     ===================================================================== */
  unit('6-eng-1-4', {
    title: '알고 있는 것 말하기',
    sc: [
      ['무언가를 아는지 물을 땐 Do you know about 다음에 궁금한 것을 말해. Do you know about Hangeul?', { t: 'word', text: 'Do you know about Hangeul?', sub: '너 한글에 대해 알아?' }],
      ["알면 Yes, I know about it. 모르면 No, I don't. 하고 대답해.", { t: 'pair', l: 'Yes, I know about it.', r: "No, I don't." }],
      ['우리 문화를 영어로 소개해 볼까? 한복은 hanbok, 김치는 kimchi, 추석은 Chuseok, 태권도는 taekwondo야.', { t: 'list', items: ['👘 hanbok', '🥬 kimchi', '🌕 Chuseok', '🥋 taekwondo'] }],
      ['tradition은 전통, traditional은 전통적인이라는 뜻이야. Hanbok is traditional Korean clothing. 한복은 한국의 전통 옷이야.', { t: 'word', text: 'traditional', sub: '전통적인' }],
      ['알고 있는 것을 덧붙여 말하면 더 멋져. King Sejong made Hangeul. 세종대왕이 한글을 만들었어.', { t: 'word', text: 'King Sejong made Hangeul.', sub: '세종대왕이 한글을 만들었어.' }],
    ],
    vocabLabel: '문화와 전통 낱말',
    vocab: [['culture', '문화'], ['tradition', '전통'], ['traditional', '전통적인'], ['festival', '축제'], ['history', '역사'], ['king', '왕'], ['palace', '궁궐'], ['holiday', '휴일'], ['clothes', '옷'], ['food', '음식'], ['know', '알다'], ['famous', '유명한']],
    spell: ['culture', 'tradition', 'festival', 'history', 'palace', 'holiday', 'clothes', 'famous'],
    replyHint: 'Do you로 물으면 알고 있는지를, What으로 물으면 무엇인지 설명하는 말로 대답해!',
    replies: [
      ['Do you know about Hangeul?', 'Yes, I know about it.', ['Yes, I am.', "No, I can't.", "It's my book.", 'I like reading.']],
      ['Do you know about Chuseok?', "No, I don't.", ['No, I am not.', "No, it isn't.", "Yes, it's kimchi.", "It's a hat."]],
      ['What is kimchi?', "It's Korean food.", ["It's a Korean dance.", 'Yes, I know.', "It's on May 5th.", 'I have a cold.']],
      ['What is taekwondo?', "It's a Korean sport.", ["It's Korean food.", "It's my birthday.", "No, I don't.", "It's on the desk."]],
      ['Who made Hangeul?', 'King Sejong made it.', ['Yes, I made it.', "It's in Seoul.", "It's a holiday.", 'I like Hangeul.'], 'Who는 누구냐고 묻는 말이야. 사람을 말한 대답을 찾아봐!'],
      ['What do people do on Chuseok?', 'They make songpyeon.', ['They make a snowman.', "It's in summer.", 'Yes, they do.', 'I like spring.']],
      ['What is Seollal?', "It's the Lunar New Year.", ["It's Korean food.", "It's a palace.", "No, I don't.", "It's a sport."]],
    ],
    blanks: [
      ['A: Do you ___ about Hangeul? / B: Yes, I do. King Sejong made it.', 'know', ['now', 'knew', 'knows'], '무언가를 알고 있는지 물을 때 쓰는 동사야. 소리가 비슷한 낱말에 속지 마!'],
      ['A: Do you know about Chuseok? / B: Yes, I know about ___.', 'it', ['them', 'he', 'she'], '추석 하나를 가리키는 말을 골라 봐!'],
      ["A: What is hanbok? / B: It's ___ Korean clothing.", 'traditional', ['tradition', 'famously', 'history'], '뒤에 오는 clothing을 꾸며 주는 말이 필요해!'],
      ["A: Do you know about Gyeongbokgung? / B: Yes. It's a famous ___ in Seoul.", 'palace', ['food', 'holiday', 'song'], '옛날에 왕이 살던 곳을 뜻하는 낱말을 떠올려 봐!'],
      ['A: What special food do people eat on Chuseok? / B: They eat ___.', 'songpyeon', ['tteokguk', 'pizza', 'hamburgers'], '추석에 먹는 반달 모양 떡을 떠올려 봐!'],
      ['A: Do you know about taekwondo? / B: No, I ___. What is it?', "don't", ['am not', "can't", "isn't"], 'Do you로 물었으니 대답에도 같은 동사를 써서 아니라고 해!'],
    ],
    order: [
      ['Do you know about it?', '너 그것에 대해 알아'], ['It is a famous palace.', '그것은 유명한 궁궐이야'], ['It is a Korean holiday.', '그것은 한국의 명절이야'],
      ['Do you know this song?', '너 이 노래 알아'], ['I know about Hangeul.', '나는 한글에 대해 알아'], ['Tell me about Chuseok.', '추석에 대해 말해 줘', ['Tell Chuseok about me.']],
    ],
    reads: [
      ['Hangeul is the Korean alphabet. King Sejong made it about 580 years ago. Hangeul Day is October 9th. Many people say Hangeul is easy to learn.', [
        ['한글을 만든 사람은 누구일까요?', '세종대왕', ['이순신', '장영실', '신사임당'], 'King이라는 낱말이 나오는 문장을 찾아봐!'],
        ['한글날은 언제일까요?', '10월 9일', ['9월 10일', '10월 3일', '5월 5일'], 'Hangeul Day 뒤를 읽어 봐!'],
        ['사람들이 한글에 대해 하는 말은 무엇일까요?', '배우기 쉽다', ['쓰기 어렵다', '아주 새롭다', '외국에서 왔다'], '마지막 문장의 easy가 무슨 뜻인지 떠올려 봐!'],
      ]],
      ["A: Do you know about Chuseok? / B: No, I don't. What is it? / A: It's a big Korean holiday. We visit our family and make songpyeon.", [
        ['B는 추석에 대해 알고 있었을까요?', '몰랐다', ['알았다', '조금 알았다', '책에서 읽었다'], 'B가 처음 한 대답을 살펴봐!'],
        ['추석에 하는 일로 대화에 나온 것은 무엇일까요?', '송편 만들기', ['눈사람 만들기', '떡국 먹기', '연날리기'], 'A의 마지막 말에서 make 뒤에 오는 낱말을 찾아봐!'],
      ]],
      ['Taekwondo is a Korean sport. People kick and punch in taekwondo. Many people around the world learn it. My brother has a black belt.', [
        ['태권도에서 하는 동작으로 글에 나온 것은 무엇일까요?', '발차기', ['헤엄치기', '공 던지기', '줄넘기'], 'kick이 무슨 뜻인지 떠올려 봐!'],
        ['글쓴이의 brother가 가진 것은 무엇일까요?', '검은 띠', ['노란 띠', '금메달', '새 도복'], '마지막 문장에서 has 뒤를 읽어 봐!'],
        ['태권도를 배우는 사람들은 어디에 있을까요?', '세계 여러 나라', ['한국에만', '우리 학교에만', '우리 집에만'], 'around the world가 무슨 뜻인지 떠올려 봐!'],
      ]],
    ],
    qs: [
      { p: 'A: Do you know about Hangeul?', q: REPLY_Q, ch: ['Yes, I know about it.', 'Yes, I am.', "No, I can't.", 'It is my book.'], a: 'Yes, I know about it.', h: 'Do you로 물었으니 know를 살려서 대답한 것을 찾아봐!', tag: 'reply' },
      { q: "영어 'traditional', 우리말 뜻은 무엇일까요?", ch: ['전통적인', '현대적인', '유명한', '새로운'], a: '전통적인', h: 'tradition은 전통이라는 뜻이야. 끝에 -al이 붙으면 꾸며 주는 말이 돼!' },
      { q: '한글을 만든 사람을 영어로 바르게 말한 것은 무엇일까요?', ch: ['King Sejong made it.', 'King Sejong ate it.', 'King Sejong saw it.', 'King Sejong sold it.'], a: 'King Sejong made it.', h: '만들다를 뜻하는 동사의 과거형을 떠올려 봐!', tag: 'reply' },
    ],
    hunt: [
      ["'전통'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'tradition', ['culture', 'history', 'festival']],
      ["'Do you know about kimchi?'에 '응'이라고 답한 팻말을 찾아라!", 'Yes, I do.', ['Yes, I am.', 'No, I do.', 'Yes, I can']],
      ["'궁궐'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'palace', ['place', 'police', 'pilot']],
    ],
    pairs: [['hanbok', '한복'], ['kimchi', '김치'], ['Chuseok', '추석'], ['Seollal', '설날'], ['taekwondo', '태권도'], ['palace', '궁궐'], ['Hangeul', '한글']], pairRel: '우리 문화의 영어 이름',
  });

  /* =====================================================================
     1학기 5단원 · 가격과 쇼핑 (How much is this ~? · How much are these ~?)
     ===================================================================== */
  const ONE_ITEM = [['cap', '모자'], ['shirt', '셔츠'], ['skirt', '치마'], ['jacket', '재킷'], ['bag', '가방'], ['watch', '손목시계'], ['T-shirt', '티셔츠']];
  const TWO_ITEMS = [['shoes', '신발'], ['socks', '양말'], ['pants', '바지'], ['gloves', '장갑'], ['glasses', '안경']];
  const NUM_BAD = { forty: 'fourty', fifty: 'fivety', ninety: 'ninty', fifteen: 'fiveteen', thirteen: 'threeteen', eighteen: 'eightteen', thirty: 'threety' };
  const priceItem = () => {
    const many = R(0, 1), [en] = pick(many ? TWO_ITEMS : ONE_ITEM);
    return { many, en, ask: many ? `How much are these ${en}?` : `How much is this ${en}?`, pron: many ? "They're" : "It's" };
  };
  unit('6-eng-1-5', {
    title: '가격과 쇼핑',
    sc: [
      ['물건 값을 물을 땐 How much를 써. 물건이 하나면 How much is this cap? 하고 물어.', { t: 'word', text: 'How much is this cap?', sub: '🧢 이 모자는 얼마예요?' }],
      ['둘 이상이면 How much are these socks? 신발이나 바지처럼 늘 짝으로 된 물건도 these와 are를 써!', { t: 'pair', l: 'is this cap', r: 'are these shoes' }],
      ["대답도 맞춰서! 하나면 It's 10 dollars. 여럿이면 They're 20 dollars.", { t: 'pair', l: "It's 10 dollars.", r: "They're 20 dollars." }],
      ['옷 이름도 알아 두자. shirt 셔츠, pants 바지, socks 양말, shoes 신발, cap 모자!', { t: 'list', items: ['👕 shirt', '👖 pants', '🧦 socks', '👟 shoes', '🧢 cap'] }],
      ['큰 수도 영어로 읽어 봐. fifteen은 15, fifty는 50. 끝소리가 달라!', { t: 'pair', l: '15 fifteen', r: '50 fifty' }],
    ],
    vocabLabel: '옷과 쇼핑 낱말',
    vocab: [['shirt', '셔츠'], ['pants', '바지'], ['socks', '양말'], ['shoes', '신발'], ['cap', '모자'], ['skirt', '치마'], ['jacket', '재킷'], ['gloves', '장갑'], ['price', '가격'], ['dollar', '달러'], ['cheap', '값이 싼'], ['expensive', '값이 비싼']],
    spellLabel: '수 읽기와 철자',
    spell: ['shirt', 'pants', 'socks', 'skirt', 'jacket', 'gloves', 'price', 'dollar', 'expensive'],
    // 13~99 달러를 영어로 읽기 (teen·ty 헷갈림, 자리 바꿈, 틀린 철자)
    spellX: () => {
      const n = R(13, 99), word = numWord(n), o = n % 10, t = Math.floor(n / 10);
      const pool = [];
      if (n < 20) pool.push(numWord((n - 10) * 10));
      if (!o && n >= 30) pool.push(numWord(t + 10));
      if (o && t >= 2 && o !== t) pool.push(numWord(o * 10 + t));
      const bad = Object.keys(NUM_BAD).find((k) => word.startsWith(k));
      if (bad) pool.push(word.replace(bad, NUM_BAD[bad]));
      pool.push(...shuffle([n + 1, n - 1, n + 10, n - 10].filter((x) => x >= 13 && x <= 99)).map(numWord));
      const wrongs = uniq(pool).filter((x) => x !== word).slice(0, 3).map((x) => `${x} dollars`);
      return Q(`${n}달러를 영어로 바르게 읽은 것은 무엇일까요?`, [`${word} dollars`, ...wrongs], `${word} dollars`, '먼저 십의 자리를 읽고, 그다음 일의 자리를 붙여 읽어 봐. -teen과 -ty를 헷갈리지 마!');
    },
    replyHint: 'How much는 값을 묻는 말이야. A가 무엇을 묻는지, 물건이 하나인지 여럿인지 살펴봐!',
    replies: [
      ['Can I help you?', 'Yes. I want a cap.', ["It's 10 dollars.", 'No, I am twelve.', 'You should rest.', "It's May 5th."], '가게 점원이 도와드릴까요? 하고 물었어. 사고 싶은 것을 말한 대답을 찾아봐!'],
      ['How much is this shirt?', "It's 15 dollars.", ["They're 15 dollars.", "It's blue.", 'Yes, it is.', 'I like shirts.']],
      ['How much are these pants?', "They're 30 dollars.", ["They're long.", 'Yes, they are.', "I'm 12 years old.", "It's on Friday."]],
      ['These shoes are 50 dollars.', "That's too expensive.", ['Nice to meet you.', 'I have a cold.', "It's in May.", 'They are my socks.'], '50달러는 어떤 값일지 생각해 보고 알맞은 반응을 찾아봐!'],
      ['What size do you want?', 'Medium, please.', ['Five dollars, please.', 'Blue, please.', 'Yes, I do.', 'I like it.'], 'size는 크기라는 뜻이야. 크기를 말한 대답을 찾아봐!'],
      ['Can I try them on?', 'Sure. Go ahead.', ["It's 10 dollars.", 'No, I am not.', 'Nice to meet you.', 'I have a fever.'], '입어 봐도 되는지 묻고 있어. 허락하는 말을 찾아봐!'],
      ['Here you are.', 'Thank you.', ['You should rest.', "It's my birthday.", 'Turn left.', 'Yes, I do.'], '물건을 건네받을 때 하는 말을 떠올려 봐!'],
    ],
    // 가격표를 보고 대답 고르기
    replyX: () => {
      const it = priceItem(), n = R(2, 99), ans = `${it.pron} ${n} dollars.`;
      const other = uniq([n + 10, n > 12 ? n - 10 : n + 20, n % 10 && n > 9 ? (n % 10) * 10 + Math.floor(n / 10) : n + 5]).map(Number).filter((x) => x !== n && x >= 2);
      const wrongs = [...other.slice(0, 2).map((x) => `${it.pron} ${x} dollars.`), `${it.pron} ${n} dollar.`, it.many ? 'Yes, they are.' : 'Yes, it is.'];
      return Q(REPLY_Q, [ans, ...pickN(wrongs, 3)], ans, '가격표의 숫자를 확인하고, 값 뒤에 붙는 꼬리도 살펴봐!', { p: `A: ${it.ask} (가격표 ${n}달러)` });
    },
    blanks: [
      ["A: How ___ is this cap? / B: It's 10 dollars.", 'much', ['many', 'old', 'often'], '값을 물을 때 쓰는 표현을 떠올려 봐!'],
      ["A: How much are ___ shoes? / B: They're 25 dollars.", 'these', ['this', 'that', 'it'], '신발은 두 짝이 한 켤레야. 여럿을 가리키는 말을 골라 봐!'],
      ['A: How much is this jacket? / B: ___ 40 dollars.', "It's", ["They're", "I'm", "You're"], '재킷은 하나야. 하나를 가리키는 말을 골라 봐!'],
      ["A: This bag is 90 dollars. / B: Oh, it's too ___. I don't have much money.", 'expensive', ['cheap', 'free', 'easy'], '돈이 많지 않다고 했지? 가방 값이 어떻다는 말일지 생각해 봐!'],
      ['A: Can I ___ you? / B: Yes, please. I want a T-shirt.', 'help', ['helps', 'see', 'meet'], '가게 점원이 손님에게 처음 하는 말을 떠올려 봐!'],
      ["A: I'll ___ them. / B: Thank you. Here you are.", 'take', ['took', 'takes', 'taking'], "I'll 뒤에는 동사의 원래 모양이 와!"],
    ],
    // this · these 를 보고 is · are 고르기
    blankX: () => {
      const it = priceItem(), n = R(2, 99), ans = it.many ? 'are' : 'is';
      return Q(BLANK_Q, ['is', 'are', 'am', 'do'], ans, 'this는 하나, these는 여럿을 가리켜. 그에 맞는 be동사를 골라 봐!', { p: `A: How much ___ ${it.many ? 'these' : 'this'} ${it.en}? / B: ${it.pron} ${n} dollars.` });
    },
    order: [
      ['How much is this cap?', '이 모자는 얼마예요'], ['How much are the pants?', '그 바지는 얼마예요'], ['They are ten dollars.', '그것들은 10달러예요'],
      ['I want a blue shirt.', '나는 파란 셔츠를 원해요'], ['Can I try it on?', '그거 입어 봐도 돼요', ['Can I try on it?']], ['This jacket is too big.', '이 재킷은 너무 커요'],
    ],
    reads: [
      ['Mina goes to a store with her mom. She wants new shoes. The white shoes are 30 dollars. The black shoes are 25 dollars. She buys the white shoes.', [
        ['흰 신발은 얼마일까요?', '30달러', ['25달러', '13달러', '35달러'], 'white shoes가 나오는 문장을 찾아봐!'],
        ['미나가 산 것은 무엇일까요?', '흰 신발', ['검은 신발', '흰 양말', '검은 모자'], '마지막 문장의 buys 뒤를 읽어 봐!'],
        ['검은 신발은 얼마일까요?', '25달러', ['30달러', '52달러', '20달러'], 'black shoes가 나오는 문장을 찾아봐!'],
      ]],
      ["A: How much is this cap? / B: It's 12 dollars. / A: How much are these gloves? / B: They're 9 dollars. / A: I'll take both.", [
        ['모자의 가격은 얼마일까요?', '12달러', ['9달러', '20달러', '21달러'], 'cap을 묻는 말 바로 다음 대답을 읽어 봐!'],
        ['A가 사려는 것은 무엇일까요?', '모자와 장갑', ['모자만', '장갑만', '신발과 양말'], "마지막 문장의 both는 '둘 다'라는 뜻이야!"],
        ['A가 내야 할 돈은 모두 얼마일까요?', '21달러', ['12달러', '9달러', '3달러'], '모자 값과 장갑 값을 더해 봐!'],
      ]],
      ['There is a big sale at the market. Socks are 2 dollars. T-shirts are 8 dollars. Caps are 6 dollars. Everything is cheap today!', [
        ['티셔츠는 얼마일까요?', '8달러', ['2달러', '6달러', '18달러'], 'T-shirts가 나오는 문장을 찾아봐!'],
        ['세 물건 가운데 가장 싼 것은 무엇일까요?', '양말', ['티셔츠', '모자', '모두 같다'], '세 가지 물건의 값을 비교해 봐!'],
      ]],
    ],
    qs: [
      { q: '빈칸에 알맞은 말은 무엇일까요? How much ___ these shoes?', ch: ['are', 'is', 'am', 'do'], a: 'are', h: 'these는 여럿을 가리키는 말이야. 여럿일 때 쓰는 be동사를 골라 봐!', tag: 'blank' },
      { q: "영어 'fifty', 숫자로 얼마일까요?", ch: ['50', '15', '5', '500'], a: '50', h: '끝이 -ty로 끝나면 십의 자리 수야!', tag: 'spelling' },
      { p: 'A: How much is this skirt?', q: REPLY_Q, ch: ["It's 20 dollars.", "They're 20 dollars.", "It's red.", 'Yes, it is.'], a: "It's 20 dollars.", h: '치마는 하나야. 값을 말하면서 하나를 가리키는 말을 쓴 것을 찾아봐!', tag: 'reply' },
    ],
    hunt: [
      ["'양말'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'socks', ['shoes', 'shirt', 'skirt']],
      ['숫자 15를 영어로 쓴 팻말을 든 몬스터를 찾아라!', 'fifteen', ['fifty', 'five', 'fiveteen']],
      ["'값이 비싼'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'expensive', ['cheap', 'excellent', 'exciting']],
    ],
    pairs: [['shirt', '셔츠'], ['pants', '바지'], ['socks', '양말'], ['shoes', '신발'], ['cap', '모자'], ['skirt', '치마'], ['gloves', '장갑']], pairRel: '옷 이름과 뜻',
  });

  /* =====================================================================
     1학기 6단원 · 이유 말하기 (Why ~? · Because ~.)
     ===================================================================== */
  // [기분, 동사원형, 과거형, -s, 틀린 과거형, 뒷말, 우리말 뜻]
  const REASONS = [
    ['happy', 'win', 'won', 'wins', 'winned', 'the game', '경기에서 이겼기'], ['sad', 'lose', 'lost', 'loses', 'losed', 'my dog', '강아지를 잃어버렸기'],
    ['happy', 'get', 'got', 'gets', 'getted', 'a gift', '선물을 받았기'], ['tired', 'run', 'ran', 'runs', 'runned', 'a lot', '많이 달렸기'],
    ['excited', 'see', 'saw', 'sees', 'seed', 'a movie star', '영화배우를 봤기'], ['sad', 'break', 'broke', 'breaks', 'breaked', 'my phone', '휴대폰을 망가뜨렸기'],
    ['tired', 'study', 'studied', 'studies', 'studyed', 'until late', '늦게까지 공부했기'], ['happy', 'eat', 'ate', 'eats', 'eated', 'pizza', '피자를 먹었기'],
    ['proud', 'make', 'made', 'makes', 'maked', 'a robot', '로봇을 만들었기'], ['tired', 'swim', 'swam', 'swims', 'swimmed', 'a lot', '수영을 많이 했기'],
  ];
  unit('6-eng-1-6', {
    title: '이유 말하기',
    sc: [
      ['이유를 물을 땐 Why를 써. Why are you happy? 너는 왜 기분이 좋아?', { t: 'word', text: 'Why are you happy?', sub: '😊 너는 왜 기분이 좋아?' }],
      ['대답은 Because로 시작해. Because I won the game. 경기에서 이겼기 때문이야.', { t: 'word', text: 'Because I won the game.', sub: '🏆 경기에서 이겼기 때문이야.' }],
      ['기분을 나타내는 말도 알아 두자. happy 기쁜, sad 슬픈, angry 화난, tired 피곤한, excited 신난, worried 걱정되는!', { t: 'list', items: ['😊 happy', '😢 sad', '😠 angry', '😫 tired', '🤩 excited', '😟 worried'] }],
      ['이유는 이미 일어난 일인 경우가 많아서 과거형을 자주 써. win은 won, lose는 lost, get은 got!', { t: 'list', items: ['win · won', 'lose · lost', 'get · got', 'run · ran'] }],
      ['Why로 물으면 Because로! 이유가 기분에 어울리는지 꼭 생각해 봐.', { t: 'pair', l: 'Why are you sad?', r: 'Because I lost my dog.' }],
    ],
    vocabLabel: '기분과 이유 낱말',
    vocab: [['happy', '기쁜'], ['sad', '슬픈'], ['angry', '화난'], ['tired', '피곤한'], ['excited', '신난'], ['worried', '걱정되는'], ['proud', '자랑스러운'], ['bored', '지루한'], ['scared', '겁먹은'], ['because', '왜냐하면'], ['win', '이기다'], ['late', '늦은']],
    spell: ['happy', 'angry', 'tired', 'excited', 'worried', 'proud', 'bored', 'scared', 'because'],
    replyHint: 'Why는 이유를 묻는 말이야. A가 말한 기분에 어울리는 이유를 말한 대답을 찾아봐!',
    replies: [
      ['Why are you happy?', 'Because I won the game.', ['Because I lost my bag.', 'Yes, I am happy.', "I'm in the sixth grade.", 'It is 10 dollars.']],
      ['Why are you sad?', 'Because my dog is sick.', ['Because I got a gift.', 'Yes, I am.', 'I like dogs.', 'It is sunny.']],
      ['Why are you tired?', 'Because I ran a lot.', ['Because I slept well.', 'Yes, I do.', "It's my hobby.", 'I am twelve.']],
      ['Why are you so excited?', 'Because today is Friday.', ['Because I have a cold.', 'Because I lost my cap.', 'Yes, I am excited.', "It's 10 dollars."]],
      ['Why are you angry?', 'Because he broke my toy.', ['Because he helped me.', 'I like toys.', 'Yes, he is.', 'Twice a week.']],
      ['Why are you late?', 'Because I got up late.', ['Because I came early.', 'I am in Class 2.', 'Yes, I am late.', 'It is on Monday.']],
      ['Why do you like summer?', 'Because I can swim.', ['Because it is cold.', 'Yes, I like it.', 'I like winter.', 'It is in July.']],
      ['Why are you worried?', 'I have a test tomorrow.', ['I won a prize.', 'Yes, I am.', 'It is my bag.', 'Because I am happy.']],
    ],
    blanks: [
      ['A: ___ are you happy? / B: Because I got a new bike.', 'Why', ['When', 'Where', 'Who'], 'Because로 대답했지? 이유를 묻는 의문사를 떠올려 봐!'],
      ['A: Why are you sad? / B: ___ I lost my cap.', 'Because', ['So', 'But', 'And'], '이유를 말할 때 문장 맨 앞에 쓰는 말을 떠올려 봐!'],
      ["A: Why are you so ___? / B: Because I didn't sleep well.", 'tired', ['happy', 'excited', 'proud'], '잠을 잘 못 자면 어떤 기분이 들지 떠올려 봐!'],
      ['A: Why are you ___? / B: Because I won first prize!', 'happy', ['sad', 'angry', 'worried'], '일등 상을 받으면 어떤 기분일까?'],
      ['A: Why are you ___? / B: Because my brother broke my robot.', 'angry', ['happy', 'proud', 'excited'], '아끼는 장난감이 망가지면 어떤 기분일까?'],
      ['A: Why do you like spring? / B: Because I can see ___ flowers.', 'beautiful', ['angry', 'tired', 'worried'], '꽃을 꾸며 줄 알맞은 말을 골라 봐!'],
    ],
    // Because 뒤 과거형 고르기
    blankX: () => {
      const [feel, base, past, s, bad, obj, ko] = pick(REASONS);
      return Q(`${BLANK_Q} (뜻: ${ko} 때문이야.)`, [past, base, s, bad], past, '뜻을 보면 이미 지난 일이야. 지난 일을 나타내는 동사 모양을 골라 봐. 규칙대로 -ed가 붙지 않는 동사도 있어!', { p: `A: Why are you ${feel}? / B: Because I ___ ${obj}.` });
    },
    order: [
      ['Why are you happy?', '너는 왜 기분이 좋니'], ['Because I won the game.', '경기에서 이겼기 때문이야'], ['Why are you so tired?', '너는 왜 그렇게 피곤하니'],
      ['I lost my favorite cap.', '나는 가장 좋아하는 모자를 잃어버렸어'], ['Because I have a cold.', '감기에 걸렸기 때문이야'], ['Why do you like summer?', '너는 왜 여름을 좋아하니'],
    ],
    reads: [
      ['Today, Jiwoo is very happy. Her team won the soccer game. She scored two goals! Her coach said, "Good job, Jiwoo!"', [
        ['지우가 기쁜 까닭은 무엇일까요?', '팀이 축구 경기에서 이겨서', ['생일 선물을 받아서', '새 신발을 사서', '시험을 잘 봐서'], '두 번째 문장을 천천히 읽어 봐!'],
        ['지우는 골을 몇 개 넣었을까요?', '2개', ['1개', '3개', '4개'], 'scored 뒤에 오는 수를 찾아봐!'],
      ]],
      ["Junho is sad today. He lost his new cap in the park. He looked for it for an hour, but he couldn't find it.", [
        ['준호가 슬픈 까닭은 무엇일까요?', '새 모자를 잃어버려서', ['감기에 걸려서', '경기에서 져서', '숙제를 못 해서'], 'lost가 나오는 문장을 찾아봐!'],
        ['준호는 어디에서 모자를 잃어버렸을까요?', '공원', ['학교', '가게', '버스'], '두 번째 문장의 in the 뒤에 오는 장소를 찾아봐!'],
        ['준호는 모자를 얼마 동안 찾았을까요?', '한 시간', ['두 시간', '십 분', '하루'], 'looked for it 뒤를 읽어 봐!'],
      ]],
      ['A: Why are you so tired, Mina? / B: Because I went to bed late. I watched a movie. / A: You should go to bed early tonight.', [
        ['미나가 피곤한 까닭은 무엇일까요?', '늦게 잠자리에 들어서', ['일찍 일어나서', '많이 달려서', '감기에 걸려서'], 'Because로 시작하는 문장을 읽어 봐!'],
        ['미나가 늦게까지 한 일은 무엇일까요?', '영화 보기', ['책 읽기', '숙제하기', '게임하기'], 'watched 뒤에 오는 낱말을 살펴봐!'],
      ]],
    ],
    qs: [
      { p: 'A: Why are you happy?', q: REPLY_Q, ch: ['Because I won the game.', 'Because I lost my bag.', 'Yes, I am.', 'I am in Class 3.'], a: 'Because I won the game.', h: '기쁜 이유로 어울리는 일을 찾아봐!', tag: 'reply' },
      { q: "'Why'는 무엇을 물을 때 쓰는 말일까요?", ch: ['이유', '장소', '시간', '사람'], a: '이유', h: 'Because로 대답하는 질문이야. Because는 왜냐하면이라는 뜻이지!' },
      { q: "영어 'excited', 우리말 뜻은 무엇일까요?", ch: ['신난', '피곤한', '지루한', '화난'], a: '신난', h: '소풍 가기 전날 밤 두근두근한 기분을 떠올려 봐!' },
    ],
    hunt: [
      ['이유를 묻는 의문사 팻말을 든 몬스터를 찾아라!', 'Why', ['When', 'Where', 'Who']],
      ["'Why'로 물을 때 대답의 첫 낱말 팻말을 찾아라!", 'Because', ['So', 'But', 'Yes']],
      ["'피곤한'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'tired', ['tried', 'bored', 'scared']],
    ],
    pairs: [['happy', '기쁜'], ['sad', '슬픈'], ['angry', '화난'], ['tired', '피곤한'], ['excited', '신난'], ['worried', '걱정되는'], ['bored', '지루한']], pairRel: '기분 낱말과 뜻',
  });

  /* =====================================================================
     2학기 1단원 · 길 안내 (How can I get to ~? · Take bus number ~. · Go straight.)
     ===================================================================== */
  const PLACES = ['museum', 'library', 'zoo', 'hospital', 'science museum', 'post office', 'stadium'];
  const STOPS = [['City Hall', '시청'], ['Seoul Station', '서울역'], ['the park', '공원'], ['the market', '시장'], ['the bank', '은행']];
  unit('6-eng-2-1', {
    title: '길 안내',
    sc: [
      ['어떤 곳에 가는 방법을 물을 땐 How can I get to 다음에 장소를 말해. How can I get to the museum?', { t: 'word', text: 'How can I get to the museum?', sub: '🏛️ 박물관에 어떻게 가나요?' }],
      ['탈것을 알려 줄 땐 Take를 써. Take bus number 7. 7번 버스를 타세요.', { t: 'word', text: 'Take bus number 7.', sub: '🚌 7번 버스를 타세요.' }],
      ['걸어가는 길은 Go straight, Turn left, Turn right로 알려 줘.', { t: 'list', items: ['⬆️ Go straight. 곧장 가세요', '⬅️ Turn left. 왼쪽으로 도세요', '➡️ Turn right. 오른쪽으로 도세요'] }],
      ['내릴 곳은 Get off at 다음에 말해. Get off at City Hall. 시청에서 내리세요.', { t: 'word', text: 'Get off at City Hall.', sub: '시청에서 내리세요.' }],
      ['장소 이름도 익혀 두자. museum 박물관, library 도서관, hospital 병원, post office 우체국!', { t: 'list', items: ['🏛️ museum', '📚 library', '🏥 hospital', '🏤 post office', '🚉 station'] }],
    ],
    vocabLabel: '장소와 교통 낱말',
    vocab: [['museum', '박물관'], ['library', '도서관'], ['hospital', '병원'], ['post office', '우체국'], ['police station', '경찰서'], ['bus stop', '버스 정류장'], ['subway', '지하철'], ['station', '역'], ['bakery', '빵집'], ['straight', '곧장'], ['left', '왼쪽'], ['right', '오른쪽'], ['map', '지도']],
    spell: ['museum', 'library', 'hospital', 'subway', 'station', 'bakery', 'straight'],
    replyHint: 'A가 가는 방법을 묻는지, 장소가 어디인지 묻는지, 고맙다고 하는지 먼저 살펴봐!',
    replies: [
      ['How can I get to the museum?', 'Take bus number 7.', ["It's 7 dollars.", 'I like museums.', 'Yes, I can.', "It's May 7th."]],
      ['Excuse me. Where is the library?', 'Turn left at the corner.', ['Yes, it is a library.', 'I like reading.', 'You should rest.', "It's on Monday."]],
      ['Is the bank far from here?', "No, it's very close.", ['No, I am not.', 'Yes, I do.', 'Take some medicine.', "It's 3 dollars."]],
      ['How can I get to the zoo?', 'Take the subway.', ["It's a big zoo.", 'I like lions.', 'Yes, you can.', 'Nice to meet you.']],
      ['Where should I get off?', 'Get off at City Hall.', ['Get on the bus.', "It's 2 o'clock.", 'You should rest.', 'Yes, you should.'], 'get off는 내린다는 뜻이야. 내릴 곳을 알려 준 대답을 찾아봐!'],
      ['Thank you for your help.', "You're welcome.", ['Take bus number 3.', 'Turn right.', 'Yes, I can.', 'Go straight.'], '고맙다는 말을 들었을 때 하는 대답을 떠올려 봐!'],
      ['How long does it take?', 'About 10 minutes.', ['About 10 dollars.', 'Take bus number 10.', 'Yes, it is.', 'Turn left.'], 'How long은 시간이 얼마나 걸리는지 묻는 말이야!'],
    ],
    // 버스 번호를 알려 주는 말 고르기
    replyX: () => {
      const n = R(2, 99), place = pick(PLACES), ans = `Take bus number ${n}.`;
      const n2 = n % 10 && n > 9 && n % 10 !== Math.floor(n / 10) ? (n % 10) * 10 + Math.floor(n / 10) : n + 10;
      return Q(`${n}번 버스를 타라고 알려 주려고 해요. ${REPLY_Q}`, [ans, `Take bus number ${n2}.`, `Take subway line ${n}.`, `Get off bus number ${n}.`], ans, 'Take는 탈것을 탈 때, Get off는 내릴 때 써. 버스 번호도 꼭 확인해 봐!', { p: `A: How can I get to the ${place}?` });
    },
    blanks: [
      ['A: How can I ___ to the museum? / B: Take bus number 5.', 'get', ['got', 'gets', 'make'], 'can 뒤에는 동사의 원래 모양이 와. 어떤 곳에 도착한다는 뜻의 낱말을 떠올려 봐!'],
      ['A: How can I get to the library? / B: ___ bus number 3.', 'Take', ['Make', 'Turn', 'Give'], '버스를 탈 때 쓰는 동사를 떠올려 봐!'],
      ['A: Excuse me. Is there a bank near here? / B: Yes. Go ___ one block.', 'straight', ['street', 'strong', 'start'], '곧장 앞으로 가라고 할 때 쓰는 낱말이야. 철자가 비슷한 낱말에 속지 마!'],
      ['A: Where should I get off? / B: Get ___ at Seoul Station.', 'off', ['on', 'up', 'in'], '버스에서 내린다고 말할 때 쓰는 표현이야!'],
      ['A: How can I get to the hospital? / B: Take the ___. Get off at Gangnam Station.', 'subway', ['plane', 'ship', 'bike'], '역에서 타고 내리는 탈것을 떠올려 봐!'],
      ["A: Is the museum far? / B: No, it's not. You can ___ there.", 'walk', ['fly', 'swim', 'sail'], '멀지 않다고 했어. 발로 갈 수 있겠지?'],
    ],
    // 내리는 곳 말하기 (get off)
    blankX: () => {
      const n = R(2, 99), place = pick(PLACES), [stop, ko] = pick(STOPS);
      return Q(`${BLANK_Q} (뜻: ${ko}에서 내리세요.)`, ['off', 'on', 'up', 'in'], 'off', '버스에서 내린다는 뜻이 되도록 get과 짝을 이루는 낱말을 떠올려 봐!', { p: `A: How can I get to the ${place}? / B: Take bus number ${n}. Get ___ at ${stop}.` });
    },
    order: [
      ['How can I get there?', '거기에 어떻게 가나요'], ['Take bus number 7.', '7번 버스를 타세요', ['Take number 7 bus.']], ['Turn left at the bank.', '은행에서 왼쪽으로 도세요', ['Turn at the bank left.']],
      ['Get off at City Hall.', '시청에서 내리세요'], ['Go straight one block.', '한 블록 곧장 가세요', ['Go one block straight.']], ['Where is the library?', '도서관은 어디에 있나요'],
    ],
    reads: [
      ['A: Excuse me. How can I get to the science museum? / B: Take bus number 25. Get off at City Hall. / A: Thank you very much.', [
        ['과학관에 가려면 몇 번 버스를 타야 할까요?', '25번', ['52번', '15번', '20번'], 'Take bus number 뒤의 수를 찾아봐!'],
        ['어디에서 내려야 할까요?', '시청', ['과학관', '서울역', '도서관'], 'Get off at 뒤를 읽어 봐!'],
      ]],
      ['My school is near my house. I walk to school every day. I go straight for two blocks and turn right. My school is next to a big park.', [
        ['글쓴이는 학교에 어떻게 갈까요?', '걸어서', ['버스로', '지하철로', '자전거로'], '두 번째 문장의 첫 동사를 살펴봐!'],
        ['글쓴이는 몇 블록을 곧장 갈까요?', '2블록', ['1블록', '3블록', '4블록'], 'go straight 뒤에 나오는 수를 찾아봐!'],
        ['학교는 무엇 옆에 있을까요?', '큰 공원', ['우체국', '도서관', '병원'], 'next to 뒤를 읽어 봐!'],
      ]],
      ['Tom wants to go to the library. It is far from his house. He takes the subway. He gets off at Seoul Station. Then he walks for five minutes.', [
        ['톰이 가려는 곳은 어디일까요?', '도서관', ['박물관', '병원', '우체국'], 'wants to go to 뒤를 읽어 봐!'],
        ['톰이 타는 탈것은 무엇일까요?', '지하철', ['버스', '택시', '자전거'], 'takes 뒤에 오는 낱말을 찾아봐!'],
        ['톰은 지하철에서 내린 뒤 얼마 동안 걸을까요?', '5분', ['10분', '15분', '50분'], '마지막 문장의 수를 찾아봐!'],
      ]],
    ],
    qs: [
      { p: 'A: How can I get to the museum?', q: REPLY_Q, ch: ['Take bus number 7.', 'I like the museum.', "It's 7 dollars.", 'Yes, you are.'], a: 'Take bus number 7.', h: 'How can I get to는 가는 방법을 묻는 말이야. 탈것을 알려 준 대답을 찾아봐!', tag: 'reply' },
      { q: "'Turn left.'의 뜻은 무엇일까요?", ch: ['왼쪽으로 도세요.', '오른쪽으로 도세요.', '곧장 가세요.', '여기서 내리세요.'], a: '왼쪽으로 도세요.', h: 'turn은 돌다, left는 왼쪽이라는 뜻이야!' },
      { q: "'도서관'을 뜻하는 영어 표현은 무엇일까요?", ch: ['library', 'museum', 'hospital', 'bakery'], a: 'library', h: '책을 빌리는 곳이야. l로 시작해!' },
    ],
    hunt: [
      ["'박물관'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'museum', ['music', 'library', 'mountain']],
      ["'내리다'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'get off', ['get on', 'take', 'turn']],
      ["'오른쪽'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'right', ['left', 'write', 'light']],
    ],
    pairs: [['museum', '박물관'], ['library', '도서관'], ['hospital', '병원'], ['post office', '우체국'], ['bus stop', '버스 정류장'], ['subway', '지하철'], ['bakery', '빵집']], pairRel: '장소·교통 낱말과 뜻',
  });

  /* =====================================================================
     2학기 2단원 · 비교하기 (비교급 -er · more ~ · than)
     ===================================================================== */
  const COMP = [
    ['tall', 'taller'], ['short', 'shorter'], ['fast', 'faster'], ['slow', 'slower'], ['strong', 'stronger'], ['long', 'longer'], ['old', 'older'],
    ['young', 'younger'], ['small', 'smaller'], ['high', 'higher'], ['cold', 'colder'], ['big', 'bigger'], ['hot', 'hotter'], ['thin', 'thinner'],
    ['wet', 'wetter'], ['large', 'larger'], ['nice', 'nicer'], ['cute', 'cuter'], ['wise', 'wiser'], ['happy', 'happier'], ['heavy', 'heavier'],
    ['easy', 'easier'], ['busy', 'busier'], ['pretty', 'prettier'], ['funny', 'funnier'], ['early', 'earlier'], ['beautiful', 'more beautiful'],
    ['expensive', 'more expensive'], ['popular', 'more popular'], ['interesting', 'more interesting'], ['difficult', 'more difficult'],
    ['famous', 'more famous'], ['good', 'better'], ['bad', 'worse'],
  ];
  const compOf = (adj) => COMP.find((x) => x[0] === adj)[1];
  // 비교급 오답과 힌트 (최상급, 규칙을 잘못 쓴 모양)
  function compWrong(adj, comp) {
    if (comp.startsWith('more ')) return { sup: `most ${adj}`, w: [`${adj}er`, `most ${adj}`, `more ${adj}er`], h: '긴 낱말은 끝에 꼬리를 붙이지 않고 앞에 낱말 하나를 더 써!' };
    if (adj === 'good') return { sup: 'best', w: ['gooder', 'best', 'more good'], h: '이 낱말은 비교할 때 모양이 완전히 바뀌어!' };
    if (adj === 'bad') return { sup: 'worst', w: ['badder', 'worst', 'more bad'], h: '이 낱말은 비교할 때 모양이 완전히 바뀌어!' };
    const sup = comp.replace(/er$/, 'est');
    if (adj.endsWith('y')) return { sup, w: [`${adj}er`, sup, `${adj.slice(0, -1)}er`], h: 'y로 끝나는 낱말은 y를 다른 글자로 바꾸고 꼬리를 붙여!' };
    if (comp === `${adj}${adj.slice(-1)}er`) return { sup, w: [`${adj}er`, sup, `more ${adj}`], h: '짧은 모음 하나 뒤에 자음 하나로 끝나는 낱말이야. 끝 자음을 어떻게 할지 떠올려 봐!' };
    if (adj.endsWith('e')) return { sup, w: [`${adj}er`, sup, `more ${adj}`], h: 'e로 끝나는 낱말은 꼬리를 붙일 때 글자 하나를 덜 써!' };
    return { sup, w: [`${adj}${adj.slice(-1)}er`, sup, `more ${adj}`], h: '이 낱말은 끝에 비교하는 꼬리를 그대로 붙이면 돼!' };
  }
  // [주어, 형용사, 비교 대상] — 사실에 맞는 비교 문장
  const FACTS = [
    ['A cheetah', 'fast', 'a horse'], ['An elephant', 'big', 'a mouse'], ['A giraffe', 'tall', 'a zebra'], ['A turtle', 'slow', 'a rabbit'],
    ['Summer', 'hot', 'winter'], ['A rock', 'heavy', 'a feather'], ['The sun', 'big', 'the moon'], ['A whale', 'large', 'a dolphin'],
    ['A diamond', 'expensive', 'a pencil'], ['A tiger', 'strong', 'a cat'], ['Ice', 'cold', 'water'], ['A baby', 'young', 'a grandpa'],
  ];
  const KIDS = ['Amy', 'Tom', 'Ben', 'Sam', 'Mia', 'Jun'];
  unit('6-eng-2-2', {
    title: '비교하기',
    sc: [
      ["둘을 비교할 땐 형용사 끝에 -er 꼬리를 붙이고 than을 써. I'm taller than you. 나는 너보다 키가 커.", { t: 'word', text: "I'm taller than you.", sub: '📏 나는 너보다 키가 커.' }],
      ['A cheetah is faster than a horse. 치타는 말보다 빨라. fast에 -er을 붙여서 faster!', { t: 'word', text: 'fast + er = faster', sub: '🐆 치타가 🐎 말보다 빨라' }],
      ['짧은 모음 하나 뒤에 자음 하나로 끝나면 자음을 한 번 더! big은 bigger, hot은 hotter. y로 끝나면 y를 i로 바꿔서 happy는 happier!', { t: 'list', items: ['big · bigger', 'hot · hotter', 'happy · happier', 'easy · easier'] }],
      ['긴 낱말은 앞에 more를 붙여. beautiful은 more beautiful, expensive는 more expensive!', { t: 'list', items: ['more beautiful', 'more expensive', 'more popular'] }],
      ['모양이 완전히 바뀌는 낱말도 있어. good은 better, bad는 worse!', { t: 'pair', l: 'good · better', r: 'bad · worse' }],
    ],
    vocabLabel: '비교에 쓰는 형용사',
    vocab: [['tall', '키가 큰'], ['short', '키가 작은'], ['fast', '빠른'], ['slow', '느린'], ['heavy', '무거운'], ['light', '가벼운'], ['strong', '힘이 센'], ['old', '나이가 많은'], ['young', '어린'], ['beautiful', '아름다운'], ['expensive', '비싼'], ['popular', '인기 있는'], ['smart', '똑똑한']],
    spellLabel: '비교급 만들기',
    spellX: () => {
      const [adj, comp] = pick(COMP), { w, h } = compWrong(adj, comp);
      return Q(`'${adj}'의 비교급(더 ~한 모양)은 무엇일까요?`, [comp, ...w], comp, h);
    },
    replyHint: '두 가지를 비교하는 질문이야. 실제로 어느 쪽이 더 그런지 떠올리고, 비교하는 모양이 바른지도 살펴봐!',
    replies: [
      ['Who is taller, you or your brother?', 'My brother is taller.', ['Yes, he is tall.', 'I like my brother.', 'He is in Class 2.', 'No, I am not.']],
      ['Which is bigger, a cat or a tiger?', 'A tiger is bigger.', ['A cat is bigger.', 'Yes, it is big.', 'I like cats.', 'It is 5 dollars.']],
      ['Which is faster, a bike or a car?', 'A car is faster.', ['A bike is faster.', 'Yes, it is fast.', 'I have a bike.', 'Take the bus.']],
      ['Is a horse faster than a turtle?', 'Yes, it is.', ["No, it isn't.", 'Yes, I am.', "No, I don't.", 'Yes, it does.']],
      ['Which is heavier, a feather or a book?', 'A book is heavier.', ['A feather is heavier.', 'A book is heavy than.', 'I like books.', 'Yes, it is.']],
      ['Which is more expensive, a car or a pen?', 'A car is more expensive.', ['A pen is more expensive.', 'A car is expensiver.', 'I want a car.', 'Yes, it is.']],
    ],
    // 키·나이 정보를 보고 비교하는 대답 고르기
    replyX: () => {
      const [A, B] = pickN(KIDS, 2), age = R(0, 1), rnd = () => (age ? R(9, 14) : R(130, 165));
      const a = rnd(); let b = rnd();
      while (b === a) b = rnd();
      const big = a > b ? A : B, small = a > b ? B : A;
      const [up, down, upB, downB] = age ? ['older', 'younger', 'old', 'young'] : ['taller', 'shorter', 'tall', 'short'];
      const KAGE = { 9: '아홉', 10: '열', 11: '열한', 12: '열두', 13: '열세', 14: '열네' };
      const intro = age ? `${A}의 나이는 ${KAGE[a]} 살, ${B}의 나이는 ${KAGE[b]} 살이에요.` : `${A}의 키는 ${a}센티미터, ${B}의 키는 ${b}센티미터예요.`;
      const askUp = R(0, 1), word = askUp ? up : down;
      const ans = askUp ? `${big} is ${up} than ${small}.` : `${small} is ${down} than ${big}.`;
      const wrongs = askUp
        ? [`${small} is ${up} than ${big}.`, `${big} is ${down} than ${small}.`, `${big} is ${upB} than ${small}.`]
        : [`${big} is ${down} than ${small}.`, `${small} is ${up} than ${big}.`, `${small} is ${downB} than ${big}.`];
      return Q(`${intro} ${REPLY_Q}`, [ans, ...wrongs], ans, '두 사람의 수를 먼저 비교해서 누가 더 큰지 정한 다음, 문장을 끝까지 꼼꼼히 읽어 봐!', { p: `A: Who is ${word}, ${A} or ${B}?` });
    },
    blanks: [
      ['A: Who is taller, you or Jiho? / B: Jiho is ___ than me.', 'taller', ['tall', 'tallest', 'more tall'], 'than 앞에는 비교할 때 쓰는 모양이 와!'],
      ['A: My bag is heavy. / B: My bag is ___ than yours.', 'heavier', ['heavy', 'heavyer', 'heaviest'], 'y로 끝나는 낱말에 비교하는 꼬리를 붙이는 방법을 떠올려 봐!'],
      ['A: This book is interesting. / B: Yes, but that book is ___ interesting.', 'more', ['most', 'many', 'much'], 'interesting처럼 긴 낱말 앞에 붙여 비교하는 말을 떠올려 봐!'],
      ['A: Which is bigger, the sun or the moon? / B: The ___ is bigger.', 'sun', ['moon', 'star', 'cloud'], '하늘에서 보이는 둘의 실제 크기를 떠올려 봐!'],
      ['A: Is your sister older than you? / B: No. She is ___ than me.', 'younger', ['older', 'young', 'youngest'], 'No라고 했으니 나이가 많은 것과 반대야!'],
      ['A: Do you like this cap? / B: Yes, but that cap is ___ than this one.', 'better', ['gooder', 'more good', 'best'], 'good을 비교할 때는 모양이 완전히 바뀌어!'],
    ],
    // 사실에 맞는 비교 문장의 빈칸 (비교급 모양 고르기)
    blankX: () => {
      const [s, adj, o] = pick(FACTS), comp = compOf(adj), { sup } = compWrong(adj, comp);
      const extra = comp.startsWith('more ') ? `${adj}er` : `more ${adj}`;
      return Q(`빈칸에 알맞은 말은 무엇일까요? ${s} is ___ than ${o}.`, [comp, adj, sup, extra], comp, 'than이 있으면 둘을 비교하는 문장이야. 비교할 때 쓰는 모양을 골라 봐!');
    },
    order: [
      ["I'm taller than you.", '나는 너보다 키가 커'], ['My dog is bigger.', '내 개가 더 커'], ['Tom is faster than me.', '톰은 나보다 빨라'],
      ['This is more expensive.', '이것이 더 비싸'], ['He is stronger than me.', '그는 나보다 힘이 세'], ['Which one is bigger?', '어느 것이 더 크니'],
    ],
    reads: [
      ['Ben and Jun are classmates. Ben is 150 centimeters tall. Jun is 145 centimeters tall. So Ben is taller than Jun. But Jun is faster than Ben.', [
        ['벤과 준 가운데 키가 더 큰 사람은 누구일까요?', '벤', ['준', '둘 다 같다', '알 수 없다'], 'centimeters 앞의 수를 비교해 봐!'],
        ['준이 벤보다 더 잘하는 것은 무엇일까요?', '빨리 달리기', ['높이 뛰기', '노래하기', '수영하기'], 'But으로 시작하는 문장을 읽어 봐!'],
        ['준의 키는 몇 센티미터일까요?', '145센티미터', ['150센티미터', '140센티미터', '155센티미터'], 'Jun is 뒤에 나오는 수를 찾아봐!'],
      ]],
      ['An elephant and a mouse are friends. The elephant is bigger and stronger. The mouse is smaller, but it is very smart. It can go into small holes.', [
        ['코끼리에 대한 설명으로 알맞은 것은 무엇일까요?', '더 크고 힘이 세다', ['더 작다', '작은 구멍에 들어간다', '더 느리고 약하다'], '두 번째 문장을 천천히 읽어 봐!'],
        ['생쥐는 어떤 동물이라고 했을까요?', '아주 똑똑하다', ['아주 크다', '힘이 세다', '아주 느리다'], 'but 뒤에 오는 말을 살펴봐!'],
      ]],
      ['A: Which is more popular in your class, soccer or baseball? / B: Soccer is more popular. Fifteen students like soccer. Eight students like baseball.', [
        ['반에서 더 인기 있는 운동은 무엇일까요?', '축구', ['야구', '농구', '배구'], 'B의 첫 문장을 읽어 봐!'],
        ['야구를 좋아하는 학생은 몇 명일까요?', '8명', ['15명', '5명', '18명'], 'baseball이 나오는 마지막 문장의 수를 찾아봐!'],
      ]],
    ],
    qs: [
      { q: "'big'의 비교급(더 ~한 모양)은 무엇일까요?", ch: ['bigger', 'biger', 'more big', 'biggest'], a: 'bigger', h: '짧은 모음 하나 뒤에 자음 하나로 끝나면 끝 자음을 한 번 더 써!', tag: 'spelling' },
      { q: "'beautiful'의 비교급(더 ~한 모양)은 무엇일까요?", ch: ['more beautiful', 'beautifuler', 'most beautiful', 'beautifuller'], a: 'more beautiful', h: '긴 낱말은 끝에 꼬리를 붙이지 않고 앞에 낱말 하나를 더 써!', tag: 'spelling' },
      { q: "'A cheetah is faster than a horse.'의 뜻은 무엇일까요?", ch: ['치타는 말보다 빠르다.', '말은 치타보다 빠르다.', '치타는 가장 빠르다.', '치타와 말은 똑같이 빠르다.'], a: '치타는 말보다 빠르다.', h: 'than 뒤에 오는 것과 비교하고 있어. 누가 더 빠른지 살펴봐!' },
    ],
    hunt: [
      ["'happy'의 비교급 팻말을 든 몬스터를 찾아라!", 'happier', ['happyer', 'happiest', 'happer']],
      ["'hot'의 비교급 팻말을 든 몬스터를 찾아라!", 'hotter', ['hoter', 'hottest', 'more hot']],
      ["'good'의 비교급 팻말을 든 몬스터를 찾아라!", 'better', ['gooder', 'best', 'more good']],
    ],
    pairs: [['tall', 'taller'], ['big', 'bigger'], ['happy', 'happier'], ['fast', 'faster'], ['good', 'better'], ['heavy', 'heavier'], ['beautiful', 'more beautiful']], pairRel: '형용사와 비교급',
  });

  /* =====================================================================
     2학기 3단원 · 의견 묻고 말하기 (What do you think? · I think ~. · I agree.)
     ===================================================================== */
  unit('6-eng-2-3', {
    title: '의견 묻고 말하기',
    sc: [
      ['친구의 생각이 궁금하면 What do you think? 하고 물어봐. 너는 어떻게 생각해? 라는 뜻이야.', { t: 'word', text: 'What do you think?', sub: '🤔 너는 어떻게 생각해?' }],
      ["내 생각은 I think 다음에 말해. I think it's a good idea. 좋은 생각인 것 같아.", { t: 'word', text: "I think it's a good idea.", sub: '👍 좋은 생각인 것 같아.' }],
      ["생각이 같으면 I agree. 생각이 다르면 I don't agree. 하고 말해.", { t: 'pair', l: '🙆 I agree.', r: "🙅 I don't agree." }],
      ['친구와 생각이 같을 땐 I think so, too. 나도 그렇게 생각해! 라고 말할 수도 있어.', { t: 'word', text: 'I think so, too.', sub: '나도 그렇게 생각해.' }],
      ['생각을 말한 뒤 because로 까닭을 덧붙이면 더 좋아. I think reading is fun because I can learn new things.', { t: 'list', items: ['I think ...', 'because ...'] }],
    ],
    vocabLabel: '의견 낱말',
    vocab: [['think', '생각하다'], ['idea', '아이디어'], ['agree', '동의하다'], ['opinion', '의견'], ['important', '중요한'], ['useful', '쓸모 있는'], ['boring', '지루한'], ['interesting', '재미있는'], ['dangerous', '위험한'], ['safe', '안전한'], ['healthy', '건강에 좋은'], ['difficult', '어려운']],
    spell: ['think', 'agree', 'opinion', 'important', 'useful', 'boring', 'interesting', 'dangerous', 'healthy', 'difficult'],
    replyHint: 'What do you think는 생각을 묻는 말이야. 자기 생각이나 동의하는지를 알맞게 말한 대답을 찾아봐!',
    replies: [
      ['What do you think about my idea?', "I think it's great.", ['Yes, I do.', "It's on Monday.", "I'm in Class 2.", 'Take bus number 3.']],
      ["Let's clean the classroom together.", "That's a good idea.", ['No, I am not.', 'It is 5 dollars.', 'I have a cold.', "It's Tuesday."]],
      ['I think dogs are better pets than cats.', "I don't agree.", ['Yes, I am a dog.', 'It is my cat.', 'Turn left.', 'Nice to meet you.']],
      ['What do you think about this movie?', "I think it's boring.", ["I think it's Monday.", 'Yes, I do.', "It's 7 dollars.", 'Take the subway.']],
      ['Do you agree with me?', 'Yes, I agree.', ['Yes, I am.', "No, it isn't.", 'It is a good bag.', "No, I can't swim."], 'Do you agree로 물었으니 agree를 살려 대답한 것을 찾아봐!'],
      ['I think recycling is important.', 'I think so, too.', ['I think, too.', 'Yes, I think.', 'No, it does.', 'You should rest.'], '나도 그렇게 생각한다고 말하는 바른 표현을 찾아봐!'],
      ['What do you think of the school lunch?', "It's delicious.", ["It is 12 o'clock.", 'I have lunch.', 'Yes, I do.', 'At the cafeteria.']],
    ],
    blanks: [
      ["A: What do you ___ about my plan? / B: I think it's great.", 'think', ['thank', 'thing', 'thinks'], 'B의 대답 속에 같은 동사가 들어 있어!'],
      ['A: I think we should save water. / B: I ___ with you.', 'agree', ['think', 'agrees', 'like'], '상대방과 생각이 같다고 말하는 동사를 떠올려 봐!'],
      ["A: Do you like this song? / B: Yes. I think it's ___. I listen to it every day.", 'great', ['boring', 'terrible', 'bad'], '매일 듣는다고 했으니 좋은 뜻의 낱말을 골라 봐!'],
      ["A: I think playing games all night is fun. / B: I don't agree. I think it's ___ for your health.", 'bad', ['good', 'great', 'healthy'], '동의하지 않는다고 했지? 밤새 게임을 하면 건강에 어떨지 생각해 봐!'],
      ["A: What do you think about riding a bike without a helmet? / B: I think it's ___.", 'dangerous', ['safe', 'healthy', 'great'], '헬멧 없이 자전거를 타면 어떻게 될지 떠올려 봐!'],
      ["A: I think math is difficult. / B: I think ___, too. It's hard for me.", 'so', ['to', 'it', 'not'], '상대방과 같은 생각일 때 쓰는 짧은 낱말이야!'],
    ],
    order: [
      ['What do you think?', '너는 어떻게 생각하니'], ["I think it's great.", '나는 그것이 멋지다고 생각해'], ["I don't agree with you.", '나는 너와 생각이 달라'],
      ['I agree with you.', '나는 네 말에 동의해'], ['That is a good idea.', '그거 좋은 생각이야'], ['What is your opinion?', '너의 의견은 무엇이니'],
    ],
    reads: [
      ['Our class is planning a field trip. Mina says, "Let\'s go to the zoo." Junho says, "I think the science museum is better. We can learn many things there." Most students agree with Junho.', [
        ['미나가 가고 싶은 곳은 어디일까요?', '동물원', ['과학관', '박물관', '놀이공원'], 'Mina says 뒤를 읽어 봐!'],
        ['준호가 과학관이 더 좋다고 생각한 까닭은 무엇일까요?', '많은 것을 배울 수 있어서', ['동물을 볼 수 있어서', '가까워서', '입장료가 싸서'], 'We can으로 시작하는 문장을 읽어 봐!'],
        ['대부분의 학생은 누구의 의견에 동의할까요?', '준호', ['미나', '선생님', '아무도 없다'], '마지막 문장의 agree with 뒤를 살펴봐!'],
      ]],
      ["A: What do you think about school uniforms? / B: I think they are good. We don't have to choose clothes every morning. / A: I don't agree. I want to wear my own clothes.", [
        ['B는 교복에 대해 어떻게 생각할까요?', '좋다고 생각한다', ['싫다고 생각한다', '잘 모르겠다', '비싸다고 생각한다'], 'B가 처음 한 말을 살펴봐!'],
        ['A가 B의 의견에 동의하지 않는 까닭은 무엇일까요?', '자기 옷을 입고 싶어서', ['교복이 비싸서', '교복이 작아서', '아침에 바빠서'], 'A의 마지막 말에서 want to 뒤를 읽어 봐!'],
      ]],
      ['Sora thinks reading books is very useful. She says, "I can learn new words. I can also travel to new places in my mind." She reads two books every week.', [
        ['소라는 책 읽기를 어떻게 생각할까요?', '아주 쓸모 있다', ['아주 지루하다', '아주 어렵다', '위험하다'], '첫 문장의 very 뒤를 읽어 봐!'],
        ['소라는 일주일에 책을 몇 권 읽을까요?', '두 권', ['한 권', '세 권', '다섯 권'], '마지막 문장의 수를 찾아봐!'],
      ]],
    ],
    qs: [
      { q: "'I agree with you.'의 뜻은 무엇일까요?", ch: ['나는 네 말에 동의해.', '나는 너와 함께 갈게.', '나는 네가 좋아.', '나는 너를 몰라.'], a: '나는 네 말에 동의해.', h: 'agree는 생각이 같다는 뜻이야!' },
      { p: 'A: What do you think about my idea?', q: REPLY_Q, ch: ["I think it's great.", 'It is on Monday.', 'Yes, I am.', 'Take the bus.'], a: "I think it's great.", h: '생각을 묻고 있어. 자기 생각을 말한 대답을 찾아봐!', tag: 'reply' },
      { q: '빈칸에 알맞은 말은 무엇일까요? What do you ___?', ch: ['think', 'thank', 'thing', 'sink'], a: 'think', h: '상대방의 생각을 물을 때 쓰는 표현이야. 철자를 잘 봐!', tag: 'blank' },
    ],
    hunt: [
      ["'동의하다'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'agree', ['angry', 'again', 'age']],
      ["'의견'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'opinion', ['onion', 'option', 'open']],
      ["'위험한'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'dangerous', ['delicious', 'different', 'difficult']],
    ],
    pairs: [['think', '생각하다'], ['agree', '동의하다'], ['opinion', '의견'], ['important', '중요한'], ['dangerous', '위험한'], ['safe', '안전한'], ['boring', '지루한']], pairRel: '의견 낱말과 뜻',
  });

  /* =====================================================================
     2학기 4단원 · 얼마나 자주 (How often ~? · once · twice · three times a week)
     ===================================================================== */
  const NUMW = ['', 'one', 'two', 'three', 'four', 'five'];
  const KNUM = ['', '한', '두', '세', '네', '다섯'];
  const PER_KO = { week: '일주일에', month: '한 달에' };
  const freq = (n, per) => `${n === 1 ? 'Once' : n === 2 ? 'Twice' : `${NUMW[n][0].toUpperCase()}${NUMW[n].slice(1)} times`} a ${per}.`;
  // [How often do you ~?, 우리말 활동]
  const ACTS = [['exercise', '운동해요'], ['swim', '수영해요'], ['play soccer', '축구를 해요'], ['read comic books', '만화책을 읽어요'], ['clean your room', '방을 청소해요'], ['walk your dog', '개를 산책시켜요'], ['go to the library', '도서관에 가요'], ['practice the piano', '피아노를 연습해요'], ['visit your grandparents', '조부모님을 찾아뵈어요']];
  const I_ACTS = ['I swim', 'I play soccer', 'I clean my room', 'I visit my grandma', 'I walk my dog', 'I practice the piano', 'I go to the library', 'I bake cookies'];
  unit('6-eng-2-4', {
    title: '얼마나 자주',
    sc: [
      ['얼마나 자주 하는지 물을 땐 How often을 써. How often do you exercise? 너는 얼마나 자주 운동하니?', { t: 'word', text: 'How often do you exercise?', sub: '🏃 너는 얼마나 자주 운동하니?' }],
      ['한 번은 once, 두 번은 twice, 세 번부터는 three times, four times처럼 times를 붙여!', { t: 'list', items: ['한 번 once', '두 번 twice', '세 번 three times', '네 번 four times'] }],
      ['뒤에 a week를 붙이면 일주일에, a month를 붙이면 한 달에! Twice a week. 일주일에 두 번.', { t: 'pair', l: 'Twice a week.', r: 'Once a month.' }],
      ['날마다 하면 every day! I exercise every day. 나는 매일 운동해.', { t: 'word', text: 'every day', sub: '📅 매일' }],
      ['always, usually, often, sometimes, never 같은 말로도 얼마나 자주 하는지 말할 수 있어.', { t: 'list', items: ['always 항상', 'usually 대개', 'often 자주', 'sometimes 가끔', 'never 전혀 ~않다'] }],
    ],
    vocabLabel: '빈도 낱말',
    vocab: [['once', '한 번'], ['twice', '두 번'], ['always', '항상'], ['usually', '대개'], ['often', '자주'], ['sometimes', '가끔'], ['never', '전혀 ~않다'], ['exercise', '운동하다'], ['every day', '매일'], ['week', '일주일'], ['month', '한 달'], ['weekend', '주말']],
    spell: ['once', 'twice', 'always', 'usually', 'often', 'sometimes', 'never', 'exercise', 'weekend', 'month'],
    replyHint: 'How often은 얼마나 자주인지 묻는 말이야. 횟수나 빈도를 말한 대답을 찾아봐!',
    replies: [
      ['How often do you exercise?', 'Twice a week.', ['Two hours.', 'Yes, I do.', 'At the park.', 'I like exercise.']],
      ['How often do you read books?', 'Every day.', ['At the library.', 'Yes, I can.', 'Three books.', 'In the morning.']],
      ['How often do you eat fast food?', 'Once a month.', ['At home.', 'Yes, it is.', 'It is delicious.', 'Two hamburgers.']],
      ['Do you often play computer games?', "No, I don't. I'm busy.", ['No, I am not often.', 'Yes, it is a game.', 'At school.', 'Two games.'], 'Do you로 물었으니 대답에도 같은 동사를 써야 해!'],
      ['How often do you clean your room?', 'Three times a week.', ['At my house.', 'Yes, I clean.', 'For one hour.', 'Three rooms.']],
      ['How often does Tom swim?', 'He swims every day.', ['He is swimming.', 'Yes, he does.', 'At the pool.', 'He swim every day.'], '톰은 한 사람이야. 동사 끝 모양까지 바른 대답을 찾아봐!'],
      ['I go to the library every Saturday. How about you?', 'I go there once a month.', ['It is a big library.', 'I like Saturday.', 'Yes, I go.', "At three o'clock."]],
    ],
    // 우리말 횟수를 보고 대답 고르기
    replyX: () => {
      const [en, ko] = pick(ACTS), n = R(1, 5), per = pick(['week', 'month']), other = per === 'week' ? 'month' : 'week', ans = freq(n, per);
      const pool = [freq(n === 1 ? 3 : n - 1, per), freq(n === 5 ? 3 : n + 1, per), freq(n, other), 'Every day.'];
      if (n >= 3) pool.push(`${NUMW[n][0].toUpperCase()}${NUMW[n].slice(1)} time a ${per}.`);
      return Q(`${PER_KO[per]} ${KNUM[n]} 번 ${ko}. ${REPLY_Q}`, [ans, ...pickN(pool, 3)], ans, '우리말에서 몇 번인지, 일주일인지 한 달인지 먼저 확인해 봐!', { p: `A: How often do you ${en}?` });
    },
    blanks: [
      ['A: How ___ do you swim? / B: Twice a week.', 'often', ['much', 'old', 'many'], '얼마나 자주인지 물을 때 How 뒤에 오는 낱말을 떠올려 봐!'],
      ['A: How often do you play the piano? / B: I play it ___ day.', 'every', ['very', 'ever', 'many'], '매일을 영어로 떠올려 봐!'],
      ['A: How often do you visit your grandma? / B: ___ a month. I visit her on the first Sunday.', 'Once', ['Twice', 'Three times', 'Every'], '첫째 일요일에만 간다고 했지? 한 달에 몇 번일까?'],
      ['A: Do you eat breakfast every day? / B: Yes, I ___ eat breakfast. I never skip it.', 'always', ['never', 'sometimes', 'often'], '아침을 거르는 날이 하루도 없다고 했어!'],
      ['A: How often do you watch TV? / B: On Saturdays and Sundays. So I watch it ___ a week.', 'twice', ['once', 'three times', 'four times'], '토요일과 일요일, 모두 며칠인지 세어 봐!'],
      ['A: How often do you exercise? / B: Three ___ a week.', 'times', ['time', 'timing', 'timer'], '세 번 이상일 때 쓰는 모양을 떠올려 봐!'],
    ],
    // 횟수 낱말 채우기 (once · twice · ~ times)
    blankX: () => {
      const pre = pick(I_ACTS), n = R(1, 5), per = pick(['week', 'month']);
      const ans = n === 1 ? 'once' : n === 2 ? 'twice' : `${NUMW[n]} times`;
      const wrongs = n === 1 ? ['one', 'first', 'twice'] : n === 2 ? ['two', 'second', 'once'] : [`${NUMW[n]} time`, ORD[n], 'twice'];
      return Q(`빈칸에 알맞은 말은 무엇일까요? ${pre} ___ a ${per}. (${PER_KO[per]} ${KNUM[n]} 번)`, [ans, ...wrongs], ans, '횟수를 영어로 말하는 방법을 떠올려 봐. 한 번과 두 번은 특별한 낱말이 있어!');
    },
    order: [
      ['How often do you swim?', '너는 얼마나 자주 수영하니', ['How do you swim often?', 'How do you often swim?']], ['I swim twice a week.', '나는 일주일에 두 번 수영해'],
      ['I read books every day.', '나는 매일 책을 읽어'], ['I never eat fast food.', '나는 패스트푸드를 전혀 먹지 않아'],
      ['I always get up early.', '나는 항상 일찍 일어나', ['I get up early always.']], ['She exercises every day.', '그녀는 매일 운동해'],
    ],
    reads: [
      ['Yuna loves sports. She plays badminton twice a week. She swims every Saturday. She also goes hiking with her dad once a month.', [
        ['유나는 배드민턴을 얼마나 자주 칠까요?', '일주일에 두 번', ['일주일에 한 번', '매일', '한 달에 두 번'], 'badminton 뒤에 오는 말을 읽어 봐!'],
        ['유나가 아빠와 등산하러 가는 횟수는 얼마일까요?', '한 달에 한 번', ['일주일에 한 번', '한 달에 두 번', '매일'], 'hiking이 나오는 문장의 끝부분을 살펴봐!'],
        ['유나가 토요일마다 하는 운동은 무엇일까요?', '수영', ['배드민턴', '등산', '축구'], 'Saturday가 나오는 문장을 찾아봐!'],
      ]],
      ['A: How often do you eat vegetables? / B: I eat them every day. They are good for my health. / A: Wow! I sometimes eat them. I should eat more.', [
        ['B는 채소를 얼마나 자주 먹을까요?', '매일', ['가끔', '일주일에 한 번', '전혀 안 먹는다'], 'B가 처음 한 말을 읽어 봐!'],
        ['A는 채소를 얼마나 자주 먹을까요?', '가끔', ['매일', '항상', '전혀 안 먹는다'], 'A의 마지막 말에서 빈도를 나타내는 낱말을 찾아봐!'],
      ]],
      ['Minsu has a dog, Coco. He walks Coco every morning. He gives her a bath once a week. He takes her to the animal hospital twice a year.', [
        ['민수는 코코를 얼마나 자주 산책시킬까요?', '매일 아침', ['일주일에 한 번', '일 년에 두 번', '주말마다'], 'walks가 나오는 문장을 찾아봐!'],
        ['민수는 코코를 일주일에 몇 번 목욕시킬까요?', '한 번', ['두 번', '세 번', '매일'], 'bath가 나오는 문장을 읽어 봐!'],
        ['코코는 일 년에 몇 번 동물 병원에 갈까요?', '두 번', ['한 번', '세 번', '네 번'], 'hospital이 나오는 문장의 끝을 살펴봐!'],
      ]],
    ],
    qs: [
      { q: "영어 'twice', 우리말 뜻은 무엇일까요?", ch: ['두 번', '한 번', '세 번', '매일'], a: '두 번', h: 'once 다음 횟수를 나타내는 말이야!' },
      { p: 'A: How often do you exercise?', q: REPLY_Q, ch: ['Three times a week.', 'For two hours.', 'At the gym.', 'Yes, I do.'], a: 'Three times a week.', h: 'How often은 얼마나 자주인지 묻는 말이야. 횟수를 말한 대답을 찾아봐!', tag: 'reply' },
      { q: '빈칸에 알맞은 말은 무엇일까요? I visit my uncle ___ a month. (한 달에 한 번)', ch: ['once', 'one', 'first', 'twice'], a: 'once', h: '한 번을 뜻하는 특별한 낱말이 있어!', tag: 'blank' },
    ],
    hunt: [
      ["'두 번'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'twice', ['two', 'once', 'second']],
      ["'항상'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'always', ['never', 'often', 'sometimes']],
      ['얼마나 자주인지 묻는 말 팻말을 든 몬스터를 찾아라!', 'How often', ['How much', 'How old', 'How many']],
    ],
    pairs: [['once', '한 번'], ['twice', '두 번'], ['always', '항상'], ['often', '자주'], ['sometimes', '가끔'], ['never', '전혀 ~않다'], ['every day', '매일']], pairRel: '빈도 낱말과 뜻',
  });

  /* =====================================================================
     2학기 5단원 · 제안하기 (How about -ing? · Let's ~. · 환경 보호)
     ===================================================================== */
  // [동사원형, -ing 모양, 모양 종류(e: e 빼기 · d: 끝 자음 겹치기 · p: 그대로)]
  const ING = [
    ['plant', 'planting', 'p'], ['clean', 'cleaning', 'p'], ['pick', 'picking', 'p'], ['turn', 'turning', 'p'], ['walk', 'walking', 'p'], ['play', 'playing', 'p'],
    ['save', 'saving', 'e'], ['use', 'using', 'e'], ['ride', 'riding', 'e'], ['make', 'making', 'e'], ['take', 'taking', 'e'], ['write', 'writing', 'e'], ['recycle', 'recycling', 'e'],
    ['swim', 'swimming', 'd'], ['run', 'running', 'd'], ['shop', 'shopping', 'd'], ['sit', 'sitting', 'd'], ['get', 'getting', 'd'], ['plan', 'planning', 'd'],
  ];
  const ING_H = { p: '이 동사는 끝에 -ing 꼬리를 그대로 붙이면 돼!', e: 'e로 끝나는 동사는 e를 어떻게 하고 꼬리를 붙이는지 떠올려 봐!', d: '짧은 모음 하나 뒤에 자음 하나로 끝나는 동사야. 끝 자음을 어떻게 할지 떠올려 봐!' };
  // [동사원형, -ing, -s, 과거형, 뒷말, 우리말]
  const HOW_ABOUT = [
    ['plant', 'planting', 'plants', 'planted', 'trees', '나무를 심는'], ['recycle', 'recycling', 'recycles', 'recycled', 'cans', '캔을 재활용하는'],
    ['pick', 'picking', 'picks', 'picked', 'up trash', '쓰레기를 줍는'], ['turn', 'turning', 'turns', 'turned', 'off the lights', '불을 끄는'],
    ['save', 'saving', 'saves', 'saved', 'water', '물을 아끼는'], ['use', 'using', 'uses', 'used', 'both sides of the paper', '종이 양면을 쓰는'],
    ['ride', 'riding', 'rides', 'rode', 'a bike', '자전거를 타는'], ['walk', 'walking', 'walks', 'walked', 'to school', '학교에 걸어가는'],
    ['clean', 'cleaning', 'cleans', 'cleaned', 'the beach', '해변을 청소하는'], ['bring', 'bringing', 'brings', 'brought', 'a tumbler', '텀블러를 가져가는'],
  ];
  unit('6-eng-2-5', {
    title: '제안하기',
    sc: [
      ['함께 하자고 제안할 땐 How about 다음에 동사에 -ing 꼬리를 붙인 말을 써. How about planting trees? 나무를 심는 게 어때?', { t: 'word', text: 'How about planting trees?', sub: '🌳 나무를 심는 게 어때?' }],
      ["좋으면 Good idea! 또는 Sounds good! 어렵다면 Sorry, I can't. 하고 대답해.", { t: 'pair', l: '👍 Good idea!', r: "🙏 Sorry, I can't." }],
      ['환경을 지키는 방법을 영어로 말해 볼까? recycle 재활용하다, save water 물을 아끼다, pick up trash 쓰레기를 줍다!', { t: 'list', items: ['♻️ recycle', '💧 save water', '🗑️ pick up trash', '💡 turn off the lights'] }],
      ['-ing 꼬리 붙이는 법! 보통은 그대로, e로 끝나면 e를 빼고, 짧은 모음 하나 뒤에 자음 하나로 끝나면 자음을 한 번 더!', { t: 'list', items: ['plant · planting', 'save · saving', 'recycle · recycling', 'swim · swimming'] }],
    ],
    vocabLabel: '환경 보호 낱말',
    vocab: [['plant', '심다'], ['recycle', '재활용하다'], ['save', '아끼다'], ['trash', '쓰레기'], ['pick up', '줍다'], ['turn off', '끄다'], ['environment', '환경'], ['earth', '지구'], ['plastic', '플라스틱'], ['reuse', '다시 쓰다'], ['protect', '보호하다'], ['energy', '에너지']],
    spellLabel: '-ing 모양과 철자',
    spell: ['plant', 'recycle', 'trash', 'environment', 'earth', 'plastic', 'protect', 'energy'],
    spellX: () => {
      const [b, ing, t] = pick(ING), last = b.slice(-1);
      const w = t === 'e' ? [`${b}ing`, `${b.slice(0, -1)}${b[b.length - 2]}ing`, `${b}s`] : t === 'd' ? [`${b}ing`, `${b}s`, `${b}ed`] : [`${b}${last}ing`, `${b}s`, `${b}eing`];
      return Q(`'${b}'의 -ing 모양으로 바른 것은 무엇일까요?`, [ing, ...w], ing, ING_H[t]);
    },
    replyHint: "How about이나 Let's는 함께 하자고 제안하는 말이야. 제안에 알맞게 답하거나 좋은 방법을 말한 것을 찾아봐!",
    replies: [
      ['How about planting trees?', 'Good idea!', ['Yes, I am.', 'Twice a week.', "It's 10 dollars.", 'I have a cold.']],
      ["Let's pick up trash in the park.", 'Sounds good!', ['Turn left.', 'Yes, it is a park.', "I'm twelve.", 'Once a month.']],
      ['How about going swimming this Saturday?', "Sorry, I can't.", ['Yes, I swim.', "It's Saturday.", 'At the pool.', 'I have a pool.']],
      ['We use too much plastic.', 'How about using cups?', ['How about using more?', 'I like plastic.', 'Yes, I do.', "It's on the desk."], '플라스틱을 너무 많이 쓴다고 했어. 알맞은 방법을 제안한 대답을 찾아봐!'],
      ['Water is very important.', "Let's save water.", ["Let's waste water.", 'I have a fever.', 'It is in May.', 'Turn right.'], '물이 중요하다고 했어. 알맞은 제안을 찾아봐!'],
      ['How about turning off the lights?', "That's a good idea.", ['Yes, they are lights.', 'Twice a week.', 'Take the subway.', 'I think, too.']],
      ['What can we do for the earth?', 'We can recycle cans.', ['We can waste food.', 'It is round.', 'Yes, we do.', 'Earth is big.'], '지구를 위해 할 수 있는 좋은 일을 말한 대답을 찾아봐!'],
    ],
    blanks: [
      ['A: How ___ planting flowers? / B: Good idea!', 'about', ['many', 'much', 'often'], '제안할 때 How 뒤에 오는 낱말을 떠올려 봐!'],
      ['A: How about recycling bottles? / B: Good ___!', 'idea', ['ideas', 'idol', 'ice'], '좋은 생각이라고 말하는 표현이야!'],
      ['A: How about going hiking? / B: Sorry, I ___. I have to study.', "can't", ['can', 'am', 'do'], '공부해야 한다고 했으니 거절하는 말이 들어가야 해!'],
      ["A: Let's ___ the lights when we leave. / B: Okay. We can save energy.", 'turn off', ['turn on', 'pick up', 'plant'], '에너지를 아낄 수 있다고 했지? 나갈 때 불을 어떻게 해야 할까?'],
      ['A: There is a lot of trash on the beach. / B: How about ___ it up?', 'picking', ['pick', 'picks', 'picked'], 'How about 뒤에 오는 동사 모양을 떠올려 봐!'],
      ['A: What can we do for the earth? / B: We can ___ paper and cans.', 'recycle', ['waste', 'throw', 'burn'], '다시 쓸 수 있게 모으는 것을 뜻하는 낱말이야!'],
    ],
    // How about 뒤 -ing 모양 고르기
    blankX: () => {
      const [b, ing, s, past, rest, ko] = pick(HOW_ABOUT);
      return Q(`빈칸에 알맞은 말은 무엇일까요? How about ___ ${rest}? (${ko} 게 어때?)`, [ing, b, s, past], ing, 'How about 뒤에는 동사에 -ing 꼬리를 붙인 모양이 와!');
    },
    order: [
      ['How about riding bikes?', '자전거를 타는 게 어때'], ["Let's pick up trash.", '쓰레기를 줍자', ["Let's pick trash up."]], ['We can recycle cans.', '우리는 캔을 재활용할 수 있어'],
      ['Turn off the lights.', '불을 꺼', ['Turn the lights off.']], ['Sounds like a good idea.', '좋은 생각인 것 같아'], ['How about using cups?', '컵을 쓰는 게 어때'],
    ],
    reads: [
      ['Our class wants to protect the earth. Jiho says, "How about planting trees at school?" Mina says, "How about using less plastic?" Everyone thinks both ideas are good.', [
        ['지호가 제안한 것은 무엇일까요?', '학교에 나무 심기', ['플라스틱 덜 쓰기', '쓰레기 줍기', '불 끄기'], 'Jiho says 뒤를 읽어 봐!'],
        ['미나가 제안한 것은 무엇일까요?', '플라스틱 덜 쓰기', ['학교에 나무 심기', '물 아끼기', '자전거 타기'], 'Mina says 뒤를 읽어 봐!'],
        ['반 친구들은 두 의견을 어떻게 생각할까요?', '둘 다 좋다', ['둘 다 싫다', '지호 의견만 좋다', '미나 의견만 좋다'], "마지막 문장의 both는 '둘 다'라는 뜻이야!"],
      ]],
      ['Every Saturday, Sora picks up trash in the park with her family. They also recycle cans and bottles at home. Sora says, "Small actions can save the earth."', [
        ['소라가 토요일마다 하는 일은 무엇일까요?', '공원에서 쓰레기 줍기', ['나무 심기', '물 아끼기', '장 보기'], 'Saturday가 나오는 첫 문장을 읽어 봐!'],
        ['소라네 가족이 집에서 재활용하는 것은 무엇일까요?', '캔과 병', ['종이와 옷', '캔과 종이', '병과 비닐'], 'recycle 뒤에 오는 낱말을 찾아봐!'],
      ]],
      ["A: It's hot. Let's turn on the air conditioner. / B: How about opening the windows first? We can save energy. / A: Good idea!", [
        ['B가 먼저 하자고 한 것은 무엇일까요?', '창문 열기', ['에어컨 켜기', '불 끄기', '선풍기 끄기'], 'How about 뒤를 읽어 봐!'],
        ['B가 그렇게 제안한 까닭은 무엇일까요?', '에너지를 아끼려고', ['더워서 쉬려고', '돈을 벌려고', '공부하려고'], 'We can으로 시작하는 문장을 읽어 봐!'],
      ]],
    ],
    qs: [
      { q: '빈칸에 알맞은 말은 무엇일까요? How about ___ trees?', ch: ['planting', 'plant', 'plants', 'planted'], a: 'planting', h: 'How about 뒤에는 동사에 -ing 꼬리를 붙인 모양이 와!', tag: 'blank' },
      { p: 'A: How about picking up trash?', q: REPLY_Q, ch: ['Good idea!', 'Twice a week.', 'It is 5 dollars.', 'Yes, I am.'], a: 'Good idea!', h: '함께 하자는 제안에 좋다고 답하는 말을 찾아봐!', tag: 'reply' },
      { q: "영어 'recycle', 우리말 뜻은 무엇일까요?", ch: ['재활용하다', '버리다', '심다', '줍다'], a: '재활용하다', h: 're는 다시, cycle은 돌고 돈다는 느낌이야!' },
    ],
    hunt: [
      ["'재활용하다'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'recycle', ['bicycle', 'reuse', 'return']],
      ["'save'의 -ing 모양 팻말을 든 몬스터를 찾아라!", 'saving', ['saveing', 'savving', 'saves']],
      ["'쓰레기'를 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'trash', ['trip', 'tree', 'track']],
    ],
    pairs: [['plant', '심다'], ['recycle', '재활용하다'], ['save', '아끼다'], ['trash', '쓰레기'], ['pick up', '줍다'], ['turn off', '끄다'], ['protect', '보호하다']], pairRel: '환경 보호 낱말과 뜻',
  });

  /* =====================================================================
     2학기 6단원 · 계획 말하기 (What are you going to do? · be going to)
     ===================================================================== */
  const SUBJ = [['I', 'am'], ['You', 'are'], ['She', 'is'], ['He', 'is'], ['We', 'are'], ['They', 'are'], ['My brother', 'is'], ['Tom', 'is'], ['My parents', 'are'], ['Mina and I', 'are']];
  const PLANS = ['visit the museum', 'play badminton', 'go camping', 'watch a movie', 'bake cookies', 'clean the house', 'ride bikes', 'go to the beach'];
  const WHEN = ['tomorrow', 'this weekend', 'next Sunday', 'this summer'];
  // [동사원형, -s, 과거형, -ing, 뒷말]
  const GOING_V = [
    ['walk', 'walks', 'walked', 'walking', 'the dog'], ['visit', 'visits', 'visited', 'visiting', 'my uncle'], ['play', 'plays', 'played', 'playing', 'soccer'],
    ['watch', 'watches', 'watched', 'watching', 'a movie'], ['clean', 'cleans', 'cleaned', 'cleaning', 'my room'], ['bake', 'bakes', 'baked', 'baking', 'cookies'],
    ['learn', 'learns', 'learned', 'learning', 'taekwondo'], ['go', 'goes', 'went', 'going', 'camping'], ['ride', 'rides', 'rode', 'riding', 'my bike'],
    ['buy', 'buys', 'bought', 'buying', 'a gift'], ['make', 'makes', 'made', 'making', 'a cake'], ['write', 'writes', 'wrote', 'writing', 'a letter'],
  ];
  unit('6-eng-2-6', {
    title: '계획 말하기',
    sc: [
      ['앞으로 할 일을 물을 땐 What are you going to do? 너는 무엇을 할 거니?', { t: 'word', text: 'What are you going to do?', sub: '🗓️ 너는 무엇을 할 거니?' }],
      ["계획은 be going to 다음에 동사원형! I'm going to walk the dog. 나는 개를 산책시킬 거야.", { t: 'word', text: "I'm going to walk the dog.", sub: '🐕 나는 개를 산책시킬 거야.' }],
      ['주어에 따라 be동사가 바뀌어. I am, You are, She is, They are going to!', { t: 'list', items: ['I am going to', 'You are going to', 'He / She is going to', 'We / They are going to'] }],
      ['언제 할지도 덧붙여 봐. tomorrow 내일, this weekend 이번 주말, next week 다음 주!', { t: 'list', items: ['tomorrow 내일', 'this weekend 이번 주말', 'next week 다음 주', 'this summer 이번 여름'] }],
    ],
    vocabLabel: '계획과 때 낱말',
    vocab: [['tomorrow', '내일'], ['weekend', '주말'], ['next week', '다음 주'], ['vacation', '방학'], ['plan', '계획'], ['visit', '방문하다'], ['travel', '여행하다'], ['go camping', '캠핑 가다'], ['learn', '배우다'], ['practice', '연습하다'], ['tonight', '오늘 밤'], ['grandparents', '조부모님']],
    spell: ['tomorrow', 'weekend', 'vacation', 'visit', 'travel', 'learn', 'practice', 'tonight', 'grandparents'],
    replyHint: '앞으로의 계획을 묻고 있어. 무엇을, 어디에, 누구를 묻는지 보고 앞으로 할 일로 알맞게 답한 것을 찾아봐!',
    replies: [
      ['What are you going to do this weekend?', "I'm going to go camping.", ['I went camping.', 'I like weekends.', 'Yes, I am going.', 'Twice a week.']],
      ['What are you going to do tomorrow?', "I'm going to swim.", ['I swam yesterday.', 'Yes, I do.', "At three o'clock.", 'With my dad.']],
      ['Are you going to visit your grandma?', 'Yes, I am.', ['Yes, I do.', "No, I don't.", 'Yes, she is.', "No, it isn't."], 'Are you로 물었으니 대답에도 같은 종류의 동사를 써야 해!'],
      ['What is your plan for the vacation?', "I'm going to learn yoga.", ['I learned yoga.', 'It was fun.', 'Yes, I am.', 'It is in July.']],
      ['Where are you going to go this summer?', "I'm going to go to Jeju.", ['I went to Jeju.', 'With my family.', 'Yes, I am.', 'By plane.'], 'Where는 어디냐고 묻는 말이야. 갈 곳을 말한 대답을 찾아봐!'],
      ['Who are you going to meet?', "I'm going to meet Tom.", ['I met Tom.', 'At the park.', 'Tomorrow.', 'Yes, I am.'], 'Who는 누구냐고 묻는 말이야. 만날 사람을 말한 대답을 찾아봐!'],
      ["I'm going to watch a movie tonight. How about you?", "I'm going to study.", ['I studied.', 'It is a movie.', 'Yes, you are.', 'Twice a week.']],
    ],
    blanks: [
      ["A: What are you ___ to do this Saturday? / B: I'm going to bake cookies.", 'going', ['go', 'goes', 'went'], 'B의 대답과 같은 표현을 써서 물어봐!'],
      ["A: What are you going to do tomorrow? / B: I'm going to ___ my room.", 'clean', ['cleans', 'cleaned', 'cleaning'], 'going to 뒤에는 동사의 원래 모양이 와!'],
      ['A: What is Mina going to do? / B: She ___ going to visit her uncle.', 'is', ['am', 'are', 'be'], 'She와 함께 쓰는 be동사를 골라 봐!'],
      ["A: Are you going to play soccer after school? / B: No, I'm ___. I'm going to go home.", 'not', ['no', "don't", 'am'], '아니라고 할 때 be동사 뒤에 붙이는 말을 떠올려 봐!'],
      ["A: When are you going to visit the museum? / B: I'm going to visit it ___ Sunday.", 'next', ['last', 'ago', 'yesterday'], '앞으로의 계획이니 다가올 때를 나타내는 말을 골라 봐!'],
      ["A: What are your plans for the ___? / B: I'm going to travel to Busan this summer.", 'vacation', ['yesterday', 'homework', 'breakfast'], '여름에 여행을 간다고 했어. 학교에 가지 않는 기간을 떠올려 봐!'],
    ],
    // 주어에 맞는 be동사 · going to 뒤 동사원형 고르기
    blankX: () => {
      if (R(0, 1)) {
        const [s, be] = pick(SUBJ);
        return Q(`빈칸에 알맞은 말은 무엇일까요? ${s} ___ going to ${pick(PLANS)} ${pick(WHEN)}.`, ['am', 'is', 'are', 'be'], be, '주어가 누구인지, 몇 명인지 보고 알맞은 be동사를 골라 봐!');
      }
      const [s, be] = pick(SUBJ), [b, vs, past, ing, obj] = pick(GOING_V);
      return Q(`빈칸에 알맞은 말은 무엇일까요? ${s} ${be} going to ___ ${obj} ${pick(WHEN)}.`, [b, vs, past, ing], b, 'going to 뒤에는 동사에 아무것도 붙이지 않은 원래 모양이 와!');
    },
    order: [
      ["I'm going to swim.", '나는 수영할 거야'], ["I'm going to go camping.", '나는 캠핑을 갈 거야'], ['What is she going to do?', '그녀는 무엇을 할 거니'],
      ['We are going to travel.', '우리는 여행을 갈 거야'], ['He is going to cook.', '그는 요리를 할 거야'], ['They are going to dance.', '그들은 춤을 출 거야'],
    ],
    reads: [
      ['Summer vacation starts next week. Jiho is going to visit his grandparents in Jeonju. He is going to eat bibimbap there. He is also going to learn how to swim.', [
        ['지호는 방학에 누구를 찾아뵐까요?', '조부모님', ['삼촌', '선생님', '친구'], 'visit 뒤에 오는 낱말을 찾아봐!'],
        ['지호가 전주에서 먹을 음식은 무엇일까요?', '비빔밥', ['떡볶이', '김밥', '불고기'], 'eat 뒤를 읽어 봐!'],
        ['방학은 언제 시작할까요?', '다음 주', ['오늘', '내일', '다음 달'], '첫 문장의 끝부분을 살펴봐!'],
      ]],
      ["A: What are you going to do this Saturday? / B: I'm going to go to the library. I'm going to borrow some books. / A: Can I go with you? / B: Sure!", [
        ['B는 토요일에 어디에 갈까요?', '도서관', ['박물관', '공원', '병원'], 'B가 처음 한 말을 읽어 봐!'],
        ['B가 그곳에서 할 일은 무엇일까요?', '책 빌리기', ['책 사기', '숙제하기', '영화 보기'], 'borrow가 나오는 문장을 찾아봐!'],
        ['A는 토요일에 무엇을 할까요?', 'B와 함께 간다', ['집에 있는다', '혼자 수영한다', '책을 산다'], 'Can I go with you?에 B가 뭐라고 답했는지 살펴봐!'],
      ]],
      ['My family is going to go camping this weekend. My dad is going to set up the tent. My mom and I are going to cook dinner. We are going to watch the stars at night.', [
        ['아빠가 할 일은 무엇일까요?', '텐트 치기', ['저녁 요리하기', '별 보기', '장 보기'], 'My dad로 시작하는 문장을 읽어 봐!'],
        ['가족이 밤에 할 일은 무엇일까요?', '별 보기', ['텐트 치기', '영화 보기', '수영하기'], 'at night가 나오는 문장을 찾아봐!'],
      ]],
    ],
    qs: [
      { q: '빈칸에 알맞은 말은 무엇일까요? I am going to ___ the dog.', ch: ['walk', 'walks', 'walked', 'walking'], a: 'walk', h: 'going to 뒤에는 동사의 원래 모양이 와!', tag: 'blank' },
      { p: 'A: What are you going to do this weekend?', q: REPLY_Q, ch: ["I'm going to go camping.", 'I went camping.', 'Yes, I am.', 'Twice a week.'], a: "I'm going to go camping.", h: '앞으로 할 일을 묻고 있어. 계획을 말한 대답을 찾아봐!', tag: 'reply' },
      { q: "'They are going to dance.'의 뜻은 무엇일까요?", ch: ['그들은 춤출 거야.', '그들은 춤을 췄어.', '그들은 춤을 좋아해.', '그들은 춤추러 갔어.'], a: '그들은 춤출 거야.', h: 'be going to는 앞으로 할 일을 말할 때 써!' },
    ],
    hunt: [
      ["'내일'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'tomorrow', ['today', 'tonight', 'yesterday']],
      ["'She ___ going to swim.' 빈칸에 알맞은 팻말을 찾아라!", 'is', ['am', 'are', 'be']],
      ["'방학'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'vacation', ['station', 'weekend', 'vegetable']],
    ],
    pairs: [['tomorrow', '내일'], ['weekend', '주말'], ['next week', '다음 주'], ['vacation', '방학'], ['plan', '계획'], ['visit', '방문하다'], ['travel', '여행하다']], pairRel: '계획 낱말과 뜻',
  });
})();

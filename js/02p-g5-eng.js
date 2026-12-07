/* 별빛 학습지 — 5학년 영어 진도 단원 (1학기 6단원 · 2학기 6단원) */
'use strict';

/* =====================================================================
   5학년 영어 진도 단원
   - 출판사마다 단원이 달라 미래엔·동아 2022 개정 교과서에 공통으로 나오는 의사소통 주제로 구성
   - 4학년에서 배운 표현(물건 주인·시각·직업·일상 활동 등)을 Whose ~? · What time do you ~? ·
     Can I ~? · will · 과거형 · There is/are · would like · want to be 로 넓힘
   - 대화문·지문·예문·힌트는 모두 자체 집필 (교과서 본문을 옮기지 않음)
   - 단원마다 같은 6가지 문제 유형: 뜻에 맞는 낱말 · 알맞은 대답 · 대화 빈칸 · 철자 · 문장 순서 · 짧은 독해
   - 단원 수가 많아 한 파일에 둠 (12단원이 공통 도우미를 함께 씀)
   ===================================================================== */
(() => {
  /* ---------- 공통 도우미 ---------- */
  const BOYS = [['Tom', '톰'], ['Ben', '벤'], ['Minsu', '민수'], ['Leo', '레오'], ['Junho', '준호'], ['Jack', '잭']];
  const GIRLS = [['Mina', '미나'], ['Emma', '에마'], ['Yuna', '유나'], ['Lily', '릴리'], ['Sora', '소라'], ['Kate', '케이트']];
  const ALL_KO_NAMES = [...BOYS, ...GIRLS].map((x) => x[1]);
  const person = (boy = R(0, 1) === 1) => {
    const [en, ko] = pick(boy ? BOYS : GIRLS);
    return {
      en, ko, boy, P: boy ? 'He' : 'She', O: boy ? 'She' : 'He', p: boy ? 'he' : 'she', his: boy ? 'his' : 'her',
      eun: ko + kj(ko, '은', '는'), iga: ko + kj(ko, '이', '가'), sex: boy ? '남자' : '여자',
    };
  };
  const twoPeople = () => { const a = person(); let b = person(); while (b.en === a.en) b = person(); return [a, b]; };
  const sexNote = (pp) => `${pp.eun} ${pp.sex} 친구예요.`;
  const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'];
  const KO_CNT = ['', '한', '두', '세', '네', '다섯'];
  const eul = (w) => w + kj(w, '을', '를');
  const eun = (w) => w + kj(w, '은', '는');
  const iga = (w) => w + kj(w, '이', '가');
  const dlg = (...lines) => lines.map((l, i) => `${i % 2 ? 'B' : 'A'}: ${l}`).join(' / ');
  const dot = (s) => (s.endsWith('.') ? s : `${s}.`);
  const BQ = '대화의 빈칸에 알맞은 말은 무엇일까요?';
  const MAX_CH = 24;
  const fits = (arr) => arr.every((s) => [...String(s)].length <= MAX_CH);
  const other = (arr, x, n = 1) => shuffle(arr.filter((y) => y !== x)).slice(0, n);
  // 정답 + 오답 후보 (보기 길이 24자 이하만, 무작위 순서 — Q 가 앞의 4개만 씀)
  const opts = (ans, wrongs) => [ans, ...shuffle(uniq(wrongs).filter((w) => w && w !== ans && fits([w])))];
  // 정답 + 먼저 넣을 오답(글에 나온 것 등) + 나머지 오답 무작위
  const prefer = (ans, first, rest) => [ans, ...uniq(first).filter((x) => x !== ans), ...shuffle(uniq(rest)).filter((x) => x !== ans)];
  // 보기 4개·정답 포함·길이 조건을 만족할 때까지 다시 만들기
  const retry = (fn) => { let q = fn(); for (let i = 0; i < 30 && !(q.ch.length === 4 && q.ch.includes(q.a) && fits(q.ch)); i++) q = fn(); return q; };
  const oneOf = (...fns) => () => pick(fns)();

  /* ---------- 철자 문제: 흔한 철자 실수(글자 바꿈·빠뜨림·겹침·모음 바꿈) ---------- */
  const VOW = 'aeiou';
  function typos(w) {
    const out = [];
    for (let i = 1; i < w.length - 1; i++) if (w[i] !== w[i + 1] && /^[a-z]+$/.test(w[i] + w[i + 1])) out.push(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
    for (let i = 1; i < w.length; i++) if (VOW.includes(w[i])) out.push(w.slice(0, i) + pick([...VOW].filter((v) => v !== w[i])) + w.slice(i + 1));
    for (let i = 1; i < w.length; i++) {
      if (w[i] === w[i - 1]) out.push(w.slice(0, i) + w.slice(i + 1));
      else if (/[b-df-hj-np-tv-z]/.test(w[i]) && w[i] !== w[i + 1]) out.push(w.slice(0, i) + w[i] + w.slice(i));
    }
    return uniq(out).filter((x) => x.toLowerCase() !== w.toLowerCase());
  }
  const CONS = 'bcdfghklmnprstvw'.split('');
  function spellQ(list, hint) {
    const [en, ko] = pick(list);
    if (R(0, 2)) return Q(`우리말 뜻이 '${ko}'인 낱말을 바르게 쓴 것은 무엇일까요?`, opts(en, typos(en)), en, hint);
    const idx = [...en].map((c, i) => i).filter((i) => i > 0 && /[a-z]/.test(en[i]));
    const i = pick(idx), ans = en[i], masked = en.slice(0, i) + '_' + en.slice(i + 1);
    const pool = VOW.includes(ans) ? [...VOW] : CONS;
    return Q(`우리말 뜻이 '${ko}'인 낱말이에요. 빈칸에 들어갈 글자는 무엇일까요? ${masked}`, opts(ans, pool), ans, hint);
  }

  /* ---------- 뜻에 맞는 낱말 (단원 힌트에 정답 낱말이 들어 있으면 공통 힌트로) ---------- */
  const MEAN_HINT = '낱말을 소리 내어 읽고, 영상에서 그 낱말이 나온 장면을 떠올려 봐!';
  function meaningQ(words, hint) {
    const [en, ko] = pick(words), safe = (a) => (containsAnswer(hint, a) ? MEAN_HINT : hint);
    return R(0, 1)
      ? Q(`'${en}'의 우리말 뜻은 무엇일까요?`, withOthers(ko, words.map((w) => w[1])), ko, safe(ko))
      : Q(`우리말 뜻이 '${ko}'인 영어는 무엇일까요?`, withOthers(en, words.map((w) => w[0])), en, safe(en));
  }

  /* ---------- 문장 순서: 이웃한 낱말 바꾸기·앞뒤 옮기기로 틀린 순서를 만듦 ---------- */
  const AUX = ['is', 'are', 'am', 'was', 'were', 'can', "can't", 'will', 'do', 'does', 'did', 'has', 'have', "don't", "isn't", "aren't"];
  const WH = ['what', 'where', 'whose', 'why', 'how', 'who', 'when'];
  const PROPER = new Set([...BOYS, ...GIRLS].map((x) => x[0]).concat(['Korea', 'Canada', 'Japan', 'China', 'Spain', 'Korean', 'English', 'P.E.', 'Grandma', 'Jeju', 'TV']));
  const keepCap = (w) => /^I('|$)/.test(w) || PROPER.has(w.replace(/('s)?[.,?!]*$/, ''));
  function orderQ(s, hint) {
    const end = s.slice(-1), toks = s.slice(0, -1).split(' ');
    const low = toks.map((w, i) => (i === 0 && !keepCap(w) ? w[0].toLowerCase() + w.slice(1) : w));
    const cap = (a) => { const b = a.slice(); b[0] = b[0][0].toUpperCase() + b[0].slice(1); return b.join(' ') + end; };
    // 주어와 동사 자리만 바꾸면 의문문·평서문으로 바뀌어 맞는 문장이 될 수 있어 뺌 (There is ↔ Is there 등)
    const wh = WH.includes(low[0].toLowerCase()), inv = !wh && (AUX.includes(low[0].toLowerCase()) || AUX.includes(low[1].toLowerCase()));
    const c = [];
    for (let i = 0; i < low.length - 1; i++) { if (i === 0 && inv) continue; const a = low.slice(); [a[i], a[i + 1]] = [a[i + 1], a[i]]; c.push(cap(a)); }
    // 끝 낱말을 맨 앞으로 옮기면 'Here you can't eat.'·'From where ~?'처럼 맞는 문장이 될 수 있어 쓰지 않음
    if (!wh && !inv) c.push(cap([...low.slice(1), low[0]]));
    c.push(cap(low.slice().reverse()));
    let shown = shuffle(low);
    while (shown.join(' ') === low.join(' ')) shown = shuffle(low);
    return Q(`낱말을 바르게 늘어놓은 문장은 무엇일까요? (${shown.join(' / ')})`, opts(s, c), s, hint);
  }

  /* ---------- 단원 등록: 6가지 생성기 ---------- */
  function englishUnit(key, d) {
    const tag = (n) => `${key}.${n}`;
    const gens = [
      { tag: tag('meaning'), label: '뜻에 맞는 낱말', diff: 1, make: () => meaningQ(d.words, d.hints.meaning) },
      { tag: tag('answer'), label: '알맞은 대답', diff: 2, make: () => retry(d.answer) },
      { tag: tag('blank'), label: '대화 빈칸', diff: 2, make: () => retry(d.blank) },
      d.spellGen
        ? { tag: tag('spelling'), label: d.spellGen.label, diff: 1, make: () => retry(d.spellGen.make) }
        : { tag: tag('spelling'), label: '철자', diff: 1, make: () => retry(() => spellQ(d.spell, d.hints.spell)) },
      { tag: tag('order'), label: '문장 순서', diff: 2, make: () => orderQ(pick(d.order), d.hints.order) },
      { tag: tag('reading'), label: '짧은 독해', diff: 3, make: () => retry(d.read) },
    ];
    defineUnit(key, {
      title: d.title, sc: d.sc, gens,
      qs: d.qs.map(({ t, ...q }) => ({ ...q, tag: t ? tag(t) : undefined })),
      hunt: d.hunt, pairs: d.pairs, pairRel: d.pairRel,
    });
  }
  const SPELL_HINT = '낱말을 소리 내어 천천히 읽으면서 한 글자씩 손가락으로 짚어 봐. 글자 순서와 겹친 글자를 잘 살펴보자!';
  const COLORS = [['red', '빨간색'], ['blue', '파란색'], ['yellow', '노란색'], ['green', '초록색'], ['black', '검은색'], ['white', '하얀색']];

  /* =====================================================================
     1학기
     ===================================================================== */

  /* ---------- 1. 출신 나라 ---------- */
  const COUNTRIES = [['Korea', '한국'], ['China', '중국'], ['Japan', '일본'], ['Canada', '캐나다'], ['France', '프랑스'], ['Brazil', '브라질'], ['Egypt', '이집트'], ['Kenya', '케냐'], ['Spain', '스페인'], ['Mexico', '멕시코'], ['Australia', '호주'], ['India', '인도'], ['Vietnam', '베트남'], ['Italy', '이탈리아'], ['Germany', '독일']];
  const COUNTRY_CLUE = [['Korea', 'Kimchi comes from my country.'], ['Japan', 'Sushi comes from my country.'], ['Italy', 'Pizza comes from my country.'], ['China', 'Giant pandas live in my country.'], ['Australia', 'Kangaroos live in my country.'], ['Egypt', 'The Great Pyramid is in my country.'], ['France', 'The Eiffel Tower is in my country.'], ['Canada', 'Our flag has a red maple leaf.']];
  englishUnit('5-eng-1-1', {
    title: '출신 나라',
    sc: [
      ['처음 만난 친구에게 어느 나라에서 왔는지 궁금하면 Where are you from? 하고 물어봐.', { t: 'word', text: 'Where are you from?', sub: '너는 어느 나라에서 왔니?' }],
      ["대답할 때는 I'm from 뒤에 나라 이름을 붙여. I'm from Korea! 나는 한국에서 왔어.", { t: 'word', text: "I'm from Korea.", sub: '나는 한국에서 왔어.' }],
      ['나라 이름은 첫 글자를 늘 대문자로 써. Canada, France, Brazil처럼 말이야.', { t: 'list', items: ['캐나다 Canada', '프랑스 France', '브라질 Brazil', '이집트 Egypt'] }],
      ["다른 친구를 소개할 때는 He's from China. She's from Spain. 처럼 말하면 돼.", { t: 'pair', l: "He's from China.", r: "She's from Spain." }],
    ],
    words: [...COUNTRIES, ['country', '나라'], ['world', '세계'], ['flag', '국기']],
    spell: [...COUNTRIES, ['country', '나라'], ['world', '세계'], ['flag', '국기']],
    hints: {
      meaning: '나라 이름을 소리 내어 읽어 봐. 우리말 이름과 소리가 비슷한 경우가 많아!',
      spell: SPELL_HINT,
      order: '묻는 문장은 의문사가 맨 앞에 오고, 나라 이름 앞에는 출신을 나타내는 낱말이 와. 차례를 떠올려 봐!',
    },
    answer: () => {
      const pp = person(), [c, ck] = pick(COUNTRIES), [c2] = pick(COUNTRIES.filter((x) => x[0] !== c));
      return oneOf(
        () => Q(`${ck}에서 온 ${pp.ko}에게 'Where are you from?' 하고 물었어요. ${pp.ko}의 대답으로 알맞은 것은 무엇일까요?`, opts(`I'm from ${c}.`, [`I'm from ${c2}.`, `I from ${c}.`, `I'm ${c}.`, `You're from ${c}.`]), `I'm from ${c}.`, "어느 나라에서 왔는지 묻고 있어. '~에서 왔어'를 영어로 바르게 말했는지, 나라 이름도 맞는지 살펴봐!"),
        () => Q(`${pp.eun} ${ck}에서 온 ${pp.sex} 친구예요. 'Where is ${pp.p} from?'에 알맞은 대답은 무엇일까요?`, opts(`${pp.P}'s from ${c}.`, [`${pp.O}'s from ${c}.`, `${pp.P} from ${c}.`, `${pp.P}'s from ${c2}.`, `I'm from ${c}.`]), `${pp.P}'s from ${c}.`, '남자 친구와 여자 친구를 가리키는 말이 달라. 대답의 첫 낱말과 나라 이름을 모두 확인해 봐!'),
        () => Q(`대답이 'I'm from ${c}.'일 때 알맞은 질문은 무엇일까요?`, opts('Where are you from?', ['Where are you?', 'How old are you?', 'What is your name?', 'Who are you from?']), 'Where are you from?', "'I'm from ~'은 출신 나라를 말하는 대답이야. 어떤 질문에 이렇게 대답할지 생각해 봐!"),
      )();
    },
    blank: () => {
      const pp = person(), [c] = pick(COUNTRIES);
      return oneOf(
        () => Q(BQ, ['from', 'to', 'for', 'of'], 'from', '출신 나라를 물을 때 문장 끝에 오는 짧은 낱말이야. 대답 문장에서 같은 낱말을 찾아봐!', { p: dlg('Where are you ___?', `I'm from ${c}.`) }),
        () => Q(BQ, ['Where', 'What', 'Who', 'How'], 'Where', '대답이 나라 이름이지? 장소를 물을 때 쓰는 의문사를 떠올려 봐!', { p: dlg('___ are you from?', `I'm from ${c}.`) }),
        () => Q(`${sexNote(pp)} ${BQ}`, [`${pp.P}'s`, `${pp.O}'s`, "I'm", "You're"], `${pp.P}'s`, '친구가 남자인지 여자인지 먼저 확인하고, 그 친구를 가리키는 말을 골라 봐!', { p: dlg(`Where is ${pp.en} from?`, `___ from ${c}.`) }),
        () => Q(BQ, ['from', 'to', 'at', 'on'], 'from', '질문에 나온 낱말을 대답에서도 그대로 쓰면 돼. 질문을 다시 읽어 봐!', { p: dlg('Where are you from?', `I'm ___ ${c}.`) }),
      )();
    },
    order: ['Where are you from?', "I'm from Korea.", 'Where is he from?', 'She is from Canada.', 'My friend is from Japan.', 'Where is Tom from?'],
    read: () => {
      const pp = person(), [c, ck] = pick(COUNTRIES), age = R(10, 13);
      const p1 = `Hello, my name is ${pp.en}. I'm ${NUMW[age]} years old. I'm from ${c}.`;
      return oneOf(
        () => Q(`${pp.eun} 어느 나라에서 왔을까요?`, withOthers(ck, COUNTRIES.map((x) => x[1])), ck, "글에서 'from' 뒤에 나오는 나라 이름을 찾아 우리말로 바꿔 봐!", { p: p1 }),
        () => Q(`${pp.eun} 몇 살일까요?`, withOthers(`${age}살`, ['9살', '10살', '11살', '12살', '13살']), `${age}살`, "글에서 'years old' 앞에 있는 낱말을 찾아 숫자로 바꿔 봐!", { p: p1 }),
        () => { const [cc, clue] = pick(COUNTRY_CLUE); return Q(`${pp.eun} 어느 나라에서 왔을까요?`, withOthers(cc, COUNTRY_CLUE.map((x) => x[0])), cc, '글 속 단서를 잘 읽어 봐. 그 음식이나 동물, 건물로 유명한 나라를 떠올려 보자!', { p: `Hi, I'm ${pp.en}. ${clue} Where am I from?` }); },
      )();
    },
    qs: [
      { q: "'Where are you from?'에 알맞은 대답은 무엇일까요?", ch: ["I'm from Canada.", "I'm fine, thank you.", "I'm eleven years old.", "It's mine."], a: "I'm from Canada.", h: '어느 나라에서 왔는지 묻는 말이야. 나라 이름이 들어간 대답을 찾아봐!', t: 'answer' },
      { q: "우리말 뜻이 '독일'인 영어는 무엇일까요?", ch: ['Germany', 'Japan', 'Spain', 'Egypt'], a: 'Germany', h: '유럽에 있는 나라야. 영상과 낱말 공부에서 본 나라 이름을 떠올려 봐!', t: 'meaning' },
      { p: dlg('Where is Emma from?', "She's from France."), q: '에마는 어느 나라에서 왔을까요?', ch: ['프랑스', '스페인', '캐나다', '일본'], a: '프랑스', h: "대답에서 'from' 뒤에 있는 나라 이름을 읽어 봐!", t: 'reading' },
      { q: "우리말 뜻이 '중국'인 낱말을 바르게 쓴 것은 무엇일까요?", ch: ['China', 'Chian', 'Chaina', 'Cina'], a: 'China', h: SPELL_HINT, t: 'spelling' },
    ],
    hunt: [
      ["'캐나다'를 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'Canada', ['Canda', 'Kanada', 'Cenada']],
      ["'일본'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'Japan', ['China', 'Spain', 'India']],
      ['출신 나라를 물을 때 쓰는 의문사 팻말을 든 몬스터를 찾아라!', 'Where', ['What', 'Who', 'When']],
    ],
    pairs: [['한국', 'Korea'], ['중국', 'China'], ['일본', 'Japan'], ['캐나다', 'Canada'], ['프랑스', 'France'], ['브라질', 'Brazil'], ['이집트', 'Egypt'], ['호주', 'Australia']], pairRel: '우리말과 나라 이름',
  });

  /* ---------- 2. 물건 주인 묻기 ---------- */
  const ITEMS = [['bottle', '물병'], ['bag', '가방'], ['cap', '모자'], ['umbrella', '우산'], ['ruler', '자'], ['eraser', '지우개'], ['watch', '손목시계'], ['notebook', '공책'], ['jacket', '재킷'], ['pencil case', '필통']];
  const PAIR_ITEMS = [['shoes', '신발'], ['gloves', '장갑'], ['socks', '양말']];
  const SCHOOL_PLACES = [['classroom', '교실'], ['library', '도서관'], ['music room', '음악실'], ['playground', '운동장'], ['gym', '체육관']];
  englishUnit('5-eng-1-2', {
    title: '물건 주인 묻기',
    sc: [
      ['주인을 모르는 물건이 있으면 Whose bottle is this? 하고 물어. 이건 누구의 물병이니? 라는 뜻이야.', { t: 'word', text: 'Whose bottle is this?', sub: '이건 누구의 물병이니?' }],
      ["주인이 Tom이면 It's Tom's. 이름 뒤에 아포스트로피와 s를 붙이면 그 사람의 것이라는 뜻이 돼.", { t: 'word', text: "It's Tom's.", sub: '그건 톰의 것이야.' }],
      ['내 것은 mine, 네 것은 yours, 그의 것은 his, 그녀의 것은 hers야.', { t: 'list', items: ['mine 내 것', 'yours 네 것', 'his 그의 것', 'hers 그녀의 것'] }],
      ["신발처럼 여러 개면 Whose shoes are these? 하고 묻고, They're Mina's. 하고 대답해.", { t: 'pair', l: 'Whose shoes are these?', r: "They're Mina's." }],
    ],
    words: [...ITEMS, ['shoes', '신발'], ['gloves', '장갑'], ['mine', '내 것'], ['yours', '너의 것'], ['whose', '누구의']],
    spell: [['bottle', '물병'], ['umbrella', '우산'], ['ruler', '자'], ['eraser', '지우개'], ['watch', '손목시계'], ['notebook', '공책'], ['jacket', '재킷'], ['gloves', '장갑'], ['whose', '누구의']],
    hints: {
      meaning: '교실이나 가방 속 물건을 떠올려 봐. 영상에서 배운 소지품 낱말을 하나씩 읽어 보자!',
      spell: SPELL_HINT,
      order: '주인을 묻는 문장은 의문사와 물건 이름이 붙어서 맨 앞에 와. 내 것을 말할 때는 그 낱말이 문장 끝에 오지!',
    },
    answer: () => {
      const [o, o2] = twoPeople(), [it, ik] = pick(ITEMS), [pl, pk] = pick(PAIR_ITEMS);
      return oneOf(
        () => Q(`이 ${ik}의 주인은 ${o.ko}${kj(o.ko, '이에요', '예요')}. 'Whose ${it} is this?'에 알맞은 대답은 무엇일까요?`, opts(`It's ${o.en}'s.`, [`It's ${o.en}.`, `It's ${o2.en}'s.`, `They're ${o.en}'s.`]), `It's ${o.en}'s.`, '물건의 주인을 말할 때 이름 뒤에 무엇을 붙이는지 떠올려 봐. 주인 이름도 맞는지 확인하자!'),
        () => Q(`이 ${eun(ik)} 내 것이에요. 친구가 'Whose ${it} is this?' 하고 물으면 알맞은 대답은 무엇일까요?`, opts("It's mine.", ["It's my.", "It's me.", "It's yours.", "It's I."]), "It's mine.", "'내 것'을 한 낱말로 뭐라고 하는지 떠올려 봐. '나의', '나를'과는 다른 낱말이야!"),
        () => Q(`이 ${eun(pk)} ${o.ko}의 것이에요. 'Whose ${pl} are these?'에 알맞은 대답은 무엇일까요?`, opts(`They're ${o.en}'s.`, [`It's ${o.en}'s.`, `They're ${o.en}.`, `They're ${o2.en}'s.`]), `They're ${o.en}'s.`, '물건이 두 개 이상이면 무엇으로 가리키는지 생각해 봐. 주인 이름 뒤 모양도 확인하자!'),
        () => Q(`이 ${eun(ik)} ${o.ko}의 것이에요. ${sexNote(o)} 'Whose ${it} is this?'에 알맞은 대답은 무엇일까요?`, opts(`It's ${o.boy ? 'his' : 'hers'}.`, o.boy ? ["It's he.", "It's him.", "It's hers."] : ["It's she.", "It's her.", "It's his."]), `It's ${o.boy ? 'his' : 'hers'}.`, '남자 친구의 것은 그의 것, 여자 친구의 것은 그녀의 것이라고 해. 한 낱말로 쓰는 모양을 떠올려 봐!'),
      )();
    },
    blank: () => {
      const o = person(), [it, ik] = pick(ITEMS), [pl] = pick(PAIR_ITEMS);
      return oneOf(
        () => Q(BQ, ['Whose', 'Who', 'What', 'Where'], 'Whose', '대답이 누구의 물건인지 말하고 있지? 주인을 물을 때 쓰는 의문사를 떠올려 봐!', { p: dlg(`___ ${it} is this?`, `It's ${o.en}'s.`) }),
        () => Q(`'내 것'이라고 대답하려고 해요. ${BQ}`, ['mine', 'my', 'me', 'I'], 'mine', '나의, 나를, 내 것은 모두 모양이 달라. 물건 이름 없이 혼자 쓰는 낱말을 골라 봐!', { p: dlg(`Whose ${it} is this?`, "It's ___.") }),
        () => Q(`'내 ${ik}'${kj(ik, '이라고', '라고')} 대답하려고 해요. ${BQ}`, ['my', 'mine', 'me', 'I'], 'my', '빈칸 바로 뒤에 물건 이름이 있지? 물건 이름 앞에 붙는 낱말을 골라 봐!', { p: dlg(`Whose ${it} is this?`, `It's ___ ${it}.`) }),
        () => Q(`${sexNote(o)} ${BQ}`, o.boy ? ['his', 'he', 'him', 'hers'] : ['hers', 'her', 'she', 'his'], o.boy ? 'his' : 'hers', '친구가 남자인지 여자인지 확인하고, 그 친구의 것을 한 낱말로 말하는 모양을 골라 봐!', { p: dlg(`Is this ${o.en}'s ${it}?`, "Yes, it's ___.") }),
        () => Q(BQ, ['are', 'is', 'am', 'be'], 'are', '신발이나 장갑처럼 두 개가 한 쌍인 물건이야. these와 함께 쓰는 동사를 골라 봐!', { p: dlg(`Whose ${pl} ___ these?`, `They're ${o.en}'s.`) }),
      )();
    },
    order: ['Whose bag is this?', 'Whose shoes are these?', 'This umbrella is mine.', 'Is this your ruler?', "It's Tom's notebook.", 'That cap is not mine.'],
    read: () => {
      const [o, o2] = twoPeople(), [it, ik] = pick(ITEMS.filter((x) => x[0] !== 'pencil case')), [col, colk] = pick(COLORS), [pl, plk] = pick(SCHOOL_PLACES);
      const [col2, colk2] = pick(COLORS.filter((x) => x[0] !== col));
      const p1 = `I found a ${col} ${it} in the ${pl}. It has a name on it. It's ${o.en}'s!`;
      const p2 = `This ${col} ${it} is not mine. It's ${o.en}'s. My ${it} is ${col2}.`;
      return oneOf(
        () => Q(`글쓴이가 찾은 ${eun(ik)} 누구의 것일까요?`, prefer(`${o.ko}의 것`, [], ALL_KO_NAMES.map((n) => `${n}의 것`)), `${o.ko}의 것`, "글에서 's가 붙은 이름을 찾아봐. 그 사람이 주인이야!", { p: p1 }),
        () => Q(`글쓴이가 찾은 ${eun(ik)} 무슨 색일까요?`, withOthers(colk, COLORS.map((x) => x[1])), colk, '글에서 물건 이름 바로 앞에 있는 색깔 낱말을 찾아봐!', { p: p1 }),
        () => Q(`글쓴이는 ${eul(ik)} 어디에서 찾았을까요?`, withOthers(plk, SCHOOL_PLACES.map((x) => x[1])), plk, "글에서 'in the' 뒤에 나오는 장소를 찾아봐!", { p: p1 }),
        () => Q(`글쓴이의 ${eun(ik)} 무슨 색일까요?`, prefer(colk2, [colk], COLORS.map((x) => x[1])), colk2, "'not mine'은 내 것이 아니라는 뜻이야. 글쓴이의 물건을 말하는 마지막 문장을 읽어 봐!", { p: p2 }),
        () => Q(`${colk} ${eun(ik)} 누구의 것일까요?`, prefer(`${o.ko}의 것`, ['글쓴이의 것'], [o2.ko, ...ALL_KO_NAMES].map((n) => `${n}의 것`)), `${o.ko}의 것`, "'not mine'은 내 것이 아니라는 뜻이야. 바로 뒤 문장에서 주인을 찾아봐!", { p: p2 }),
      )();
    },
    qs: [
      { q: "'Whose cap is this?'에 알맞은 대답은 무엇일까요?", ch: ["It's mine.", "It's blue.", "It's sunny.", "I'm from Korea."], a: "It's mine.", h: '누구의 것인지 묻고 있어. 주인을 알려 주는 대답을 골라 봐!', t: 'answer' },
      { q: "우리말 뜻이 '우산'인 영어는 무엇일까요?", ch: ['umbrella', 'ruler', 'eraser', 'bottle'], a: 'umbrella', h: '비 오는 날 쓰는 물건이야. 영상에서 배운 소지품 낱말을 떠올려 봐!', t: 'meaning' },
      { p: dlg('Is this your eraser?', "No, it isn't. It's Yuna's."), q: '지우개는 누구의 것일까요?', ch: ['유나의 것', '대답한 친구의 것', '물어본 친구의 것', '선생님의 것'], a: '유나의 것', h: "'s가 붙은 이름을 찾아봐. 그 사람이 주인이야!", t: 'reading' },
      { q: "'내 것'이라는 뜻이 되도록 빈칸을 채울 때 알맞은 말은 무엇일까요? This bag is ___.", ch: ['mine', 'my', 'me', 'I'], a: 'mine', h: '물건 이름 없이 혼자 쓰여서 내 것을 뜻하는 낱말을 골라 봐!', t: 'blank' },
    ],
    hunt: [
      ["'내 것'을 뜻하는 팻말을 든 몬스터를 찾아라!", 'mine', ['my', 'me', 'yours']],
      ['물건의 주인을 묻는 의문사 팻말을 든 몬스터를 찾아라!', 'Whose', ['Where', 'What', 'When']],
      ["'물병'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'bottle', ['botle', 'battle', 'bottel']],
    ],
    pairs: [['물병', 'bottle'], ['가방', 'bag'], ['우산', 'umbrella'], ['지우개', 'eraser'], ['공책', 'notebook'], ['손목시계', 'watch'], ['내 것', 'mine'], ['너의 것', 'yours']], pairRel: '우리말과 영어',
  });

  /* ---------- 3. 하루 일과 ---------- */
  // [you 질문 모양, I 대답 모양, he/she 모양 (HIS 자리에 his/her), 우리말, 반말, 시각 범위(24시), '~할까요']
  const DAY = [
    ['get up', 'get up', 'gets up', '일어나요', '일어나', [6, 7], '일어날까요'],
    ['have breakfast', 'have breakfast', 'has breakfast', '아침을 먹어요', '아침을 먹어', [7, 8], '아침을 먹을까요'],
    ['go to school', 'go to school', 'goes to school', '학교에 가요', '학교에 가', [8, 9], '학교에 갈까요'],
    ['have lunch', 'have lunch', 'has lunch', '점심을 먹어요', '점심을 먹어', [12, 13], '점심을 먹을까요'],
    ['come home', 'come home', 'comes home', '집에 와요', '집에 와', [14, 15, 16], '집에 올까요'],
    ['do your homework', 'do my homework', 'does HIS homework', '숙제를 해요', '숙제를 해', [16, 17], '숙제를 할까요'],
    ['have dinner', 'have dinner', 'has dinner', '저녁을 먹어요', '저녁을 먹어', [18, 19], '저녁을 먹을까요'],
    ['go to bed', 'go to bed', 'goes to bed', '잠자리에 들어요', '잠자리에 들어', [21, 22], '잠자리에 들까요'],
  ];
  const h12 = (h) => (h > 12 ? h - 12 : h);
  const nearHour = (h) => pick([h - 1, h + 1].filter((x) => x >= 1 && x <= 12));
  englishUnit('5-eng-1-3', {
    title: '하루 일과',
    sc: [
      ['몇 시에 일어나는지 물을 때는 What time do you get up? 하고 말해.', { t: 'word', text: 'What time do you get up?', sub: '너는 몇 시에 일어나니?' }],
      ["대답은 I get up at 7. 시각 앞에는 at을 써. 7시 정각은 seven o'clock이라고도 해.", { t: 'word', text: 'I get up at 7.', sub: '나는 7시에 일어나.' }],
      ['하루 일과를 영어로 말해 보자. 일어나기, 아침 먹기, 학교 가기, 숙제하기, 잠자리에 들기!', { t: 'list', items: ['get up 일어나다', 'have breakfast 아침을 먹다', 'go to school 학교에 가다', 'do my homework 숙제를 하다', 'go to bed 잠자리에 들다'] }],
      ['친구 한 명의 일과를 말할 때는 동사 끝에 s나 es를 붙여. He gets up at 6. She goes to bed at 9.', { t: 'pair', l: 'He gets up at 6.', r: 'She goes to bed at 9.' }],
    ],
    words: [['get up', '일어나다'], ['have breakfast', '아침을 먹다'], ['have lunch', '점심을 먹다'], ['have dinner', '저녁을 먹다'], ['go to school', '학교에 가다'], ['come home', '집에 오다'], ['do my homework', '숙제를 하다'], ['go to bed', '잠자리에 들다'], ['wash my face', '세수하다'], ['brush my teeth', '이를 닦다'], ['take a shower', '샤워하다']],
    spell: [['breakfast', '아침 식사'], ['lunch', '점심 식사'], ['dinner', '저녁 식사'], ['homework', '숙제'], ['school', '학교'], ['shower', '샤워'], ['morning', '아침'], ['time', '시각'], ['teeth', '이(치아)']],
    hints: {
      meaning: '아침에 일어나서 잠들 때까지 하루를 차례대로 떠올려 봐. 영상에서 배운 일과 표현을 하나씩 읽어 보자!',
      spell: SPELL_HINT,
      order: '누가, 무엇을 하는지 먼저 말하고 시각은 문장 끝에 붙여. 묻는 문장은 의문사로 시작해!',
    },
    answer: () => {
      const pp = person(), d = pick(DAY), h = h12(pick(d[5])), h2 = nearHour(h), d2 = pick(DAY.filter((x) => x !== d));
      const he3 = d[2].replace('HIS', pp.his), base3 = d[1].replace('my', pp.his), oHe3 = d[2].replace('HIS', pp.boy ? 'her' : 'his');
      return oneOf(
        () => Q(`${pp.eun} 매일 ${h}시에 ${d[3]}. 친구가 'What time do you ${d[0]}?' 하고 물으면 ${pp.eun} 뭐라고 대답할까요?`, opts(`I ${d[1]} at ${h}.`, [`I ${d[1]} at ${h2}.`, `I ${d[1]} on ${h}.`, `I'm ${d[1]} at ${h}.`, `I ${d[1]} in ${h}.`]), `I ${d[1]} at ${h}.`, '몇 시인지 묻고 있어. 시각 앞에 쓰는 짧은 낱말과 시각 숫자를 함께 확인해 봐!'),
        () => Q(`'나는 ${h}시에 ${d[4]}.'${kj(d[4], '을', '를')} 영어로 바르게 말한 것은 무엇일까요?`, opts(`I ${d[1]} at ${h}.`, [`I ${d[1]} at ${h2}.`, `I ${d2[1]} at ${h}.`, `I ${d[1]} on ${h}.`]), `I ${d[1]} at ${h}.`, '하는 일과 시각을 하나씩 영어로 바꿔 봐. 시각 앞에 쓰는 낱말도 잊지 마!'),
        () => Q(`${pp.eun} 매일 ${h}시에 ${d[3]}. 'What time does ${pp.p} ${base3}?'에 알맞은 대답은 무엇일까요?`, opts(`${pp.P} ${he3} at ${h}.`, [`${pp.P} ${base3} at ${h}.`, `${pp.P} ${he3} at ${h2}.`, `${pp.O} ${oHe3} at ${h}.`]), `${pp.P} ${he3} at ${h}.`, '친구 한 명이 매일 하는 일을 말할 때는 동사 끝 모양이 바뀌어. 누구인지와 시각도 확인해 봐!'),
      )();
    },
    blank: () => {
      const pp = person(), d = pick(DAY), h = h12(pick(d[5]));
      return oneOf(
        () => Q(BQ, ['time', 'color', 'food', 'old'], 'time', '대답에 시각이 나오지? 몇 시인지 물을 때 의문사 바로 뒤에 오는 낱말을 떠올려 봐!', { p: dlg(`What ___ do you ${d[0]}?`, `I ${d[1]} at ${h}.`) }),
        () => Q(BQ, ['at', 'on', 'in', 'to'], 'at', '몇 시처럼 정확한 시각 앞에 쓰는 짧은 낱말이야!', { p: dlg(`What time do you ${d[0]}?`, `I ${d[1]} ___ ${h}.`) }),
        () => Q(`${sexNote(pp)} ${BQ}`, ['gets', 'get', 'getting', 'to get'], 'gets', '친구 한 명이 매일 하는 일을 말할 때는 동사 끝에 무엇이 붙는지 떠올려 봐!', { p: dlg(`What time does ${pp.en} get up?`, `${pp.P} ___ up at ${pick([6, 7])}.`) }),
        () => Q(BQ, [d[1], ...other(DAY, d, 3).map((x) => x[1])], d[1], '질문에 나온 일과를 대답에서도 똑같이 말해야 해. 질문을 다시 읽어 봐!', { p: dlg(`What time do you ${d[0]}?`, `I ___ at ${h}.`) }),
      )();
    },
    order: ['What time do you get up?', 'I get up at 7.', 'I go to bed at 10.', 'I have lunch at 12.', 'She gets up at 6.', 'He goes to school at 8.'],
    read: () => {
      const pp = person();
      let idx, hrs;
      do {
        idx = shuffle([...DAY.keys()]).slice(0, 3).sort((a, b) => a - b);
        hrs = idx.map((i) => pick(DAY[i][5]));
      } while (!(hrs[0] < hrs[1] && hrs[1] < hrs[2]) || new Set(hrs.map(h12)).size < 3);
      const p = idx.map((i, k) => `${k ? pp.P : pp.en} ${DAY[i][2].replace('HIS', pp.his)} at ${h12(hrs[k])}.`).join(' ');
      const k = R(0, 2), i = idx[k], hk = h12(hrs[k]);
      return R(0, 1)
        ? Q(`${pp.eun} 몇 시에 ${DAY[i][6]}?`, prefer(`${hk}시`, hrs.map((x) => `${h12(x)}시`), [5, 6, 7, 8, 9, 10, 11, 12].map((x) => `${x}시`)), `${hk}시`, '글에서 그 일을 하는 문장을 찾아 맨 끝의 숫자를 읽어 봐!', { p })
        : Q(`${pp.eun} ${hk}시에 무엇을 할까요?`, prefer(DAY[i][3], idx.map((j) => DAY[j][3]), DAY.map((x) => x[3])), DAY[i][3], '글에서 그 시각이 나오는 문장을 찾아 무엇을 하는지 우리말로 바꿔 봐!', { p });
    },
    qs: [
      { q: "'What time do you go to bed?'에 알맞은 대답은 무엇일까요?", ch: ['I go to bed at 9.', 'I go to bed in Seoul.', 'I go to school at 9.', 'I went to bed.'], a: 'I go to bed at 9.', h: '몇 시인지 묻고 있어. 잠자리에 드는 시각을 말한 대답을 찾아봐!', t: 'answer' },
      { q: "우리말 뜻이 '아침을 먹다'인 영어는 무엇일까요?", ch: ['have breakfast', 'have dinner', 'have lunch', 'get up'], a: 'have breakfast', h: '아침, 점심, 저녁 식사를 각각 영어로 뭐라고 하는지 떠올려 봐!', t: 'meaning' },
      { p: 'I get up at 6. I go to school at 8. I come home at 3.', q: '글쓴이는 몇 시에 학교에 갈까요?', ch: ['8시', '6시', '3시', '9시'], a: '8시', h: "'school'이 들어간 문장을 찾아 맨 끝의 숫자를 읽어 봐!", t: 'reading' },
      { q: '빈칸에 알맞은 말은 무엇일까요? I have lunch ___ 12.', ch: ['at', 'on', 'in', 'to'], a: 'at', h: '정확한 시각 앞에 쓰는 짧은 낱말을 떠올려 봐!', t: 'blank' },
    ],
    hunt: [
      ["'일어나다'를 뜻하는 팻말을 든 몬스터를 찾아라!", 'get up', ['go to bed', 'sit down', 'wash']],
      ['시각 앞에 쓰는 낱말 팻말을 든 몬스터를 찾아라!', 'at', ['on', 'in', 'to']],
      ["'숙제'를 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'homework', ['homwork', 'housework', 'homewrok']],
    ],
    pairs: [['일어나다', 'get up'], ['아침을 먹다', 'have breakfast'], ['학교에 가다', 'go to school'], ['점심을 먹다', 'have lunch'], ['숙제를 하다', 'do my homework'], ['잠자리에 들다', 'go to bed']], pairRel: '우리말과 영어 일과',
  });

  /* ---------- 4. 허락 구하기 ---------- */
  // [Can I ~?, 우리말 부탁, 금지 표지판 (없으면 '')]
  const ASK = [
    ['take a picture', '사진을 찍어도 될까요', '사진 촬영 금지'],
    ['eat here', '여기서 먹어도 될까요', '음식을 먹지 마세요'],
    ['swim here', '여기서 수영해도 될까요', '수영 금지'],
    ['touch it', '그것을 만져도 될까요', '손대지 마세요'],
    ['feed the ducks', '오리에게 먹이를 줘도 될까요', '먹이를 주지 마세요'],
    ['ride my bike here', '여기서 자전거를 타도 될까요', '자전거 금지'],
    ['run here', '여기서 뛰어도 될까요', '뛰지 마세요'],
    ['sit here', '여기 앉아도 될까요', ''],
    ['use your pen', '네 펜을 써도 될까요', ''],
    ['open the window', '창문을 열어도 될까요', ''],
    ['come in', '들어가도 될까요', ''],
  ];
  const SIGNED = ASK.filter((x) => x[2]);
  const ALLOW = ['Sure.', 'Yes, you can.', 'Of course.', 'Sure, go ahead.'];
  const REFUSE = ["Sorry, you can't.", "No, you can't."];
  const YES_NO = ['Yes, you can.', "No, you can't.", 'Yes, I am.', "No, it isn't."];
  const PUBLIC = [
    { en: 'museum', ko: '박물관', clue: 'You can see old things here.', rules: [['take pictures', '사진을 찍어도', 1], ['touch the paintings', '그림을 만져도', 0], ['eat food', '음식을 먹어도', 0], ['run', '뛰어다녀도', 0]] },
    { en: 'library', ko: '도서관', clue: 'You can read many books here.', rules: [['borrow books', '책을 빌려도', 1], ['use the computers', '컴퓨터를 써도', 1], ['talk loudly', '큰 소리로 떠들어도', 0], ['eat snacks', '과자를 먹어도', 0]] },
    { en: 'zoo', ko: '동물원', clue: 'You can see many animals here.', rules: [['take pictures', '사진을 찍어도', 1], ['feed the animals', '동물에게 먹이를 줘도', 0], ['touch the animals', '동물을 만져도', 0]] },
    { en: 'swimming pool', ko: '수영장', clue: 'You can swim here.', rules: [['take a shower', '샤워를 해도', 1], ['run', '뛰어다녀도', 0], ['eat food', '음식을 먹어도', 0]] },
  ];
  englishUnit('5-eng-1-4', {
    title: '허락 구하기',
    sc: [
      ['무언가 해도 되는지 물을 때는 Can I로 시작해. Can I take a picture? 사진을 찍어도 될까요?', { t: 'word', text: 'Can I take a picture?', sub: '사진을 찍어도 될까요?' }],
      ['괜찮으면 Sure! 또는 Yes, you can. 하고 허락해 줘.', { t: 'list', items: ['Sure. 물론이지.', 'Yes, you can. 응, 돼.', 'Of course. 당연하지.'] }],
      ["안 될 때는 Sorry, you can't. 미안하지만 안 돼, 라는 뜻이야.", { t: 'word', text: "Sorry, you can't.", sub: '미안하지만 안 돼.' }],
      ['박물관이나 도서관 같은 공공장소에서는 표지판의 규칙을 잘 지켜야 해!', { t: 'list', items: ['박물관 museum', '도서관 library', '동물원 zoo', '공원 park'] }],
    ],
    words: [['picture', '사진'], ['museum', '박물관'], ['library', '도서관'], ['zoo', '동물원'], ['park', '공원'], ['touch', '만지다'], ['feed', '먹이를 주다'], ['sign', '표지판'], ['rule', '규칙'], ['quiet', '조용한'], ['sure', '물론이지']],
    spell: [['picture', '사진'], ['museum', '박물관'], ['library', '도서관'], ['touch', '만지다'], ['quiet', '조용한'], ['rule', '규칙'], ['sign', '표지판']],
    hints: {
      meaning: '공공장소와 규칙에 관한 낱말이야. 영상에서 본 장소와 표지판을 떠올려 봐!',
      spell: SPELL_HINT,
      order: '묻는 문장인지 말하는 문장인지 끝의 문장 부호를 먼저 보고, 누가 무엇을 하는지 차례대로 놓아 봐!',
    },
    answer: () => {
      const s = pick(SIGNED), a = pick(ASK), a2 = pick(ASK.filter((x) => x !== a)), no = pick(REFUSE), yes = pick(ALLOW);
      return oneOf(
        () => Q(`'${s[2]}' 표지판이 있는 곳이에요. 친구가 'Can I ${s[0]}?' 하고 물으면 알맞은 대답은 무엇일까요?`, [no, ...shuffle(ALLOW)], no, '표지판이 무엇을 하지 말라고 하는지 생각해 봐. 허락할 수 있을까, 없을까?'),
        () => Q(`친구가 'Can I ${a[0]}?' 하고 물었어요. 괜찮다고 허락할 때 알맞은 말은 무엇일까요?`, [yes, ...REFUSE, 'No, thank you.'], yes, '허락할 때는 좋다는 뜻의 말을 해. 거절하는 말을 빼고 생각해 봐!'),
        () => Q(`'${a[1]}?'${kj(a[1], '을', '를')} 영어로 바르게 말한 것은 무엇일까요?`, opts(`Can I ${a[0]}?`, [`Can you ${a[0]}?`, `I can ${a[0]}.`, `Can I ${a2[0]}?`, `Do I ${a[0]}?`]), `Can I ${a[0]}?`, '허락을 구할 때는 할 수 있다는 뜻의 낱말로 시작하고 그 뒤에 내가 와. 하려는 행동도 맞는지 확인해 봐!'),
      )();
    },
    blank: () => {
      const s = pick(SIGNED), a = pick(ASK), [ph, ans, wr] = pick([['a picture', 'take', ['eat', 'sit', 'swim']], ['my bike here', 'ride', ['eat', 'swim', 'read']], ['the window', 'open', ['eat', 'swim', 'ride']]]);
      return oneOf(
        () => Q(BQ, ['Can', 'Am', 'Is', 'Are'], 'Can', '허락을 구할 때 문장 맨 앞에 오는 낱말이야. 할 수 있다는 뜻을 떠올려 봐!', { p: dlg(`___ I ${a[0]}?`, 'Sure. Go ahead.') }),
        () => Q(`'${s[2]}' 표지판이 있어요. ${BQ}`, ["can't", 'can', "aren't", "don't"], "can't", '표지판이 하지 말라고 하지? 허락하지 않을 때 쓰는 말을 골라 봐!', { p: dlg(`Can I ${s[0]}?`, 'Sorry, you ___.') }),
        () => Q(BQ, ['Yes', 'No', 'Sorry', 'Hello'], 'Yes', '뒤에 할 수 있다고 했지? 그 말과 어울리는 첫 낱말을 골라 봐!', { p: dlg(`Can I ${a[0]}?`, '___, you can.') }),
        () => Q(BQ, [ans, ...wr], ans, '빈칸 뒤에 나온 낱말과 어울리는 동작을 떠올려 봐!', { p: dlg(`Can I ___ ${ph}?`, 'Sure.') }),
      )();
    },
    order: ['Can I take a picture?', 'Can I sit here?', 'You can sit here.', "You can't eat here.", 'Can I use your pen?', 'Can I open the window?'],
    read: () => {
      const pl = pick(PUBLIC), can = pick(pl.rules.filter((r) => r[2])), cant = pick(pl.rules.filter((r) => !r[2]));
      const p = `${pl.clue} You can ${can[0]}. But you can't ${cant[0]}.`, r = pick([can, cant]), ans = r[2] ? 'Yes, you can.' : "No, you can't.";
      return R(0, 1)
        ? Q('이 안내문은 어디에서 볼 수 있을까요?', withOthers(pl.ko, PUBLIC.map((x) => x.ko)), pl.ko, '첫 문장에 이곳에서 무엇을 할 수 있는지 나와 있어. 그런 곳이 어디일지 떠올려 봐!', { p })
        : Q(`이곳에서 ${r[1]} 될까요?`, [ans, ...YES_NO.filter((x) => x !== ans)], ans, '글에서 그 행동이 나오는 문장을 찾아봐. 할 수 없다는 모양인지 살펴보자!', { p });
    },
    qs: [
      { q: "'Can I eat here?'에 거절하는 대답은 무엇일까요?", ch: ["Sorry, you can't.", 'Sure.', 'Yes, you can.', 'Of course.'], a: "Sorry, you can't.", h: '안 된다고 말할 때는 미안하다는 말을 먼저 하고 할 수 없다고 말해!', t: 'answer' },
      { q: "우리말 뜻이 '표지판'인 영어는 무엇일까요?", ch: ['sign', 'rule', 'picture', 'museum'], a: 'sign', h: '길이나 건물에 붙어서 규칙을 알려 주는 판이야. 영상에서 배운 낱말을 떠올려 봐!', t: 'meaning' },
      { p: "This is the library. You can read books here. But you can't eat snacks.", q: '도서관에서 하면 안 되는 일은 무엇일까요?', ch: ['과자 먹기', '책 읽기', '책 고르기', '조용히 앉기'], a: '과자 먹기', h: '할 수 없다는 모양이 나오는 마지막 문장을 읽어 봐!', t: 'reading' },
      { q: '빈칸에 알맞은 말은 무엇일까요? ___ I sit here?', ch: ['Can', 'Am', 'Is', 'Are'], a: 'Can', h: '허락을 구하는 문장의 첫 낱말이야. 할 수 있다는 뜻을 떠올려 봐!', t: 'blank' },
    ],
    hunt: [
      ['허락을 구할 때 문장 맨 앞에 쓰는 팻말을 든 몬스터를 찾아라!', 'Can', ['Am', 'Is', 'Are']],
      ['허락할 때 하는 말 팻말을 든 몬스터를 찾아라!', 'Sure.', ['Sorry.', 'No.', 'Bye.']],
      ["'박물관'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'museum', ['musium', 'mueseum', 'library']],
    ],
    pairs: [['사진', 'picture'], ['박물관', 'museum'], ['도서관', 'library'], ['만지다', 'touch'], ['먹이를 주다', 'feed'], ['표지판', 'sign'], ['물론이지.', 'Sure.'], ['미안하지만 안 돼.', "Sorry, you can't."]], pairRel: '우리말과 영어',
  });

  /* ---------- 5. 좋아하는 과목 ---------- */
  const SUBJ = [['Korean', '국어'], ['English', '영어'], ['math', '수학'], ['science', '과학'], ['social studies', '사회'], ['music', '음악'], ['art', '미술'], ['P.E.', '체육']];
  // [과목, 우리말, 하는 활동, 활동 우리말, 까닭 문장]
  const SUBJ_ACT = [
    ['art', '미술', 'draw pictures', '그림 그리기', 'Because I like to draw.'],
    ['music', '음악', 'sing songs', '노래 부르기', 'Because I like to sing.'],
    ['P.E.', '체육', 'play soccer', '축구하기', 'Because I like sports.'],
    ['math', '수학', 'solve number puzzles', '숫자 퍼즐 풀기', 'Because I like numbers.'],
    ['social studies', '사회', 'read maps', '지도 보기', 'Because I like maps.'],
    ['science', '과학', 'do experiments', '실험하기', ''],
  ];
  const WHY_SUBJ = SUBJ_ACT.filter((x) => x[4]);
  const WEEKDAYS = [['Monday', '월요일'], ['Tuesday', '화요일'], ['Wednesday', '수요일'], ['Thursday', '목요일'], ['Friday', '금요일']];
  englishUnit('5-eng-1-5', {
    title: '좋아하는 과목',
    sc: [
      ["가장 좋아하는 과목을 물을 때는 What's your favorite subject? 라고 해.", { t: 'word', text: "What's your favorite subject?", sub: '네가 가장 좋아하는 과목은 뭐니?' }],
      ["대답은 It's art. 또는 My favorite subject is art. 처럼 말해.", { t: 'word', text: "It's art.", sub: '미술이야.' }],
      ['과목 이름을 알아보자. 국어는 Korean, 수학은 math, 과학은 science, 사회는 social studies!', { t: 'list', items: ['국어 Korean', '수학 math', '과학 science', '사회 social studies'] }],
      ['음악은 music, 미술은 art, 체육은 P.E., 영어는 English야.', { t: 'list', items: ['음악 music', '미술 art', '체육 P.E.', '영어 English'] }],
      ['좋아하는 까닭을 물으면 Because로 대답해. Because I like to draw!', { t: 'pair', l: 'Why do you like art?', r: 'Because I like to draw.' }],
    ],
    words: [...SUBJ, ['subject', '과목'], ['favorite', '가장 좋아하는'], ['because', '왜냐하면']],
    spell: [['Korean', '국어'], ['English', '영어'], ['science', '과학'], ['music', '음악'], ['subject', '과목'], ['favorite', '가장 좋아하는'], ['because', '왜냐하면']],
    hints: {
      meaning: '시간표에 있는 과목을 떠올려 봐. 그 시간에 무엇을 하는지 생각하면 쉬워!',
      spell: SPELL_HINT,
      order: '누가 무엇을 좋아하는지 차례대로 놓아 봐. 까닭을 말할 때는 왜냐하면이라는 낱말로 시작해!',
    },
    answer: () => {
      const pp = person(), [s, sk] = pick(SUBJ), [s2, s3] = other(SUBJ.map((x) => x[0]), s, 2), sa = pick(SUBJ_ACT), w = pick(WHY_SUBJ);
      return oneOf(
        () => Q(`${sk} 시간을 가장 좋아하는 ${pp.ko}에게 'What's your favorite subject?' 하고 물었어요. 알맞은 대답은 무엇일까요?`, opts(`It's ${dot(s)}`, [`It's ${dot(s2)}`, `It's ${dot(s3)}`, `I'm ${dot(s)}`, 'Yes, I do.']), `It's ${dot(s)}`, '가장 좋아하는 과목을 묻고 있어. 과목 이름이 맞는지 꼭 확인해 봐!'),
        () => Q(`${pp.eun} ${eul(sa[3])} 아주 좋아해서 그 활동을 하는 과목을 가장 좋아해요. 'What's your favorite subject?'에 ${pp.ko}의 대답으로 알맞은 것은 무엇일까요?`, opts(`It's ${dot(sa[0])}`, SUBJ_ACT.filter((x) => x !== sa).map((x) => `It's ${dot(x[0])}`)), `It's ${dot(sa[0])}`, '그 활동을 어느 과목 시간에 하는지 떠올려 보고, 그 과목의 영어 이름을 찾아봐!'),
        () => Q(`'Why do you like ${w[0]}?'에 알맞은 대답은 무엇일까요?`, withOthers(w[4], WHY_SUBJ.map((x) => x[4])), w[4], '그 과목 시간에 무엇을 하는지 떠올려 봐. 과목과 어울리는 까닭을 골라 봐!'),
      )();
    },
    blank: () => {
      const [s] = pick(SUBJ), w = pick(WHY_SUBJ);
      return oneOf(
        () => Q(BQ, ['subject', 'color', 'food', 'animal'], 'subject', '대답에 나온 낱말이 무엇의 이름인지 생각해 봐. 국어, 수학 같은 것을 묶어 부르는 말이야!', { p: dlg("What's your favorite ___?", `It's ${dot(s)}`) }),
        () => Q(BQ, ['My', 'I', 'Me', 'Mine'], 'My', "'나의'라는 뜻으로 낱말 앞에 붙는 말을 골라 봐!", { p: dlg("What's your favorite subject?", `___ favorite subject is ${dot(s)}`) }),
        () => Q(BQ, ['Because', 'So', 'And', 'But'], 'Because', '까닭을 물으면 왜냐하면이라는 뜻의 낱말로 대답을 시작해!', { p: dlg(`Why do you like ${w[0]}?`, w[4].replace('Because', '___')) }),
        () => Q(BQ, ['Why', 'What', 'Who', 'Where'], 'Why', '대답이 까닭을 말하고 있어. 까닭을 묻는 의문사를 떠올려 봐!', { p: dlg(`___ do you like ${w[0]}?`, w[4]) }),
      )();
    },
    order: ['I like music very much.', 'Why do you like art?', 'Because I like to draw.', 'Art is my favorite.', 'I like to sing songs.', 'I love math class.'],
    read: () => {
      const pp = person(), sa = pick(SUBJ_ACT), [day, dayk] = pick(WEEKDAYS), [a, b, c, miss] = shuffle(SUBJ);
      const p1 = `Hi, I'm ${pp.en}. My favorite subject is ${dot(sa[0])} I like to ${sa[2]}.`;
      const p2 = `It's ${day} today. I have ${a[0]}, ${b[0]}, and ${dot(c[0])} I like ${b[0]} the most.`;
      return oneOf(
        () => Q(`${pp.eun} 어떤 과목을 가장 좋아할까요?`, withOthers(sa[1], SUBJ.map((x) => x[1])), sa[1], "글에서 'favorite subject' 뒤에 나오는 낱말을 찾아봐!", { p: p1 }),
        () => Q(`${pp.eun} 무엇을 좋아할까요?`, withOthers(sa[3], SUBJ_ACT.map((x) => x[3])), sa[3], '마지막 문장을 읽고 우리말로 바꿔 봐!', { p: p1 }),
        () => Q(`${dayk}에 없는 과목은 무엇일까요?`, [miss[1], a[1], b[1], c[1]], miss[1], '글에 나온 과목을 하나씩 우리말로 바꿔 보고, 보기와 맞춰 봐!', { p: p2 }),
        () => Q('글쓴이가 가장 좋아하는 과목은 무엇일까요?', prefer(b[1], [a[1], c[1]], SUBJ.map((x) => x[1])), b[1], "마지막 문장에서 'the most' 앞에 나오는 과목을 찾아봐!", { p: p2 }),
      )();
    },
    qs: [
      { q: "'What's your favorite subject?'에 알맞은 대답은 무엇일까요?", ch: ["It's science.", "It's Monday.", "It's sunny.", "It's mine."], a: "It's science.", h: '가장 좋아하는 과목을 묻고 있어. 과목 이름이 들어간 대답을 찾아봐!', t: 'answer' },
      { q: "우리말 뜻이 '체육'인 영어는 무엇일까요?", ch: ['P.E.', 'art', 'music', 'math'], a: 'P.E.', h: '운동장에서 달리고 공을 차는 과목이야. 두 글자로 줄여 쓰는 이름을 떠올려 봐!', t: 'meaning' },
      { p: "I'm Sora. My favorite subject is music. I like to sing songs.", q: '소라가 가장 좋아하는 과목은 무엇일까요?', ch: ['음악', '미술', '체육', '과학'], a: '음악', h: "'favorite subject' 뒤에 나오는 낱말을 찾아봐!", t: 'reading' },
      { q: "우리말 뜻이 '과학'인 낱말을 바르게 쓴 것은 무엇일까요?", ch: ['science', 'sciense', 'scince', 'siance'], a: 'science', h: SPELL_HINT, t: 'spelling' },
    ],
    hunt: [
      ["'미술'을 뜻하는 영어 팻말을 든 몬스터를 찾아라!", 'art', ['music', 'math', 'P.E.']],
      ['까닭을 물을 때 쓰는 의문사 팻말을 든 몬스터를 찾아라!', 'Why', ['Who', 'What', 'Where']],
      ["'과목'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'subject', ['subjet', 'sabject', 'science']],
    ],
    pairs: [['국어', 'Korean'], ['영어', 'English'], ['수학', 'math'], ['과학', 'science'], ['사회', 'social studies'], ['음악', 'music'], ['미술', 'art'], ['체육', 'P.E.']], pairRel: '과목과 영어 이름',
  });

  /* ---------- 6. 방학 계획 ---------- */
  // [동사, 나머지, -ing, 과거 (현재와 모양이 같으면 ''), 3인칭, 우리말 (~할 거예요), 짧은 우리말, 계절 s(여름)/w(겨울)/a(둘 다)]
  const PLANS = [
    ['go', 'camping', 'going', 'went', 'goes', '캠핑을 갈 거예요', '캠핑 가기', 's'],
    ['go', 'fishing', 'going', 'went', 'goes', '낚시를 갈 거예요', '낚시하러 가기', 's'],
    ['go', 'to the beach', 'going', 'went', 'goes', '해변에 갈 거예요', '해변에 가기', 's'],
    ['learn', 'to swim', 'learning', 'learned', 'learns', '수영을 배울 거예요', '수영 배우기', 's'],
    ['visit', 'Grandma', 'visiting', 'visited', 'visits', '할머니 댁에 갈 거예요', '할머니 댁 가기', 'a'],
    ['ride', 'my bike', 'riding', 'rode', 'rides', '자전거를 탈 거예요', '자전거 타기', 'a'],
    ['learn', 'taekwondo', 'learning', 'learned', 'learns', '태권도를 배울 거예요', '태권도 배우기', 'a'],
    ['read', 'many books', 'reading', '', 'reads', '책을 많이 읽을 거예요', '책 읽기', 'a'],
    ['go', 'skiing', 'going', 'went', 'goes', '스키를 타러 갈 거예요', '스키 타기', 'w'],
    ['make', 'a snowman', 'making', 'made', 'makes', '눈사람을 만들 거예요', '눈사람 만들기', 'w'],
  ];
  const SEASONS = [['summer', '여름', 's'], ['winter', '겨울', 'w']];
  const plansFor = (se) => PLANS.filter((x) => x[7] === 'a' || x[7] === se[2]);
  const baseOf = (x) => `${x[0]} ${x[1]}`;
  const TRIP_CITY = { s: [['Busan', '부산'], ['Jeju', '제주도'], ['Sokcho', '속초'], ['Gangneung', '강릉']], w: [['Pyeongchang', '평창'], ['Gangneung', '강릉']] };
  const ALL_CITY_KO = ['부산', '제주도', '속초', '강릉', '평창', '서울', '인천'];
  englishUnit('5-eng-1-6', {
    title: '방학 계획',
    sc: [
      ['방학에 무엇을 할지 물을 때는 What will you do this summer? 라고 해.', { t: 'word', text: 'What will you do this summer?', sub: '이번 여름에 뭐 할 거니?' }],
      ["앞으로 할 일은 will로 말해. I will을 줄이면 I'll! I'll go camping. 나는 캠핑을 갈 거야.", { t: 'word', text: "I'll go camping.", sub: '나는 캠핑을 갈 거야.' }],
      ['will 뒤에는 동사의 원래 모양이 와. going이나 went가 아니라 go를 써야 해!', { t: 'list', items: ["I'll go camping. (O)", "I'll going camping. (X)", "I'll went camping. (X)"] }],
      ['방학 계획을 말해 보자. 할머니 댁 가기, 수영 배우기, 해변 가기, 눈사람 만들기!', { t: 'list', items: ['visit Grandma 할머니 댁에 가다', 'learn to swim 수영을 배우다', 'go to the beach 해변에 가다', 'make a snowman 눈사람을 만들다'] }],
    ],
    words: [['summer', '여름'], ['winter', '겨울'], ['vacation', '방학'], ['camping', '캠핑'], ['beach', '해변'], ['plan', '계획'], ['trip', '여행'], ['fishing', '낚시'], ['snowman', '눈사람'], ['grandparents', '조부모님']],
    spell: [['summer', '여름'], ['winter', '겨울'], ['vacation', '방학'], ['camping', '캠핑'], ['beach', '해변'], ['fishing', '낚시'], ['snowman', '눈사람'], ['plan', '계획'], ['trip', '여행']],
    hints: {
      meaning: '방학에 하고 싶은 일을 떠올려 봐. 영상에서 배운 계절과 활동 낱말을 하나씩 읽어 보자!',
      spell: SPELL_HINT,
      order: '누가 할지 먼저 말하고, 그다음 할 거라는 말과 할 일을 차례대로 놓아 봐!',
    },
    answer: () => {
      const pp = person(), se = pick(SEASONS), list = plansFor(se), x = pick(list), x2 = pick(list.filter((y) => y !== x));
      const wrongs = [`I'll ${x[2]} ${x[1]}.`, x[3] && `I ${x[3]} ${x[1]}.`, `I'll ${baseOf(x2)}.`, `I ${x[4]} ${x[1]}.`];
      return oneOf(
        () => Q(`${pp.eun} 이번 ${se[1]} 방학에 ${x[5]}. 'What will you do this ${se[0]}?'에 ${pp.ko}의 대답으로 알맞은 것은 무엇일까요?`, opts(`I'll ${baseOf(x)}.`, wrongs), `I'll ${baseOf(x)}.`, '앞으로 할 일을 말할 때는 동사의 원래 모양을 써. 계획한 일이 맞는지도 확인해 봐!'),
        () => Q(`대답이 'I'll ${baseOf(x)}.'일 때 알맞은 질문은 무엇일까요?`, ['What will you do?', 'What did you do?', 'What do you do?', 'Where are you from?'], 'What will you do?', '대답이 앞으로 할 일을 말하고 있지? 같은 때를 묻는 질문을 찾아봐!'),
        () => Q(`${pp.eun} 이번 ${se[1]} 방학에 ${x[5]}. 'What will ${pp.p} do this ${se[0]}?'에 알맞은 대답은 무엇일까요?`, opts(`${pp.P}'ll ${baseOf(x)}.`, [`${pp.P}'ll ${x[2]} ${x[1]}.`, `${pp.O}'ll ${baseOf(x)}.`, x[3] && `${pp.P} ${x[3]} ${x[1]}.`, `${pp.P}'ll ${baseOf(x2)}.`]), `${pp.P}'ll ${baseOf(x)}.`, '누구에 대한 대답인지, 앞으로 할 일을 바른 모양으로 말했는지 하나씩 확인해 봐!'),
      )();
    },
    blank: () => {
      const pp = person(), se = pick(SEASONS), x = pick(plansFor(se));
      return oneOf(
        () => Q(BQ, ['will', 'are', 'is', 'does'], 'will', '대답이 앞으로 할 일을 말하지? 미래의 일을 물을 때 쓰는 낱말을 떠올려 봐!', { p: dlg(`What ___ you do this ${se[0]}?`, `I'll ${baseOf(x)}.`) }),
        () => Q(BQ, [x[0], x[2], x[4], x[3] || `to ${x[0]}`], x[0], "'ll 뒤에는 동사의 원래 모양이 와. 꼬리가 붙지 않은 낱말을 골라 봐!", { p: dlg(`What will you do this ${se[0]}?`, `I'll ___ ${x[1]}.`) }),
        () => Q(BQ, ["I'll", "I'm", "It's", "You're"], "I'll", "앞으로 할 일을 말하는 대답이야. '나는 ~할 거야'를 줄여 쓴 말을 골라 봐!", { p: dlg(`What will you do this ${se[0]}?`, `___ ${baseOf(x)}.`) }),
        () => Q(`${sexNote(pp)} ${BQ}`, [`${pp.P}'ll`, `${pp.O}'ll`, "I'll", "It's"], `${pp.P}'ll`, '질문에 나온 친구를 가리키는 말을 써야 해. 남자인지 여자인지 확인해 봐!', { p: dlg(`What will ${pp.en} do this ${se[0]}?`, `___ ${baseOf(x)}.`) }),
      )();
    },
    order: ["I'll go camping.", 'What will you do?', 'I will visit Grandma.', "I'll learn to swim.", 'We will go to the beach.', "She'll make a snowman."],
    read: () => {
      const pp = person(), se = pick(SEASONS), [city, cityk] = pick(TRIP_CITY[se[2]]), x = pick(plansFor(se));
      const p = `Hi, I'm ${pp.en}. This ${se[0]}, I'll go to ${city} with my family. I'll ${baseOf(x)} there.`;
      return oneOf(
        () => Q(`${pp.eun} 이번 방학에 어디에 갈까요?`, withOthers(cityk, ALL_CITY_KO), cityk, "글에서 'go to' 뒤에 나오는 장소를 찾아봐!", { p }),
        () => Q(`${pp.eun} 그곳에서 무엇을 할까요?`, withOthers(x[6], PLANS.map((y) => y[6])), x[6], '마지막 문장에서 그곳에서 할 일을 읽고 우리말로 바꿔 봐!', { p }),
        () => Q(`${pp.eun} 언제 그곳에 갈까요?`, [`${se[1]} 방학`, `${se[2] === 's' ? '겨울' : '여름'} 방학`, '봄 방학', '오늘 저녁'], `${se[1]} 방학`, "글에서 'This' 뒤에 나오는 계절 낱말을 찾아봐!", { p }),
      )();
    },
    qs: [
      { q: "'What will you do this winter?'에 알맞은 대답은 무엇일까요?", ch: ["I'll go skiing.", 'I went skiing.', "I'm from Korea.", "It's mine."], a: "I'll go skiing.", h: '앞으로 할 일을 묻고 있어. 미래를 나타내는 모양의 대답을 찾아봐!', t: 'answer' },
      { q: "우리말 뜻이 '방학'인 영어는 무엇일까요?", ch: ['vacation', 'summer', 'winter', 'plan'], a: 'vacation', h: '학교에 가지 않고 쉬는 긴 기간을 뜻해. 영상에서 배운 낱말을 떠올려 봐!', t: 'meaning' },
      { p: "This summer, I'll go to Jeju with my family. I'll swim in the sea.", q: '글쓴이는 여름에 어디에 갈까요?', ch: ['제주도', '부산', '서울', '강릉'], a: '제주도', h: "'go to' 뒤에 나오는 장소를 찾아봐!", t: 'reading' },
      { q: "빈칸에 알맞은 말은 무엇일까요? I'll ___ my grandparents.", ch: ['visit', 'visiting', 'visited', 'visits'], a: 'visit', h: "'ll 뒤에는 동사의 원래 모양이 와!", t: 'blank' },
    ],
    hunt: [
      ['앞으로 할 일을 말할 때 쓰는 팻말을 든 몬스터를 찾아라!', 'will', ['did', 'was', 'is']],
      ["'여름'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'summer', ['winter', 'sumer', 'spring']],
      ["'캠핑'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'camping', ['fishing', 'campping', 'skiing']],
    ],
    pairs: [['여름', 'summer'], ['겨울', 'winter'], ['방학', 'vacation'], ['캠핑', 'camping'], ['해변', 'beach'], ['계획', 'plan'], ['여행', 'trip'], ['눈사람', 'snowman']], pairRel: '우리말과 영어',
  });

  /* =====================================================================
     2학기
     ===================================================================== */

  /* ---------- 1. 과거에 한 일 ---------- */
  const PAST = [['play', 'played'], ['watch', 'watched'], ['visit', 'visited'], ['clean', 'cleaned'], ['help', 'helped'], ['cook', 'cooked'], ['walk', 'walked'], ['jump', 'jumped'], ['dance', 'danced'], ['like', 'liked'], ['study', 'studied'], ['cry', 'cried'], ['stop', 'stopped'],
    ['go', 'went'], ['eat', 'ate'], ['see', 'saw'], ['have', 'had'], ['make', 'made'], ['buy', 'bought'], ['swim', 'swam'], ['write', 'wrote'], ['take', 'took'], ['get', 'got'], ['come', 'came'], ['run', 'ran'], ['meet', 'met'], ['do', 'did'], ['sing', 'sang'], ['ride', 'rode'], ['drink', 'drank'], ['sleep', 'slept']];
  const DOUBLE = new Set(['stop', 'run', 'swim', 'get', 'sit', 'plan', 'shop']);
  const regPast = (b) => (/e$/.test(b) ? `${b}d` : /[^aeiou]y$/.test(b) ? `${b.slice(0, -1)}ied` : DOUBLE.has(b) ? `${b}${b.slice(-1)}ed` : `${b}ed`);
  const ingOf = (b) => (/ie$/.test(b) ? `${b.slice(0, -2)}ying` : /[^e]e$/.test(b) ? `${b.slice(0, -1)}ing` : DOUBLE.has(b) ? `${b}${b.slice(-1)}ing` : `${b}ing`);
  const thirdOf = (b) => (b === 'have' ? 'has' : /(s|x|z|ch|sh|o)$/.test(b) ? `${b}es` : /[^aeiou]y$/.test(b) ? `${b.slice(0, -1)}ies` : `${b}s`);
  // 과거형 오답: 규칙대로 잘못 붙인 모양·현재형·-ing 모양
  const pastWrongs = (b, p) => uniq([regPast(b), /e$/.test(b) ? '' : `${b}ed`, /[^aeiou][aeiou][^aeiouwxy]$/.test(b) ? `${b}${b.slice(-1)}ed` : '', thirdOf(b), ingOf(b), b]).filter((x) => x && x !== p);
  // [동사, 나머지, 과거, 우리말 (~했어요), 틀린 과거형 (불규칙 동사만)]
  const DID = [
    ['go', 'to the beach', 'went', '해변에 갔어요', 'goed'],
    ['visit', 'my uncle', 'visited', '삼촌 댁에 놀러 갔어요', ''],
    ['play', 'soccer', 'played', '축구를 했어요', ''],
    ['watch', 'a movie', 'watched', '영화를 봤어요', ''],
    ['eat', 'pizza', 'ate', '피자를 먹었어요', 'eated'],
    ['make', 'cookies', 'made', '쿠키를 만들었어요', 'maked'],
    ['buy', 'a new cap', 'bought', '새 모자를 샀어요', 'buyed'],
    ['clean', 'my room', 'cleaned', '방을 청소했어요', ''],
    ['swim', 'in the pool', 'swam', '수영장에서 수영했어요', 'swimmed'],
    ['ride', 'my bike', 'rode', '자전거를 탔어요', 'rided'],
    ['help', 'my mom', 'helped', '엄마를 도와드렸어요', ''],
    ['see', 'a rainbow', 'saw', '무지개를 봤어요', 'seed'],
  ];
  // [장소, 우리말, 한 일 문장, 한 일 우리말]
  const OUTING = [
    ['zoo', '동물원', 'I saw a big elephant.', '큰 코끼리를 봤어요'],
    ['zoo', '동물원', 'I fed the rabbits.', '토끼에게 먹이를 줬어요'],
    ['park', '공원', 'I rode my bike.', '자전거를 탔어요'],
    ['park', '공원', 'I flew a kite.', '연을 날렸어요'],
    ['beach', '해변', 'I swam in the sea.', '바다에서 수영했어요'],
    ['beach', '해변', 'I made a sandcastle.', '모래성을 만들었어요'],
    ['library', '도서관', 'I read many books.', '책을 많이 읽었어요'],
    ['museum', '박물관', 'I saw old paintings.', '옛날 그림을 봤어요'],
  ];
  const WHEN = [['Last Saturday', '지난 토요일'], ['Last Sunday', '지난 일요일'], ['Yesterday', '어제']];
  englishUnit('5-eng-2-1', {
    title: '과거에 한 일',
    sc: [
      ['지나간 일을 물을 때는 What did you do yesterday? 라고 해. 어제 뭐 했니? 라는 뜻이야.', { t: 'word', text: 'What did you do yesterday?', sub: '어제 뭐 했니?' }],
      ['대부분의 동사는 끝에 ed를 붙이면 과거형이 돼. play는 played, visit은 visited!', { t: 'list', items: ['play - played', 'watch - watched', 'visit - visited', 'study - studied'] }],
      ['모양이 확 바뀌는 동사도 있어. go는 went, eat은 ate, see는 saw야.', { t: 'list', items: ['go - went', 'eat - ate', 'see - saw', 'make - made', 'buy - bought'] }],
      ['그래서 I went to the beach. 나는 해변에 갔어! 하고 대답하면 돼.', { t: 'word', text: 'I went to the beach.', sub: '나는 해변에 갔어.' }],
    ],
    words: [['yesterday', '어제'], ['weekend', '주말'], ['last', '지난'], ['went', '갔다'], ['ate', '먹었다'], ['saw', '보았다'], ['bought', '샀다'], ['made', '만들었다'], ['visited', '방문했다'], ['swam', '수영했다']],
    spellGen: {
      label: '과거형 쓰기',
      make: () => {
        const [b, p] = pick(PAST), irregular = p !== regPast(b);
        return R(0, 2)
          ? Q(`'${b}'의 과거형은 무엇일까요?`, opts(p, pastWrongs(b, p)), p, irregular ? '이 동사는 끝에 -ed를 붙이지 않고 모양이 확 바뀌어. 소리 내어 여러 번 말하며 떠올려 봐!' : 'e로 끝나면 -d만, 자음 뒤 y로 끝나면 y를 i로 바꾸고 -ed, 짧은 모음 뒤 자음 하나로 끝나면 그 자음을 한 번 더 쓰고 -ed를 붙여. 낱말 끝을 잘 살펴봐!')
          : Q(`과거형 '${p}'의 원래 모양(현재형)은 무엇일까요?`, withOthers(b, PAST.map((x) => x[0])), b, '과거형을 소리 내어 읽고, 지금 하는 일을 말할 때는 어떤 모양인지 떠올려 봐!');
      },
    },
    hints: {
      meaning: '지나간 때를 나타내는 말과 동사의 과거형이야. 영상에서 배운 낱말을 하나씩 떠올려 봐!',
      order: '누가, 무엇을 했는지 차례대로 놓아 봐. 묻는 문장은 의문사가 맨 앞에 와!',
    },
    answer: () => {
      const pp = person(), d = pick(DID), d2 = pick(DID.filter((x) => x !== d)), ans = `I ${d[2]} ${d[1]}.`, ans3 = `${pp.P} ${d[2]} ${d[1]}.`;
      return oneOf(
        () => Q(`${pp.eun} 어제 ${d[3]}. 'What did you do yesterday?'에 ${pp.ko}의 대답으로 알맞은 것은 무엇일까요?`, opts(ans, [`I ${d[0]} ${d[1]}.`, `I'll ${d[0]} ${d[1]}.`, d[4] ? `I ${d[4]} ${d[1]}.` : `I was ${d[0]} ${d[1]}.`, `I ${d2[2]} ${d2[1]}.`]), ans, '어제 한 일은 이미 지나간 일이야. 동사가 과거 모양인지, 한 일이 맞는지 확인해 봐!'),
        () => Q(`${pp.eun} 지난 주말에 ${d[3]}. 'What did ${pp.p} do last weekend?'에 알맞은 대답은 무엇일까요?`, opts(ans3, [`${pp.P} ${thirdOf(d[0])} ${d[1]}.`, `${pp.P} will ${d[0]} ${d[1]}.`, `${pp.O} ${d[2]} ${d[1]}.`, d[4] && `${pp.P} ${d[4]} ${d[1]}.`]), ans3, '지난 주말은 지나간 때야. 누구에 대한 대답인지, 동사 모양이 맞는지 살펴봐!'),
      )();
    },
    blank: () => {
      const d = pick(DID);
      return oneOf(
        () => Q(BQ, ['did', 'do', 'will', 'are'], 'did', '어제 일을 묻고 있어. 지나간 일을 물을 때 쓰는 낱말을 떠올려 봐!', { p: dlg('What ___ you do yesterday?', `I ${d[2]} ${d[1]}.`) }),
        () => Q(BQ, [d[2], d[0], ingOf(d[0]), thirdOf(d[0])], d[2], '지난 주말에 한 일이야. 동사의 과거 모양을 골라 봐!', { p: dlg('What did you do last weekend?', `I ___ ${d[1]}.`) }),
        () => Q(BQ, ['did', 'do', 'was', 'am'], 'did', '질문이 지나간 일을 묻는 모양이야. 질문의 첫 낱말을 대답에서도 써 봐!', { p: dlg(`Did you ${d[0]} ${d[1]}?`, 'Yes, I ___.') }),
        () => Q(BQ, ['yesterday', 'tomorrow', 'next week', 'next Sunday'], 'yesterday', '지나간 일을 묻는 질문이야. 이미 지나간 때를 나타내는 말을 골라 봐!', { p: dlg('What did you do ___?', `I ${d[2]} ${d[1]}.`) }),
      )();
    },
    order: ['What did you do?', 'I went to the zoo.', 'I visited my uncle.', 'She ate pizza.', 'We made cookies.', 'He swam in the lake.'],
    read: () => {
      const [pl, plk, act, actk] = pick(OUTING), [w, wk] = pick(WHEN);
      const p = `${w}, I went to the ${pl} with my family. ${act} It was fun.`;
      return oneOf(
        () => Q(`글쓴이는 ${wk}에 어디에 갔을까요?`, withOthers(plk, OUTING.map((x) => x[1])), plk, "글에서 'went to the' 뒤에 나오는 장소를 찾아봐!", { p }),
        () => Q('글쓴이는 그곳에서 무엇을 했을까요?', withOthers(actk, OUTING.filter((x) => x[0] !== pl).map((x) => x[3])), actk, '두 번째 문장을 읽고 우리말로 바꿔 봐!', { p }),
        () => Q('글쓴이는 언제 그곳에 갔을까요?', [wk, ...WHEN.map((x) => x[1]).filter((x) => x !== wk), '내일'], wk, '글의 맨 처음에 나오는, 때를 나타내는 말을 찾아봐!', { p }),
      )();
    },
    qs: [
      { q: "'What did you do last Sunday?'에 알맞은 대답은 무엇일까요?", ch: ['I watched a movie.', 'I watch a movie.', "I'll watch a movie.", 'I watching a movie.'], a: 'I watched a movie.', h: '지난 일요일은 이미 지나간 날이야. 동사 모양을 잘 살펴봐!', t: 'answer' },
      { q: "'write'의 과거형은 무엇일까요?", ch: ['wrote', 'writed', 'writes', 'writing'], a: 'wrote', h: '모양이 확 바뀌는 동사야. 가운데 모음 소리가 바뀐다는 걸 떠올려 봐!', t: 'spelling' },
      { p: 'Last Saturday, I went to the park. I flew a kite with my dad. It was fun.', q: '글쓴이는 공원에서 무엇을 했을까요?', ch: ['연을 날렸어요', '자전거를 탔어요', '축구를 했어요', '책을 읽었어요'], a: '연을 날렸어요', h: '두 번째 문장을 읽고 우리말로 바꿔 봐!', t: 'reading' },
      { q: '빈칸에 알맞은 말은 무엇일까요? I ___ my grandma yesterday.', ch: ['visited', 'visit', 'visiting', 'will visit'], a: 'visited', h: '문장 끝에 어제라는 말이 있으니 지나간 일이야!', t: 'blank' },
    ],
    hunt: [
      ["'go'의 과거형 팻말을 든 몬스터를 찾아라!", 'went', ['goed', 'goes', 'going']],
      ["'eat'의 과거형 팻말을 든 몬스터를 찾아라!", 'ate', ['eated', 'eats', 'eating']],
      ["'어제'를 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'yesterday', ['today', 'tomorrow', 'yesturday']],
    ],
    pairs: [['go', 'went'], ['eat', 'ate'], ['see', 'saw'], ['make', 'made'], ['buy', 'bought'], ['play', 'played'], ['visit', 'visited'], ['swim', 'swam']], pairRel: '기본형과 과거형',
  });

  /* ---------- 2. 외모 묘사 ---------- */
  // [he/she 뒤에 오는 말, 우리말, 동사 종류, 반대 모습]
  const LOOK = [
    ['has short hair', '머리가 짧아요', 'has', 'has long hair'],
    ['has long hair', '머리가 길어요', 'has', 'has short hair'],
    ['has curly hair', '머리가 곱슬곱슬해요', 'has', 'has straight hair'],
    ['has straight hair', '머리가 곧은 생머리예요', 'has', 'has curly hair'],
    ['has big eyes', '눈이 커요', 'has', 'has small eyes'],
    ['wears glasses', '안경을 써요', 'wears', ''],
    ['is tall', '키가 커요', 'is', 'is short'],
    ['is short', '키가 작아요', 'is', 'is tall'],
  ];
  const lookWrongs = (P, [en, , kind, opp]) => {
    const rest = en.slice(en.indexOf(' ') + 1);
    if (kind === 'has') return [`${P} have ${rest}.`, `${P} is ${rest}.`, `${P} ${opp}.`];
    if (kind === 'is') return [`${P} are ${rest}.`, `${P} has ${rest}.`, `${P} ${opp}.`];
    return [`${P} wear ${rest}.`, `${P} is ${rest}.`, `${P} wearing ${rest}.`];
  };
  const HAIRS = [['short curly hair', '짧은 곱슬머리'], ['long curly hair', '긴 곱슬머리'], ['short straight hair', '짧은 생머리'], ['long straight hair', '긴 생머리']];
  const WEAR = [['glasses', '안경'], ['a cap', '모자'], ['a hairband', '머리띠'], ['a scarf', '목도리']];
  const FAMILY = [['brother', 'He'], ['sister', 'She'], ['dad', 'He'], ['mom', 'She']];
  englishUnit('5-eng-2-2', {
    title: '외모 묘사',
    sc: [
      ['사람의 생김새를 물을 때는 What does he look like? 라고 해. 그는 어떻게 생겼니? 라는 뜻이야.', { t: 'word', text: 'What does he look like?', sub: '그는 어떻게 생겼니?' }],
      ['머리 모양은 has로 말해. He has short curly hair. 그는 짧은 곱슬머리야.', { t: 'word', text: 'He has short curly hair.', sub: '그는 짧은 곱슬머리야.' }],
      ['키는 is로 말해. She is tall. 안경을 쓴 모습은 wears로! She wears glasses.', { t: 'pair', l: 'She is tall.', r: 'She wears glasses.' }],
      ['생김새 낱말을 알아보자. long은 긴, short는 짧은, curly는 곱슬곱슬한, straight는 곧은!', { t: 'list', items: ['long 긴', 'short 짧은', 'curly 곱슬곱슬한', 'straight 곧은', 'big eyes 큰 눈'] }],
    ],
    words: [['hair', '머리카락'], ['eyes', '눈'], ['glasses', '안경'], ['curly', '곱슬곱슬한'], ['straight', '곧은'], ['long', '긴'], ['tall', '키가 큰'], ['face', '얼굴'], ['wear', '입다, 쓰다'], ['cute', '귀여운']],
    spell: [['hair', '머리카락'], ['eyes', '눈'], ['glasses', '안경'], ['curly', '곱슬곱슬한'], ['straight', '곧은'], ['face', '얼굴'], ['long', '긴'], ['tall', '키가 큰']],
    hints: {
      meaning: '사람의 얼굴과 머리 모양, 키를 나타내는 낱말이야. 영상에서 본 친구들의 모습을 떠올려 봐!',
      spell: SPELL_HINT,
      order: '누가 어떤 모습인지 차례대로 놓아 봐. 꾸며 주는 말은 꾸밈을 받는 낱말 바로 앞에 와!',
    },
    answer: () => {
      const pp = person(), lk = pick(LOOK), ans = `${pp.P} ${lk[0]}.`;
      return oneOf(
        () => Q(`${pp.eun} ${lk[1]}. 'What does ${pp.p} look like?'에 알맞은 대답은 무엇일까요?`, opts(ans, lookWrongs(pp.P, lk)), ans, '머리나 눈은 가지고 있다는 동사, 키는 ~이다라는 동사로 말해. 생김새가 맞는지도 확인해 봐!'),
        () => Q(`대답이 '${ans}'일 때 알맞은 질문은 무엇일까요?`, [`What does ${pp.p} look like?`, `What does ${pp.p} like?`, `Where is ${pp.p} from?`, `What does ${pp.p} do?`], `What does ${pp.p} look like?`, '대답이 생김새를 말하고 있지? 생김새를 묻는 질문을 찾아봐. 비슷한 질문과 헷갈리지 않게 낱말을 하나씩 봐!'),
      )();
    },
    blank: () => {
      const pp = person(), lk = pick(LOOK), [hair] = pick(HAIRS), [rel, RP] = pick(FAMILY);
      return oneOf(
        () => Q(BQ, ['does', 'do', 'is', 'are'], 'does', '친구 한 명의 생김새를 묻는 질문이야. 의문사 바로 뒤에 오는 낱말을 떠올려 봐!', { p: dlg(`What ___ ${pp.p} look like?`, `${pp.P} ${lk[0]}.`) }),
        () => Q(`${sexNote(pp)} ${BQ}`, ['has', 'have', 'is', 'are'], 'has', '머리 모양은 가지고 있다는 동사로 말해. 친구 한 명이니까 동사 끝 모양도 확인해 봐!', { p: dlg(`What does ${pp.en} look like?`, `${pp.P} ___ ${hair}.`) }),
        () => Q(`${sexNote(pp)} ${BQ}`, ['wears', 'wear', 'wearing', 'are'], 'wears', '안경을 쓰고 있다고 할 때 쓰는 동사야. 친구 한 명이면 동사 끝에 무엇이 붙을까?', { p: dlg(`What does ${pp.en} look like?`, `${pp.P} ___ glasses.`) }),
        () => Q(BQ, ['is', 'are', 'has', 'have'], 'is', '키가 크다는 말은 가지고 있다는 동사가 아니라 ~이다를 뜻하는 동사로 말해!', { p: dlg(`What does your ${rel} look like?`, `${RP} ___ tall.`) }),
      )();
    },
    order: ['What does he look like?', 'She has long hair.', 'He wears glasses.', 'He is very tall.', 'I have big eyes.', 'She has curly hair.'],
    read: () => {
      const pp = person(), [hair, hairk] = pick(HAIRS), [wr, wrk] = pick(WEAR);
      const p = `This is my friend ${pp.en}. ${pp.P} has ${hair}. ${pp.P} wears ${wr}.`;
      return R(0, 1)
        ? Q(`${pp.eun} 어떤 머리 모양일까요?`, withOthers(hairk, HAIRS.map((x) => x[1])), hairk, "두 번째 문장에서 'hair' 앞에 있는 낱말 두 개를 하나씩 우리말로 바꿔 봐!", { p })
        : Q(`${pp.iga} 착용한 것은 무엇일까요?`, withOthers(wrk, WEAR.map((x) => x[1])), wrk, "마지막 문장에서 'wears' 뒤를 읽어 봐!", { p });
    },
    qs: [
      { q: "'What does she look like?'에 알맞은 대답은 무엇일까요?", ch: ['She has long hair.', 'She likes pizza.', 'She is from Japan.', 'She gets up at 7.'], a: 'She has long hair.', h: '생김새를 묻고 있어. 겉모습을 설명한 대답을 찾아봐!', t: 'answer' },
      { q: "우리말 뜻이 '곱슬곱슬한'인 영어는 무엇일까요?", ch: ['curly', 'straight', 'long', 'tall'], a: 'curly', h: '라면처럼 꼬불꼬불한 머리를 떠올려 봐!', t: 'meaning' },
      { p: 'This is my uncle. He is tall. He has short straight hair.', q: '글에서 설명한 사람의 모습으로 알맞은 것은 무엇일까요?', ch: ['키가 크고 짧은 생머리예요.', '키가 작고 머리가 길어요.', '키가 크고 곱슬머리예요.', '안경을 쓰고 있어요.'], a: '키가 크고 짧은 생머리예요.', h: '키를 말하는 문장과 머리를 말하는 문장을 하나씩 우리말로 바꿔 봐!', t: 'reading' },
      { q: '빈칸에 알맞은 말은 무엇일까요? He ___ big eyes.', ch: ['has', 'have', 'is', 'are'], a: 'has', h: '눈이나 머리는 가지고 있다는 동사로 말해. 한 사람일 때의 모양을 골라 봐!', t: 'blank' },
    ],
    hunt: [
      ["'곱슬곱슬한'을 뜻하는 팻말을 든 몬스터를 찾아라!", 'curly', ['straight', 'long', 'short']],
      ["'안경'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'glasses', ['glases', 'grasses', 'classes']],
      ["'키가 큰'을 뜻하는 팻말을 든 몬스터를 찾아라!", 'tall', ['small', 'short', 'long']],
    ],
    pairs: [['긴', 'long'], ['곱슬곱슬한', 'curly'], ['곧은', 'straight'], ['키가 큰', 'tall'], ['안경', 'glasses'], ['눈', 'eyes'], ['머리카락', 'hair'], ['얼굴', 'face']], pairRel: '우리말과 영어',
  });

  /* ---------- 3. 집 안의 물건 ---------- */
  const FURN = [['bed', '침대'], ['desk', '책상'], ['chair', '의자'], ['sofa', '소파'], ['table', '식탁'], ['lamp', '램프'], ['clock', '시계'], ['mirror', '거울'], ['window', '창문'], ['closet', '옷장'], ['picture', '그림']];
  const ROOMS = [['bedroom', '침실'], ['kitchen', '부엌'], ['living room', '거실'], ['bathroom', '욕실']];
  const ROOM_CLUE = [['living room', '거실', 'There is a big sofa. We watch TV here together.'], ['kitchen', '부엌', 'There is a big table. Mom and I cook here.'], ['bedroom', '침실', 'There is a soft bed. I sleep here every night.'], ['bathroom', '욕실', 'There is a mirror. I wash my face here.']];
  // [위치 낱말, 우리말, 그 위치에 쓸 가구]
  const POS = [['on', '위에', ['bed', 'desk', 'chair', 'sofa', 'table']], ['under', '아래에', ['bed', 'desk', 'chair', 'sofa', 'table']], ['next to', '옆에', ['bed', 'desk', 'sofa', 'lamp', 'closet']], ['in', '안에', ['closet', 'box']]];
  const FURN_KO = Object.fromEntries([...FURN, ['box', '상자']]);
  const YN_THERE = ['Yes, there is.', "No, there isn't.", 'Yes, it is.', "No, it isn't.", 'Yes, there are.'];
  englishUnit('5-eng-2-3', {
    title: '집 안의 물건',
    sc: [
      ['물건이 하나 있을 때는 There is a bed. 침대가 하나 있어, 라고 말해.', { t: 'word', text: 'There is a bed.', sub: '침대가 하나 있어.' }],
      ['둘 이상 있을 때는 There are를 쓰고 낱말 끝에 s를 붙여. There are two chairs.', { t: 'word', text: 'There are two chairs.', sub: '의자가 두 개 있어.' }],
      ['집 안의 방을 알아보자. 침실은 bedroom, 부엌은 kitchen, 거실은 living room, 욕실은 bathroom!', { t: 'list', items: ['침실 bedroom', '부엌 kitchen', '거실 living room', '욕실 bathroom'] }],
      ['위치도 말해 보자. on은 위에, under는 아래에, next to는 옆에. The cat is on the bed!', { t: 'list', items: ['on 위에', 'under 아래에', 'next to 옆에', 'in 안에'] }],
    ],
    words: [...ROOMS, ['bed', '침대'], ['desk', '책상'], ['chair', '의자'], ['sofa', '소파'], ['mirror', '거울'], ['closet', '옷장'], ['window', '창문'], ['lamp', '램프']],
    spell: [['bedroom', '침실'], ['kitchen', '부엌'], ['bathroom', '욕실'], ['chair', '의자'], ['mirror', '거울'], ['closet', '옷장'], ['window', '창문'], ['table', '식탁']],
    hints: {
      meaning: '집 안의 방과 가구 이름이야. 우리 집을 한 바퀴 둘러본다고 생각하며 떠올려 봐!',
      spell: SPELL_HINT,
      order: '있다고 말할 때는 There로 시작하고, 묻는 문장은 동사가 맨 앞에 와. 위치를 나타내는 말은 장소 이름 앞에 놓아!',
    },
    answer: () => {
      const [f, fk] = pick(FURN), n = R(1, 4), n2 = pick([2, 3, 4].filter((x) => x !== n)), [room, roomk] = pick(ROOMS), has = R(0, 1) === 1;
      const ans = n === 1 ? `There is a ${f}.` : `There are ${NUMW[n]} ${f}s.`;
      const wrongs = n === 1 ? [`There are a ${f}.`, `There is two ${f}s.`, `There are two ${f}s.`, `There is ${f}.`] : [`There is ${NUMW[n]} ${f}s.`, `There are ${NUMW[n]} ${f}.`, `There is a ${f}.`, `There are ${NUMW[n2]} ${f}s.`];
      const yn = has ? 'Yes, there is.' : "No, there isn't.";
      return oneOf(
        () => Q(`방에 ${iga(fk)} ${KO_CNT[n]} 개 있어요. 바르게 말한 문장은 무엇일까요?`, opts(ans, wrongs), ans, '하나일 때와 여러 개일 때 There 뒤에 오는 동사가 달라. 개수와 낱말 끝 모양도 확인해 봐!'),
        () => Q(`${roomk}에 ${iga(fk)} ${has ? '있어요' : '없어요'}. 'Is there a ${f} in the ${room}?'에 알맞은 대답은 무엇일까요?`, [yn, ...shuffle(YN_THERE.filter((x) => x !== yn))], yn, '물건이 있는지 없는지 먼저 확인하고, 질문에 쓴 말을 그대로 살려서 대답해 봐!'),
      )();
    },
    blank: () => {
      const [f] = pick(FURN), [room] = pick(ROOMS), n = R(2, 4), [pos, posk, fl] = pick(POS), pf = pick(fl);
      return oneOf(
        () => Q(BQ, ['is', 'are', 'am', 'be'], 'is', '물건이 하나일 때 There 뒤에 오는 동사를 골라 봐!', { p: dlg(`What's in your ${room}?`, `There ___ a ${f}.`) }),
        () => Q(BQ, ['are', 'is', 'am', 'be'], 'are', '물건이 여러 개일 때 There 뒤에 오는 동사를 골라 봐!', { p: dlg(`What's in your ${room}?`, `There ___ ${NUMW[n]} ${f}s.`) }),
        () => Q(BQ, ['is', 'are', 'am', "isn't"], 'is', '질문에 쓴 동사를 대답에서도 그대로 써. 있다고 대답하는 거야!', { p: dlg(`Is there a ${f} in the ${room}?`, 'Yes, there ___.') }),
        () => Q(`고양이가 ${FURN_KO[pf]} ${posk} 있어요. ${BQ}`, [pos, ...POS.map((x) => x[0]).filter((x) => x !== pos)], pos, '고양이가 물건의 어느 쪽에 있는지 우리말로 확인하고, 그 위치를 나타내는 영어를 떠올려 봐!', { p: dlg('Where is the cat?', `It's ___ the ${pf}.`) }),
      )();
    },
    order: ['There is a bed.', 'There are two chairs.', 'Is there a sofa?', 'The cat is on the bed.', 'There is a clock.', 'I have a big desk.'],
    read: () => {
      // 여러 개 있어도 어색하지 않은 물건만 '여러 개'로 씀 (식탁은 방 안 물건으로 어색해 뺌)
      const c = pick(FURN.filter((x) => ['chair', 'lamp', 'window', 'picture', 'clock'].includes(x[0]))), n = R(2, 4);
      const [a, b, d] = shuffle(FURN.filter((x) => x !== c && x[0] !== 'table'));
      const p = `This is my room. There is a ${a[0]} and a ${b[0]}. There are ${NUMW[n]} ${c[0]}s.`;
      const [, rk, clue] = pick(ROOM_CLUE);
      return oneOf(
        () => Q('글에 나오지 않는 물건은 무엇일까요?', [d[1], a[1], b[1], c[1]], d[1], '글에 나온 물건을 하나씩 우리말로 바꿔 보고, 보기와 맞춰 봐!', { p }),
        () => Q(`${eun(c[1])} 몇 개 있을까요?`, prefer(`${KO_CNT[n]} 개`, [], ['한 개', '두 개', '세 개', '네 개', '다섯 개']), `${KO_CNT[n]} 개`, "'There are' 뒤에 나오는 수를 찾아 우리말로 바꿔 봐!", { p }),
        () => Q('어느 방을 설명하는 글일까요?', withOthers(rk, ROOMS.map((x) => x[1])), rk, '글에 나온 물건과 그 방에서 하는 일을 보고, 집 안의 어느 곳인지 떠올려 봐!', { p: clue }),
      )();
    },
    qs: [
      { q: "거실에 소파가 있어요. 'Is there a sofa in the living room?'에 알맞은 대답은 무엇일까요?", ch: ['Yes, there is.', "No, there isn't.", 'Yes, it is.', 'Yes, there are.'], a: 'Yes, there is.', h: '질문에 쓴 말을 그대로 살려서 있다고 대답해 봐!', t: 'answer' },
      { q: "우리말 뜻이 '부엌'인 영어는 무엇일까요?", ch: ['kitchen', 'bedroom', 'bathroom', 'closet'], a: 'kitchen', h: '요리를 하는 곳이야. 영상에서 배운 방 이름을 떠올려 봐!', t: 'meaning' },
      { p: 'This is my bedroom. There is a bed and a desk. There are three pictures on the wall.', q: '방에 그림은 몇 개 있을까요?', ch: ['세 개', '두 개', '한 개', '네 개'], a: '세 개', h: "'pictures' 바로 앞에 있는 수를 읽어 봐!", t: 'reading' },
      { q: '빈칸에 알맞은 말은 무엇일까요? There ___ two lamps in my room.', ch: ['are', 'is', 'am', 'be'], a: 'are', h: '물건이 여러 개일 때 There 뒤에 오는 동사를 골라 봐!', t: 'blank' },
    ],
    hunt: [
      ['물건이 여러 개일 때 There 뒤에 쓰는 팻말을 든 몬스터를 찾아라!', 'are', ['is', 'am', 'be']],
      ["'침실'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'bedroom', ['bathroom', 'kitchen', 'badroom']],
      ["'아래에'를 뜻하는 팻말을 든 몬스터를 찾아라!", 'under', ['on', 'in', 'next to']],
    ],
    pairs: [['침대', 'bed'], ['책상', 'desk'], ['의자', 'chair'], ['거울', 'mirror'], ['부엌', 'kitchen'], ['거실', 'living room'], ['침실', 'bedroom'], ['욕실', 'bathroom']], pairRel: '우리말과 영어',
  });

  /* ---------- 4. 길 묻기 ---------- */
  const TOWN = [['bank', '은행'], ['park', '공원'], ['school', '학교'], ['library', '도서관'], ['hospital', '병원'], ['bakery', '빵집'], ['museum', '박물관'], ['post office', '우체국'], ['police station', '경찰서'], ['bus stop', '버스 정류장'], ['zoo', '동물원'], ['toy store', '장난감 가게'], ['fire station', '소방서']];
  const NEXT_TO = TOWN.filter((x) => ['bank', 'park', 'school', 'bakery', 'museum', 'zoo'].includes(x[0]));
  const DIRS = [['Go straight.', '곧장 가세요'], ['Turn left.', '왼쪽으로 도세요'], ['Turn right.', '오른쪽으로 도세요'], ['Cross the street.', '길을 건너세요'], ["It's on your left.", '왼쪽에 있어요'], ["It's on your right.", '오른쪽에 있어요']];
  const SIDES = [['left', '왼쪽'], ['right', '오른쪽']];
  englishUnit('5-eng-2-4', {
    title: '길 묻기',
    sc: [
      ['길을 물을 때는 Where is the park? 라고 해. 공원이 어디에 있나요? 라는 뜻이야.', { t: 'word', text: 'Where is the park?', sub: '공원이 어디에 있나요?' }],
      ['곧장 가라고 할 때는 Go straight. 방향을 바꿀 때는 Turn left, Turn right!', { t: 'list', items: ['Go straight. 곧장 가세요.', 'Turn left. 왼쪽으로 도세요.', 'Turn right. 오른쪽으로 도세요.'] }],
      ['둘을 이어서 Go straight and turn left. 곧장 가서 왼쪽으로 돌라는 뜻이야.', { t: 'word', text: 'Go straight and turn left.', sub: '곧장 가서 왼쪽으로 도세요.' }],
      ["위치를 알려 줄 때는 It's next to the bank. 은행 옆에 있어요. It's on your right. 오른쪽에 있어요.", { t: 'pair', l: "It's next to the bank.", r: "It's on your right." }],
    ],
    words: [['go straight', '곧장 가다'], ['turn left', '왼쪽으로 돌다'], ['turn right', '오른쪽으로 돌다'], ['next to', '~ 옆에'], ['across from', '~ 맞은편에'], ['block', '블록(구역)'], ['corner', '모퉁이'], ['bank', '은행'], ['hospital', '병원'], ['post office', '우체국'], ['bakery', '빵집'], ['library', '도서관']],
    spell: [['straight', '곧장, 곧은'], ['library', '도서관'], ['hospital', '병원'], ['bakery', '빵집'], ['museum', '박물관'], ['corner', '모퉁이'], ['right', '오른쪽'], ['block', '블록']],
    hints: {
      meaning: '길을 알려 줄 때 쓰는 말과 동네 장소 이름이야. 영상에서 본 지도 장면을 떠올려 봐!',
      spell: SPELL_HINT,
      order: '길을 물을 때는 의문사가 맨 앞에 오고, 길을 알려 줄 때는 동사로 문장을 시작해!',
    },
    answer: () => {
      const [pl, plk] = pick(TOWN), [n1, n2, n3] = shuffle(NEXT_TO), [dir, dirk] = pick(DIRS), [sd, sdk] = pick(SIDES), osd = sd === 'left' ? 'right' : 'left';
      return oneOf(
        () => Q(`${iga(plk)} 어디에 있는지 물을 때 알맞은 말은 무엇일까요?`, opts(`Where is the ${pl}?`, [`What is the ${pl}?`, `Who is the ${pl}?`, `Where are the ${pl}?`, `When is the ${pl}?`]), `Where is the ${pl}?`, '장소를 물을 때 쓰는 의문사와, 장소 하나에 어울리는 동사를 떠올려 봐!'),
        () => Q(`${eun(n1[1])} ${n2[1]} 옆에 있어요. 'Where is the ${n1[0]}?'에 알맞은 대답은 무엇일까요?`, opts(`It's next to the ${n2[0]}.`, [`It's next the ${n2[0]}.`, `It's next to the ${n3[0]}.`, `It's in the ${n2[0]}.`]), `It's next to the ${n2[0]}.`, '옆에 있다고 말할 때는 두 낱말을 함께 써. 기준이 되는 장소 이름도 맞는지 확인해 봐!'),
        () => Q(`'${dirk}.'${kj(dirk, '을', '를')} 영어로 바르게 말한 것은 무엇일까요?`, withOthers(dir, DIRS.map((x) => x[0])), dir, '왼쪽과 오른쪽, 곧장 가기와 돌기를 영어로 뭐라고 하는지 하나씩 떠올려 봐!'),
        () => Q(`${eun(plk)} 걸어가는 방향의 ${sdk}에 있어요. 'Where is the ${pl}?'에 알맞은 대답은 무엇일까요?`, opts(`It's on your ${sd}.`, [`It's on your ${osd}.`, `It's in your ${sd}.`, `It's at your ${sd}.`]), `It's on your ${sd}.`, '방향을 말할 때 your 앞에 쓰는 짧은 낱말과, 어느 쪽인지를 함께 확인해 봐!'),
      )();
    },
    blank: () => {
      const [pl, plk] = pick(TOWN), [n1, n2] = shuffle(NEXT_TO), [sd, sdk] = pick(SIDES), osd = sd === 'left' ? 'right' : 'left', n = R(1, 3);
      return oneOf(
        () => Q(BQ, ['Where', 'What', 'Who', 'When'], 'Where', '대답이 길을 알려 주고 있어. 장소를 물을 때 쓰는 의문사를 떠올려 봐!', { p: dlg(`___ is the ${pl}?`, `Go straight and turn ${sd}.`) }),
        () => Q(`${plk}에 가려면 곧장 가다가 ${sdk}으로 돌아야 해요. ${BQ}`, [sd, osd, 'straight', 'back'], sd, '돌아야 하는 방향을 영어로 떠올려 봐!', { p: dlg(`Where is the ${pl}?`, 'Go straight and turn ___.') }),
        () => Q(`${eun(n1[1])} ${n2[1]} 옆에 있어요. ${BQ}`, ['next', 'front', 'across', 'between'], 'next', '옆에 있다는 말은 두 낱말로 써. 빈칸 뒤 낱말과 짝이 되는 말을 골라 봐!', { p: dlg(`Where is the ${n1[0]}?`, `It's ___ to the ${n2[0]}.`) }),
        () => Q(BQ, ['straight', 'turn', 'cross', 'stop'], 'straight', '방향을 바꾸지 않고 앞으로 쭉 간다는 말이야!', { p: dlg(`Where is the ${pl}?`, `Go ___ ${NUMW[n]} block${n > 1 ? 's' : ''}.`) }),
        () => Q(`${eun(plk)} ${sdk}에 있어요. ${BQ}`, [sd, osd, 'straight', 'next'], sd, '오른쪽과 왼쪽을 영어로 뭐라고 하는지 떠올려 봐!', { p: dlg(`Excuse me. Where is the ${pl}?`, `Go straight. It's on your ___.`) }),
      )();
    },
    order: ['Where is the bank?', 'Go straight two blocks.', "It's next to the park.", "It's on your right.", 'Cross the street.', 'Where is the museum?'],
    read: () => {
      const [pl, plk] = pick(TOWN), n = R(1, 3), [tn, tnk] = pick(SIDES), [sd, sdk] = pick(SIDES);
      const p = `Go straight ${NUMW[n]} block${n > 1 ? 's' : ''}. Then turn ${tn}. The ${pl} is on your ${sd}.`;
      const turnAns = `${tnk}으로 돌아요`;
      return oneOf(
        () => Q(`${plk}에 가려면 몇 블록을 곧장 가야 할까요?`, [`${KO_CNT[n]} 블록`, ...['한 블록', '두 블록', '세 블록', '네 블록'].filter((x) => x !== `${KO_CNT[n]} 블록`)], `${KO_CNT[n]} 블록`, "첫 문장에서 'block' 앞에 있는 수를 찾아 우리말로 바꿔 봐!", { p }),
        () => Q(`${plk}에 가려면 어느 쪽으로 돌아야 할까요?`, [turnAns, ...['왼쪽으로 돌아요', '오른쪽으로 돌아요', '돌지 않아요', '뒤로 돌아요'].filter((x) => x !== turnAns)], turnAns, "'turn' 뒤에 나오는 방향 낱말을 읽어 봐!", { p }),
        () => Q(`${eun(plk)} 어느 쪽에 있을까요?`, [sdk, ...['왼쪽', '오른쪽', '뒤쪽', '아래쪽'].filter((x) => x !== sdk)], sdk, "마지막 문장에서 'on your' 뒤를 읽어 봐!", { p }),
        () => Q('어디로 가는 길을 알려 주는 글일까요?', withOthers(plk, TOWN.map((x) => x[1])), plk, '마지막 문장에 나오는 장소 이름을 찾아 우리말로 바꿔 봐!', { p }),
      )();
    },
    qs: [
      { q: "'Where is the hospital?'에 알맞은 대답은 무엇일까요?", ch: ["It's next to the bank.", "It's Tom's.", "I'm from Canada.", "It's three o'clock."], a: "It's next to the bank.", h: '장소가 어디에 있는지 묻고 있어. 위치를 알려 주는 대답을 찾아봐!', t: 'answer' },
      { q: "우리말 뜻이 '빵집'인 영어는 무엇일까요?", ch: ['bakery', 'bank', 'library', 'hospital'], a: 'bakery', h: '빵을 구워 파는 가게야. 영상에서 배운 장소 낱말을 떠올려 봐!', t: 'meaning' },
      { p: 'Go straight one block. Then turn left. The library is on your right.', q: '도서관에 가려면 어느 쪽으로 돌아야 할까요?', ch: ['왼쪽으로 돌아요', '오른쪽으로 돌아요', '돌지 않아요', '뒤로 돌아요'], a: '왼쪽으로 돌아요', h: "'turn' 뒤에 나오는 방향 낱말을 읽어 봐!", t: 'reading' },
      { q: '빈칸에 알맞은 말은 무엇일까요? Go ___ and turn right.', ch: ['straight', 'next', 'between', 'under'], a: 'straight', h: '방향을 바꾸지 않고 앞으로 쭉 간다는 말이야!', t: 'blank' },
    ],
    hunt: [
      ["'왼쪽으로 도세요'에 맞는 팻말을 든 몬스터를 찾아라!", 'Turn left', ['Turn right', 'Go back', 'Stop']],
      ["'곧장, 곧은'을 뜻하는 팻말을 든 몬스터를 찾아라!", 'straight', ['left', 'right', 'next']],
      ["'은행'을 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'bank', ['park', 'bakery', 'band']],
    ],
    pairs: [['은행', 'bank'], ['병원', 'hospital'], ['우체국', 'post office'], ['빵집', 'bakery'], ['곧장 가세요.', 'Go straight.'], ['왼쪽으로 도세요.', 'Turn left.'], ['오른쪽으로 도세요.', 'Turn right.'], ['~ 옆에', 'next to']], pairRel: '우리말과 영어',
  });

  /* ---------- 5. 음식 주문 ---------- */
  const FOODS = [['a sandwich', '샌드위치'], ['a hamburger', '햄버거'], ['a hot dog', '핫도그'], ['pizza', '피자'], ['spaghetti', '스파게티'], ['fried rice', '볶음밥'], ['a salad', '샐러드'], ['chicken', '치킨'], ['ice cream', '아이스크림'], ['an apple pie', '사과 파이'], ['noodles', '국수'], ['soup', '수프']];
  const DRINKS = [['orange juice', '오렌지 주스'], ['apple juice', '사과 주스'], ['milk', '우유'], ['water', '물'], ['lemonade', '레모네이드']];
  englishUnit('5-eng-2-5', {
    title: '음식 주문',
    sc: [
      ['식당에서 점원은 What would you like? 하고 물어. 무엇을 드릴까요? 라는 뜻이야.', { t: 'word', text: 'What would you like?', sub: '무엇을 드릴까요?' }],
      ["주문할 때는 I'd like 다음에 음식 이름을 말해. I'd like a sandwich. 샌드위치 주세요.", { t: 'word', text: "I'd like a sandwich.", sub: '샌드위치 주세요.' }],
      ["I'd는 I would를 줄인 말이야. I like와는 뜻이 달라. 주문할 때는 꼭 I'd like!", { t: 'list', items: ["I'd like pizza. 피자 주세요.", 'I like pizza. 나는 피자를 좋아해.'] }],
      ["값을 물을 때는 How much is it? 대답은 It's five dollars. 5달러예요.", { t: 'pair', l: 'How much is it?', r: "It's five dollars." }],
    ],
    words: [['sandwich', '샌드위치'], ['hamburger', '햄버거'], ['salad', '샐러드'], ['spaghetti', '스파게티'], ['fried rice', '볶음밥'], ['menu', '메뉴'], ['order', '주문하다'], ['hungry', '배고픈'], ['thirsty', '목마른'], ['delicious', '맛있는'], ['dessert', '후식']],
    spell: [['sandwich', '샌드위치'], ['hamburger', '햄버거'], ['salad', '샐러드'], ['spaghetti', '스파게티'], ['hungry', '배고픈'], ['thirsty', '목마른'], ['delicious', '맛있는'], ['dessert', '후식'], ['order', '주문하다']],
    hints: {
      meaning: '음식점에서 쓰는 낱말이야. 메뉴판을 보며 주문하는 장면을 떠올려 봐!',
      spell: SPELL_HINT,
      order: "주문을 받을 때는 의문사로 시작하고, 주문할 때는 I'd like 다음에 음식 이름을 놓아 봐!",
    },
    answer: () => {
      const pp = person(), drink = R(0, 2) === 0, [f, fk] = pick(drink ? DRINKS : FOODS), [f2] = pick((drink ? DRINKS : FOODS).filter((x) => x[0] !== f)), n = R(2, 9), m = n + pick([-1, 1]);
      return oneOf(
        () => Q(`${pp.eun} ${eul(fk)} ${drink ? '마시고' : '먹고'} 싶어요. 점원이 'What would you like?' 하고 물으면 알맞은 대답은 무엇일까요?`, opts(`I'd like ${f}.`, [`I'd like ${f2}.`, `I'd likes ${f}.`, `It's ${f}.`, `I would ${f}.`]), `I'd like ${f}.`, '주문할 때는 ~을 주세요라는 뜻의 말을 써. 원하는 음식이 맞는지도 확인해 봐!'),
        () => Q(`${eun(fk)} ${n}달러예요. 'How much is it?'에 알맞은 대답은 무엇일까요?`, opts(`It's ${n} dollars.`, [`It's ${n} dollar.`, `It's ${m} dollars.`, `I'm ${n} years old.`, `It's ${n} o'clock.`]), `It's ${n} dollars.`, '값을 묻고 있어. 1달러보다 많으면 달러를 뜻하는 낱말 끝에 무엇이 붙는지도 확인해 봐!'),
        () => Q(`대답이 'I'd like ${f}.'일 때 알맞은 질문은 무엇일까요?`, ['What would you like?', 'Where would you like?', 'How much is it?', 'What did you eat?'], 'What would you like?', "'I'd like'는 주문할 때 쓰는 말이야. 무엇을 주문할지 묻는 질문을 찾아봐!"),
      )();
    },
    blank: () => {
      const [f] = pick(FOODS), [d] = pick(DRINKS), n = R(2, 9);
      return oneOf(
        () => Q(BQ, ['would', 'are', 'is', 'did'], 'would', "대답에 줄여 쓴 말 I'd가 있지? 줄이기 전의 낱말을 질문에도 써야 해!", { p: dlg('What ___ you like?', `I'd like ${f}.`) }),
        () => Q(BQ, ['like', 'likes', 'liked', 'liking'], 'like', "I'd 뒤에는 동사의 원래 모양이 와!", { p: dlg('What would you like?', `I'd ___ ${f}.`) }),
        () => Q(BQ, ['much', 'many', 'old', 'long'], 'much', '값이 얼마인지 물을 때 How 뒤에 오는 낱말을 떠올려 봐!', { p: dlg('How ___ is it?', `It's ${n} dollars.`) }),
        () => Q(BQ, [d, ...shuffle(FOODS).map((x) => x[0])], d, '마실 것을 묻고 있어. 마실 수 있는 것을 골라 봐!', { p: dlg('What would you like to drink?', "I'd like ___.") }),
      )();
    },
    order: ['What would you like?', "I'd like a sandwich.", 'How much is it?', "I'd like some water.", "It's five dollars.", "I'd like fried rice."],
    read: () => {
      const [f, fk] = pick(FOODS), [d, dk] = pick(DRINKS), n = R(5, 12);
      const p = `I'm hungry. I'd like ${f} and ${d}. It's ${n} dollars.`;
      return oneOf(
        () => Q('글쓴이가 주문한 음식은 무엇일까요?', withOthers(fk, FOODS.map((x) => x[1])), fk, "'I'd like' 바로 뒤에 나오는 음식을 찾아봐!", { p }),
        () => Q('글쓴이가 주문한 마실 것은 무엇일까요?', withOthers(dk, DRINKS.map((x) => x[1])), dk, "'and' 뒤에 나오는 마실 것을 찾아봐!", { p }),
        () => Q('모두 얼마일까요?', prefer(`${n}달러`, [], [n - 2, n - 1, n + 1, n + 2].map((x) => `${x}달러`)), `${n}달러`, "마지막 문장에서 'dollars' 앞의 수를 읽어 봐!", { p }),
      )();
    },
    qs: [
      { q: "'What would you like?'에 알맞은 대답은 무엇일까요?", ch: ["I'd like a hot dog.", "I'm from Korea.", "It's on your left.", 'I get up at 7.'], a: "I'd like a hot dog.", h: '무엇을 주문할지 묻고 있어. 먹고 싶은 음식을 말하는 대답을 찾아봐!', t: 'answer' },
      { q: "우리말 뜻이 '배고픈'인 영어는 무엇일까요?", ch: ['hungry', 'thirsty', 'delicious', 'angry'], a: 'hungry', h: '밥을 먹고 싶을 때의 느낌이야. 목마른과 헷갈리지 마!', t: 'meaning' },
      { p: "I'm thirsty. I'd like orange juice, please. It's 2 dollars.", q: '글쓴이는 무엇을 주문했을까요?', ch: ['오렌지 주스', '사과 주스', '우유', '물'], a: '오렌지 주스', h: "'I'd like' 뒤에 나오는 낱말을 찾아봐!", t: 'reading' },
      { q: '빈칸에 알맞은 말은 무엇일까요? How ___ is this salad?', ch: ['much', 'many', 'old', 'long'], a: 'much', h: '값을 물을 때 How 뒤에 오는 낱말을 떠올려 봐!', t: 'blank' },
    ],
    hunt: [
      ["주문할 때 쓰는 'I'd ___' 빈칸 팻말을 든 몬스터를 찾아라!", 'like', ['likes', 'liked', 'liking']],
      ['값을 묻는 말 How ___ is it? 빈칸 팻말을 든 몬스터를 찾아라!', 'much', ['many', 'old', 'long']],
      ["'샌드위치'를 영어로 쓴 팻말을 든 몬스터를 찾아라!", 'sandwich', ['sandwitch', 'sendwich', 'sanwich']],
    ],
    pairs: [['샌드위치', 'sandwich'], ['햄버거', 'hamburger'], ['샐러드', 'salad'], ['볶음밥', 'fried rice'], ['배고픈', 'hungry'], ['목마른', 'thirsty'], ['맛있는', 'delicious'], ['무엇을 드릴까요?', 'What would you like?']], pairRel: '우리말과 영어',
  });

  /* ---------- 6. 장래 희망 ---------- */
  const JOBS = [['pilot', '비행기 조종사'], ['doctor', '의사'], ['vet', '수의사'], ['teacher', '선생님'], ['cook', '요리사'], ['singer', '가수'], ['scientist', '과학자'], ['farmer', '농부'], ['writer', '작가'], ['artist', '화가'], ['firefighter', '소방관'], ['dancer', '무용가'], ['baker', '제빵사'], ['astronaut', '우주 비행사']];
  const art = (j) => (/^[aeiou]/.test(j) ? 'an' : 'a');
  // 까닭이 서로 겹치지 않는 직업만: [직업, 우리말, 좋아하는 것 문장, 하고 싶은 일 문장]
  const JOB_WHY = [
    ['pilot', '비행기 조종사', 'I like airplanes.', 'I want to fly in the sky.'],
    ['vet', '수의사', 'I like animals.', 'I want to help sick animals.'],
    ['cook', '요리사', 'I like cooking.', 'I want to make delicious food.'],
    ['singer', '가수', 'I like singing.', 'I want to sing on stage.'],
    ['writer', '작가', 'I like writing stories.', 'I want to write fun books.'],
    ['artist', '화가', 'I like drawing.', 'I want to draw beautiful pictures.'],
    ['dancer', '무용가', 'I like dancing.', 'I want to dance on stage.'],
    ['astronaut', '우주 비행사', 'I like space.', 'I want to go to the moon.'],
  ];
  englishUnit('5-eng-2-6', {
    title: '장래 희망',
    sc: [
      ['장래 희망을 물을 때는 What do you want to be? 라고 해. 너는 무엇이 되고 싶니? 라는 뜻이야.', { t: 'word', text: 'What do you want to be?', sub: '너는 무엇이 되고 싶니?' }],
      ['대답은 I want to be a pilot. 나는 비행기 조종사가 되고 싶어. want to be 다음에 직업을 말해!', { t: 'word', text: 'I want to be a pilot.', sub: '나는 비행기 조종사가 되고 싶어.' }],
      ['직업 이름을 알아보자. doctor는 의사, vet은 수의사, cook은 요리사, scientist는 과학자!', { t: 'list', items: ['doctor 의사', 'vet 수의사', 'cook 요리사', 'scientist 과학자', 'firefighter 소방관'] }],
      ['모음 소리로 시작하는 직업 앞에는 a 대신 an을 써. an artist, an astronaut!', { t: 'pair', l: 'a pilot', r: 'an artist' }],
    ],
    words: JOBS,
    spell: JOBS.filter((x) => !x[0].includes(' ')),
    hints: {
      meaning: '그 직업을 가진 사람이 어디에서 무슨 일을 하는지 떠올려 봐!',
      spell: SPELL_HINT,
      order: '장래 희망은 want, to, be 순서로 이어지고 직업 이름이 맨 뒤에 와!',
    },
    answer: () => {
      const pp = person(), [j, jk] = pick(JOBS), [j2] = pick(JOBS.filter((x) => x[0] !== j)), a = art(j), wa = a === 'a' ? 'an' : 'a', w = pick(JOB_WHY);
      const ans = `I want to be ${a} ${j}.`, ans3 = `${pp.P} wants to be ${a} ${j}.`;
      return oneOf(
        () => Q(`${pp.eun} ${iga(jk)} 되고 싶어요. 'What do you want to be?'에 ${pp.ko}의 대답으로 알맞은 것은 무엇일까요?`, opts(ans, [`I want to ${a} ${j}.`, `I want be ${a} ${j}.`, `I want to be ${art(j2)} ${j2}.`, `I want to be ${wa} ${j}.`]), ans, '장래 희망은 want 뒤에 to be를 붙여 말해. 직업 이름과 그 앞의 작은 낱말도 확인해 봐!'),
        () => Q(`'Why do you want to be ${art(w[0])} ${w[0]}?'에 알맞은 대답은 무엇일까요?`, withOthers(w[2], JOB_WHY.map((x) => x[2])), w[2], '그 직업을 가진 사람이 무슨 일을 하는지 떠올려 봐. 그 일과 어울리는 까닭을 골라 봐!'),
        () => Q(`${pp.eun} ${iga(jk)} 되고 싶어요. 'What does ${pp.p} want to be?'에 알맞은 대답은 무엇일까요?`, opts(ans3, [`${pp.P} want to be ${a} ${j}.`, `${pp.O} wants to be ${a} ${j}.`, `${pp.P} wants to ${a} ${j}.`, `${pp.P} wants to be ${art(j2)} ${j2}.`]), ans3, '친구 한 명에 대해 말할 때는 동사 끝 모양이 바뀌어. 누구인지와 직업도 확인해 봐!'),
      )();
    },
    blank: () => {
      const pp = person(), [j] = pick(JOBS), a = art(j);
      return oneOf(
        () => Q(BQ, ['be', 'is', 'are', 'am'], 'be', '대답을 보면 to 뒤에 어떤 낱말이 오는지 알 수 있어. 질문에도 같은 낱말을 써!', { p: dlg('What do you want to ___?', `I want to be ${a} ${j}.`) }),
        () => Q(BQ, a === 'an' ? ['an', 'a', 'is', 'are'] : ['a', 'an', 'is', 'are'], a, '직업 이름의 첫소리를 소리 내어 읽어 봐. 모음 소리로 시작하는지 살펴보자!', { p: dlg('What do you want to be?', `I want to be ___ ${j}.`) }),
        () => Q(`${sexNote(pp)} ${BQ}`, ['wants', 'want', 'wanting', 'is'], 'wants', '친구 한 명이 바라는 것을 말할 때는 동사 끝에 무엇이 붙는지 떠올려 봐!', { p: dlg(`What does ${pp.en} want to be?`, `${pp.P} ___ to be ${a} ${j}.`) }),
        () => Q(BQ, ['to', 'at', 'on', 'for'], 'to', '되고 싶다고 말할 때 want와 be 사이에 오는 짧은 낱말이야!', { p: dlg('What do you want to be?', `I want ___ be ${a} ${j}.`) }),
      )();
    },
    order: ['What do you want to be?', 'I want to be a pilot.', 'She wants to be a cook.', 'I like animals.', 'He wants to be a vet.', 'I want to be an artist.'],
    read: () => {
      const pp = person(), w = pick(JOB_WHY);
      return R(0, 1)
        ? Q(`${pp.eun} 무엇이 되고 싶을까요?`, withOthers(w[1], JOBS.map((x) => x[1])), w[1], "마지막 문장에서 'be' 뒤에 나오는 직업을 찾아봐!", { p: `Hi, I'm ${pp.en}. ${w[2]} I want to be ${art(w[0])} ${w[0]}.` })
        : Q(`${pp.eun} 무엇이 되고 싶을까요?`, withOthers(w[1], JOB_WHY.filter((x) => !(['pilot', 'astronaut'].includes(x[0]) && ['pilot', 'astronaut'].includes(w[0]))).map((x) => x[1])), w[1], '글에서 좋아하는 것과 하고 싶은 일을 찾아보고, 그런 일을 하는 직업을 떠올려 봐!', { p: `I'm ${pp.en}. ${w[2]} ${w[3]} What do I want to be?` });
    },
    qs: [
      { q: "'What do you want to be?'에 알맞은 대답은 무엇일까요?", ch: ['I want to be a singer.', 'I want a singer.', 'I like singer.', 'I was a singer.'], a: 'I want to be a singer.', h: '장래 희망을 묻고 있어. 질문의 want to be를 그대로 살린 대답을 찾아봐!', t: 'answer' },
      { q: "우리말 뜻이 '수의사'인 영어는 무엇일까요?", ch: ['vet', 'doctor', 'cook', 'farmer'], a: 'vet', h: '아픈 동물을 치료하는 사람이야. 세 글자짜리 낱말이야!', t: 'meaning' },
      { p: "I'm Junho. I like animals very much. I want to be a vet.", q: '준호의 장래 희망은 무엇일까요?', ch: ['수의사', '의사', '농부', '요리사'], a: '수의사', h: "마지막 문장에서 'be' 뒤에 나오는 직업을 찾아봐!", t: 'reading' },
      { q: '빈칸에 알맞은 말은 무엇일까요? I want to be ___ astronaut.', ch: ['an', 'a', 'is', 'are'], a: 'an', h: 'astronaut는 모음 소리로 시작하는 낱말이야!', t: 'blank' },
    ],
    hunt: [
      ["'요리사'를 뜻하는 팻말을 든 몬스터를 찾아라!", 'cook', ['cooker', 'baker', 'farmer']],
      ["'화가'를 뜻하는 팻말을 든 몬스터를 찾아라!", 'artist', ['writer', 'singer', 'dancer']],
      ["'I want to be ___ artist.' 빈칸 팻말을 든 몬스터를 찾아라!", 'an', ['a', 'is', 'am']],
    ],
    pairs: [['의사', 'doctor'], ['수의사', 'vet'], ['요리사', 'cook'], ['가수', 'singer'], ['과학자', 'scientist'], ['소방관', 'firefighter'], ['화가', 'artist'], ['비행기 조종사', 'pilot']], pairRel: '우리말과 직업 이름',
  });
})();

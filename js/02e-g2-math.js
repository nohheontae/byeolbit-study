/* 별빛 학습지 — 2학년 수학 진도 단원 (1학기 6단원 · 2학기 6단원) */
'use strict';

/* =====================================================================
   2-E. 2학년 수학 진도 단원
   - 2022 개정 국정 교과서 단원 흐름에 맞춘 개념 영상 · 문제 생성기 · 미션 · 짝 데이터
   - 문장·지문·힌트는 모두 자체 집필 (교과서 문장 복제 없음)
   - 곱셈은 곱셈구구 범위(9 × 9)까지만, 길이의 합·차는 받아올림·받아내림 없는 범위만 다룹니다.
   - 단원 수가 많아 한 파일에 둠 (12단원). 보조 함수는 즉시 실행 함수 안에 둡니다.
   ===================================================================== */
(() => {
  /* ---------- 공용 도우미 ---------- */
  const pickN = (arr, n) => shuffle(arr).slice(0, n);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const okC = (ans) => (c) => Number.isInteger(c) && c >= 0 && c !== ans;
  const numQ = (q, ans, cands, h, extra) => Q(q, choicesFrom(ans, cands.filter(okC(ans))), ans, h, extra);
  const unitQ = (q, ans, cands, unit, h, extra) => Q(q, choicesFrom(ans, cands.filter(okC(ans)), unit), `${ans}${unit}`, h, extra);
  const strQ = (q, ans, pool, h, extra) => Q(q, withOthers(ans, pool), ans, h, extra);
  const roJ = (w) => { const f = finalOf(String(w).slice(-1)); return !f || f === 'ㄹ' ? '로' : '으로'; };
  const KIDS = ['민지', '준호', '서연', '도윤', '하은', '지호', '예린', '시우'];
  const WD = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];
  // 'a × b' 꼴 식의 곱 (곱이 같은 식을 오답에서 빼려고 사용)
  const prodOf = (s) => s.split(' × ').map(Number).reduce((x, y) => x * y, 1);

  /* ---------- 수 읽기 · 자릿값 (세 자리 수 · 네 자리 수 공용) ---------- */
  const DIG = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const PLACE_V = [1, 10, 100, 1000];
  const PLACE_N = ['일의 자리', '십의 자리', '백의 자리', '천의 자리'];
  const readNum = (n) => [[1000, '천'], [100, '백'], [10, '십'], [1, '']].map(([v, u]) => { const d = Math.floor(n / v) % 10; return d ? (d === 1 && u ? '' : DIG[d]) + u : ''; }).join('');
  const digitsOf = (n) => String(n).split('').map(Number);
  const fromDigits = (ds) => Number(ds.join(''));
  const expand = (n) => digitsOf(n).map((d, i, a) => d * PLACE_V[a.length - 1 - i]).filter((x) => x).join(' + ');
  // 맨 앞은 0이 아니고 숫자가 모두 다른 수 (숫자 하나를 물어도 헷갈리지 않게)
  const distinctNum = (nd) => { const ds = pickN(range(0, 9), nd); if (ds[0] === 0) [ds[0], ds[1]] = [ds[1], ds[0]]; return fromDigits(ds); };

  function genRead(nd) {
    const lo = 10 ** (nd - 1), ds = digitsOf(R(lo, lo * 10 - 1));
    if (Math.random() < 0.5) ds[R(1, nd - 1)] = 0; // 0이 있는 수를 자주 (읽기에서 가장 많이 틀리는 부분)
    const n = fromDigits(ds), word = readNum(n);
    const near = [n + lo, n - lo, n + 10, n - 10, n + 1, n - 1, n + 2, fromDigits([...ds.slice(0, -2), ds[nd - 1], ds[nd - 2]])].filter((x) => x >= lo && x < lo * 10 && x !== n);
    if (Math.random() < 0.5) return strQ(`${n}${nj(n, '을', '를')} 읽으면 어떻게 읽을까요?`, word, near.map(readNum), '높은 자리부터 숫자와 자리 이름을 함께 읽고, 숫자가 0인 자리는 읽지 않아!');
    const naive = Number(expand(n).split(' + ').join(''));
    const cands = ds.includes(0) && String(naive).length <= nd + 1 ? [...near, naive] : near;
    return numQ(`${word}${kj(word, '을', '를')} 수로 쓰면 무엇일까요?`, n, cands, '자리마다 숫자를 하나씩 쓰고, 읽지 않은 자리에는 0을 써 볼까?');
  }
  function genPlace(nd) {
    const n = distinctNum(nd), ds = digitsOf(n), r = R(0, 3);
    const nz = ds.map((_, i) => i).filter((i) => ds[i] !== 0), i = pick(nz), d = ds[i], pi = nd - 1 - i;
    const h = '오른쪽 끝에서부터 일, 십, 백, 천 순서로 자리 이름을 붙여 볼까?';
    if (r === 0) return strQ(`${n}에서 숫자 ${d}${nj(d, '은', '는')} 어느 자리 숫자일까요?`, PLACE_N[pi], PLACE_N, h);
    if (r === 1) return numQ(`${n}에서 숫자 ${d}${nj(d, '이', '가')} 나타내는 수는 무엇일까요?`, d * PLACE_V[pi], PLACE_V.map((v) => d * v), '숫자가 어느 자리에 있는지 먼저 찾고, 그 자리가 나타내는 크기를 떠올려 봐!');
    if (r === 2) {
      const swapAt = (x, y) => { const c = [...ds]; [c[x], c[y]] = [c[y], c[x]]; return fromDigits(c); };
      const lower = ds.map((dd, k) => dd * PLACE_V[Math.max(0, nd - 2 - k)]).filter((x) => x).join(' + ');
      const pool = [expand(swapAt(0, 1)), expand(swapAt(nd - 2, nd - 1)), expand(swapAt(0, nd - 1)), lower];
      return strQ(`${n}${nj(n, '을', '를')} 자리별 값의 합으로 바르게 나타낸 것은 무엇일까요?`, expand(n), pool, '각 자리 숫자가 얼마를 나타내는지 하나씩 따져 볼까?');
    }
    const pos = R(0, nd - 1), dd = ds[pos];
    return Q(`${n}의 ${PLACE_N[nd - 1 - pos]} 숫자는 무엇일까요?`, [dd, ...shuffle(ds.filter((x) => x !== dd)), ...shuffle(range(0, 9).filter((x) => !ds.includes(x)))], dd, h);
  }
  function genSkip(nd, diff) {
    const lo = 10 ** (nd - 1), hi = lo * 10 - 1;
    const steps = nd === 3 ? [[100], [10], [1, 10]] : [[1000, 100], [100, 10], [10, 1]];
    const step = pick(steps[diff - 1]), down = diff >= 2 && Math.random() < 0.4, dir = down ? -1 : 1;
    const s = down ? R(lo + step * 4, hi) : R(lo, hi - step * 4);
    const seq = [0, 1, 2, 3].map((k) => s + dir * k * step), ans = s + dir * 4 * step;
    if (Math.random() < 0.3) return strQ(`${seq.join(', ')}에서 수는 얼마씩 ${down ? '작아질까요' : '커질까요'}?`, `${step}씩`, ['1씩', '10씩', '100씩', '1000씩'], '이웃한 두 수를 견주어 어느 자리 숫자가 바뀌는지 살펴볼까?');
    const other = step === 1 ? 10 : step / 10;
    return numQ(`${seq.join(', ')} 다음에 올 수는 무엇일까요?`, ans, [ans + dir * step, seq[3], ans + other, ans - other, ans + 1], '이웃한 두 수를 견주어 어느 자리 숫자가 얼마씩 바뀌는지 살펴볼까?');
  }
  function genCompare(nd) {
    const lo = 10 ** (nd - 1), h = '가장 높은 자리부터 차례로 숫자를 견주어 볼까?';
    if (Math.random() < 0.6) {
      const top = R(1, 9) * lo, deep = Math.random() < 0.5 ? R(0, 9) * (lo / 10) : -1, set = new Set();
      while (set.size < 4) set.add(deep >= 0 ? top + deep + R(0, lo / 10 - 1) : top + R(0, lo - 1));
      const nums = [...set], big = Math.random() < 0.5;
      return Q(`${big ? '가장 큰' : '가장 작은'} 수는 무엇일까요?`, nums, big ? Math.max(...nums) : Math.min(...nums), h);
    }
    const n = distinctNum(nd), ds = digitsOf(n), i = R(1, nd - 2);
    [ds[i], ds[i + 1]] = [ds[i + 1], ds[i]];
    const m = fromDigits(ds), big = Math.max(n, m), small = Math.min(n, m), [x, y] = shuffle([n, m]);
    const isB = (k) => nj(k, '은', '는');
    const ans = Math.random() < 0.5 ? `${big}${isB(big)} ${small}보다 커요` : `${small}${isB(small)} ${big}보다 작아요`;
    const wrong = [`${big}${isB(big)} ${small}보다 작아요`, `${small}${isB(small)} ${big}보다 커요`, `${big}${nj(big, '과', '와')} ${small}${isB(small)} 같아요`];
    return Q(`${x}${nj(x, '과', '와')} ${y}의 크기를 바르게 비교한 것은 무엇일까요?`, [ans, ...wrong], ans, h);
  }

  /* =====================================================================
     1학기 1단원 · 세 자리 수
     ===================================================================== */
  defineUnit('2-math-1-1', {
    title: '세 자리 수',
    sc: [
      ['90보다 10 큰 수, 99보다 1 큰 수를 100이라고 해. 백이라고 읽어!', { t: 'word', text: '100', sub: '백' }],
      ['10이 10개 모여도 100이 돼. 10씩 묶음 열 개를 세어 볼까?', { t: 'groups', size: 10, count: 10, e: '🔹', label: '10이 10개면 100' }],
      ['100이 3개면 300, 삼백이야. 100이 5개면 500, 오백이지!', { t: 'list', items: ['100이 3개 · 300 삼백', '100이 5개 · 500 오백', '100이 9개 · 900 구백'] }],
      ['347은 100이 3개, 10이 4개, 1이 7개인 수야. 삼백사십칠이라고 읽어.', { t: 'list', items: ['347', '300 + 40 + 7', '백의 자리 3 · 십의 자리 4', '일의 자리 7'] }],
      ['100씩 뛰어 세면 백의 자리 숫자가 1씩 커져. 크기를 비교할 때는 백의 자리부터 차례로 비교해!', { t: 'list', items: ['100씩: 120, 220, 320, 420', '10씩: 350, 360, 370, 380', '452는 425보다 커요'] }],
    ],
    gens: [
      { tag: '2-math-1-1.hundred', label: '백과 몇백', diff: 1, make: () => {
        const n = R(1, 9), r = R(0, 4);
        if (r === 0) return numQ(`100이 ${n}개이면 얼마일까요?`, n * 100, [n * 10, n * 1000, (n + 1) * 100, (n - 1) * 100, n], '백이 하나씩 늘 때마다 백의 자리 숫자가 하나씩 커져!');
        if (r === 1) return numQ(`${n * 100}${nj(n * 100, '은', '는')} 100이 몇 개인 수일까요?`, n, [n * 10, n + 1, n - 1, n + 2], '백의 자리 숫자가 무엇인지 살펴볼까?');
        if (r === 2) return numQ(`${pick(['90보다 10 큰 수', '99보다 1 큰 수', '10이 10개인 수', '80보다 20 큰 수'])}는 무엇일까요?`, 100, [99, 101, 110, 1000, 190], '십씩 뛰어 세거나 하나씩 이어 세어 볼까?');
        if (r === 3) {
          const m = R(1, 8), up = Math.random() < 0.5, base = up ? m * 100 : (m + 1) * 100, ans = up ? base + 100 : base - 100;
          return numQ(`${base}보다 100 ${up ? '큰' : '작은'} 수는 무엇일까요?`, ans, [base + 10, base - 10, base, up ? ans + 100 : ans - 100], '백의 자리 숫자만 하나 바뀐다는 걸 떠올려 봐!');
        }
        return strQ(`${n * 100}${nj(n * 100, '을', '를')} 읽으면 어떻게 읽을까요?`, readNum(n * 100), [readNum(n * 10), readNum(n * 1000), readNum((n % 9 + 1) * 100), readNum(n * 100 + n)], '맨 앞의 숫자를 읽고 그 자리의 이름을 붙여 볼까?');
      } },
      { tag: '2-math-1-1.make', label: '세 자리 수 만들기', diff: 1, make: () => {
        const a = R(1, 9), b = R(0, 9), c = R(0, 9), n = a * 100 + b * 10 + c;
        if (Math.random() < 0.6) {
          const parts = [`100이 ${a}개`, b && `10이 ${b}개`, c && `1이 ${c}개`].filter(Boolean).join(', ');
          return numQ(`${parts}인 수는 무엇일까요?`, n, [a * 100 + c * 10 + b, c * 100 + b * 10 + a, n + 10, n - 10, n + 100, b ? n + 1 : a * 10 + c], '백 모형, 십 모형, 일 모형의 수를 각 자리에 차례로 써 볼까?');
        }
        const f = (x, y, z) => `100이 ${x}개, 10이 ${y}개, 1이 ${z}개`;
        return strQ(`${n}${nj(n, '은', '는')} 어떤 수일까요?`, f(a, b, c), [f(c, b, a), f(a, c, b), f(b, a, c), f(a, (b + 1) % 10, c), f(a, b, (c + 1) % 10), f((a % 9) + 1, b, c)].filter((s) => !s.startsWith('100이 0개')), '각 자리 숫자가 무엇인지 하나씩 살펴볼까?');
      } },
      { tag: '2-math-1-1.read', label: '세 자리 수 읽고 쓰기', diff: 1, make: () => genRead(3) },
      { tag: '2-math-1-1.place', label: '자릿값', diff: 2, make: () => genPlace(3) },
      { tag: '2-math-1-1.skip', label: '뛰어 세기', diff: 1, leveled: true, make: (diff = R(1, 3)) => genSkip(3, diff) },
      { tag: '2-math-1-1.compare', label: '수의 크기 비교', diff: 2, make: () => genCompare(3) },
    ],
    qs: [
      { q: '10이 10개이면 얼마일까요?', ch: [100, 20, 1000, 110], a: 100, h: '십씩 열 번 뛰어 세어 볼까?', tag: '2-math-1-1.hundred' },
      { q: '706을 바르게 읽은 것은 무엇일까요?', ch: ['칠백육', '칠십육', '칠백영육', '칠백육십'], a: '칠백육', h: '숫자가 0인 자리는 읽지 않는다는 것을 떠올려 봐!', tag: '2-math-1-1.read' },
      { q: '528에서 숫자 2가 나타내는 수는 무엇일까요?', ch: [2, 20, 200, 28], a: 20, h: '숫자 2가 어느 자리에 있는지 먼저 찾아볼까?', tag: '2-math-1-1.place' },
      { q: '640, 650, 660, 670 다음에 올 수는 무엇일까요?', ch: [680, 671, 770, 700], a: 680, h: '십의 자리 숫자가 어떻게 바뀌는지 살펴볼까?', tag: '2-math-1-1.skip' },
    ],
    hunt: [
      ['100이 4개인 수를 든 몬스터를 찾아라!', '400', ['40', '4', '104', '4000']],
      ['삼백오를 숫자로 쓴 팻말을 든 몬스터를 찾아라!', '305', ['3005', '350', '35', '503']],
      ['495보다 10 큰 수를 든 몬스터를 찾아라!', '505', ['496', '595', '485', '415']],
    ],
    pairs: [['백', '100'], ['삼백', '300'], ['오백', '500'], ['칠백', '700'], ['구백', '900'], ['사백이십', '420']],
    pairRel: '수 이름과 숫자가 짝꿍',
  });

  /* =====================================================================
     1학기 2단원 · 여러 가지 도형 (삼각형 · 사각형 · 원 · 오각형 · 육각형 · 칠교판 · 쌓기나무)
     ===================================================================== */
  const POLY = [['삼각형', 3], ['사각형', 4], ['오각형', 5], ['육각형', 6]];
  const SHAPE_NAMES = ['삼각형', '사각형', '오각형', '육각형', '원'];
  const SHAPE_PICS = [['🔺', '삼각형'], ['🟦', '사각형'], ['🟥', '사각형'], ['🔵', '원'], ['🟠', '원']];
  const SHAPE_FACTS = {
    삼각형: { t: ['변이 3개예요', '꼭짓점이 3개예요', '곧은 선으로 둘러싸여 있어요'], f: ['변이 4개예요', '꼭짓점이 없어요', '굽은 선으로 둘러싸여 있어요', '꼭짓점이 4개예요', '변이 5개예요'] },
    사각형: { t: ['변이 4개예요', '꼭짓점이 4개예요', '곧은 선으로 둘러싸여 있어요'], f: ['변이 3개예요', '꼭짓점이 3개예요', '꼭짓점이 없어요', '굽은 선으로만 되어 있어요', '변이 6개예요'] },
    원: { t: ['꼭짓점이 없어요', '곧은 선이 없어요', '굽은 선으로 이어져 있어요', '어느 쪽에서 보아도 똑같이 둥글어요'], f: ['꼭짓점이 1개예요', '변이 4개예요', '뾰족한 곳이 있어요', '곧은 선이 2개 있어요', '변이 1개예요'] },
  };
  const TANGRAM = [
    ['칠교판은 조각이 모두 몇 개일까요?', 7, [5, 6, 8]],
    ['칠교판 조각 중 삼각형은 몇 개일까요?', 5, [2, 3, 7]],
    ['칠교판 조각 중 사각형은 몇 개일까요?', 2, [1, 3, 5]],
    ['칠교판 조각 중 원 모양 조각은 몇 개일까요?', 0, [1, 2, 7]],
    ['칠교판 조각 중 꼭짓점이 4개인 조각은 몇 개일까요?', 2, [4, 5, 7]],
    ['칠교판 조각 중 변이 3개인 조각은 몇 개일까요?', 5, [3, 4, 7]],
    ['칠교판에서 가장 큰 조각은 어떤 모양일까요?', '삼각형', ['사각형', '원', '오각형']],
    ['칠교판 조각 7개를 모두 맞추어 놓은 칠교판 전체는 어떤 모양일까요?', '사각형', ['삼각형', '원', '육각형']],
    ['칠교판에서 크기가 제일 큰 삼각형 조각은 몇 개일까요?', 2, [1, 3, 5]],
  ];
  const BLOCK_C = ['빨간', '파란', '노란', '초록'];
  const REL = [['위', '아래'], ['왼쪽', '오른쪽'], ['앞', '뒤']];
  defineUnit('2-math-1-2', {
    title: '여러 가지 도형',
    sc: [
      ['곧은 선 3개로 둘러싸인 도형을 삼각형이라고 해. 곧은 선은 변, 두 변이 만나는 점은 꼭짓점이야.', { t: 'word', text: '🔺', sub: '삼각형 · 변 3개 · 꼭짓점 3개' }],
      ['곧은 선 4개로 둘러싸인 도형은 사각형이야. 변도 4개, 꼭짓점도 4개지!', { t: 'word', text: '🟦', sub: '사각형 · 변 4개 · 꼭짓점 4개' }],
      ['원은 어느 쪽에서 보아도 똑같이 동그래. 곧은 선도, 뾰족한 꼭짓점도 없어.', { t: 'word', text: '🔵', sub: '원 · 변과 꼭짓점이 없어요' }],
      ['변이 5개면 오각형, 6개면 육각형이야. 칠교판은 삼각형 5조각과 사각형 2조각, 모두 7조각이야.', { t: 'list', items: ['오각형: 변 5개 · 꼭짓점 5개', '육각형: 변 6개 · 꼭짓점 6개', '칠교판: 삼각형 5 · 사각형 2'] }],
      ['쌓기나무는 1층부터 차례로 세어 봐. 1층에 3개, 2층에 1개면 모두 4개야!', { t: 'list', items: ['1층 3개', '2층 1개', '모두 4개'] }],
    ],
    gens: [
      { tag: '2-math-1-2.name', label: '도형의 이름', diff: 1, make: () => {
        const r = R(0, 4), h = '도형의 변이나 꼭짓점을 하나씩 짚으며 세어 볼까?';
        if (r < 3) {
          const [nm, k] = pick(POLY);
          const q = r === 0 ? `곧은 선 ${k}개로 둘러싸인 도형을 무엇이라고 할까요?` : `${['', '변', '꼭짓점'][r]}이 ${k}개인 도형은 무엇일까요?`;
          return strQ(q, nm, SHAPE_NAMES, h);
        }
        if (r === 3) return strQ(pick(['곧은 선이 없고 굽은 선으로 이어진 동그란 도형은 무엇일까요?', '꼭짓점도 변도 없는 동그란 도형은 무엇일까요?', '어느 쪽에서 보아도 똑같이 동그란 도형은 무엇일까요?']), '원', SHAPE_NAMES, '보기의 도형을 하나씩 그려 보며 뾰족한 곳이 있는지 살펴볼까?');
        const [e, nm] = pick(SHAPE_PICS);
        return strQ('그림의 도형은 무엇일까요?', nm, SHAPE_NAMES, '곧은 선이 몇 개인지, 뾰족한 곳이 있는지 살펴볼까?', { v: { t: 'big', text: e } });
      } },
      { tag: '2-math-1-2.count', label: '변과 꼭짓점의 수', diff: 1, make: () => {
        const r = R(0, 3), part = pick(['변', '꼭짓점']), h = '도형을 떠올리며 변과 꼭짓점을 하나씩 짚어 세어 볼까?';
        if (r === 0) { const [nm, k] = pick([...POLY, ['원', 0]]); return numQ(`${nm}의 ${part}${kj(part, '은', '는')} 몇 개일까요?`, k, [k + 1, k - 1, k + 2, 2 * k], h); }
        const [[a, ka], [b, kb]] = pickN(POLY, 2).sort((x, y) => x[1] - y[1]);
        if (r === 1) return numQ(`${a}${kj(a, '과', '와')} ${b}의 ${part}${kj(part, '을', '를')} 모두 세면 몇 개일까요?`, ka + kb, [ka + kb + 1, ka + kb - 1, kb - ka, ka * 2], h);
        if (r === 2) return numQ(`${b}${kj(b, '은', '는')} ${a}보다 ${part}${kj(part, '이', '가')} 몇 개 더 많을까요?`, kb - ka, [kb - ka + 1, ka + kb, kb, ka], h);
        const [nm, k] = pick(POLY);
        return numQ(`${nm}의 변의 수와 꼭짓점의 수를 더하면 몇 개일까요?`, 2 * k, [k, 2 * k + 1, 2 * k - 1, 2 * k + 2], h);
      } },
      { tag: '2-math-1-2.fact', label: '도형의 특징', diff: 2, make: () => {
        const nm = pick(Object.keys(SHAPE_FACTS)), { t, f } = SHAPE_FACTS[nm], h = '도형을 머릿속에 그려 보고 설명을 하나씩 따져 볼까?';
        if (Math.random() < 0.6) { const ans = pick(t); return Q(`${nm}에 대한 설명으로 옳은 것은 무엇일까요?`, [ans, ...pickN(f, 3)], ans, h); }
        const ans = pick(f);
        return Q(`${nm}에 대한 설명으로 옳지 않은 것은 무엇일까요?`, [ans, ...pickN(t, 3)], ans, h);
      } },
      { tag: '2-math-1-2.tangram', label: '칠교판', diff: 2, make: () => {
        const [q, a, w] = pick(TANGRAM);
        return Q(q, [a, ...w], a, '칠교판의 일곱 조각을 떠올리며 모양별로 하나씩 세어 볼까?');
      } },
      { tag: '2-math-1-2.stack', label: '쌓기나무 개수', diff: 1, make: () => {
        const a = R(2, 5), b = R(1, a), three = Math.random() < 0.4, c = three ? R(1, b) : 0, s = a + b + c;
        const shape = `1층에 ${a}개, 2층에 ${b}개${three ? `, 3층에 ${c}개` : ''}`, h = '층마다 쌓기나무 수를 차례로 더해 볼까?';
        if (Math.random() < 0.6) return numQ(`쌓기나무를 ${shape} 쌓았어요. 쌓기나무는 모두 몇 개일까요?`, s, [s + 1, s - 1, a, a + b === s ? s + 2 : a + b], h);
        const have = R(1, s - 1), need = s - have;
        return numQ(`쌓기나무가 ${have}개 있어요. ${shape}를 쌓으려면 쌓기나무가 몇 개 더 필요할까요?`, need, [s, need + 1, need - 1, have], '모양을 만드는 데 필요한 쌓기나무 수를 먼저 구해 볼까?');
      } },
      { tag: '2-math-1-2.pos', label: '쌓기나무의 위치', diff: 2, make: () => {
        const [c1, c2] = pickN(BLOCK_C, 2), rel = pick(REL), k = R(0, 1), w = rel[k], opp = rel[1 - k];
        const pool = ['위', '아래', '왼쪽', '오른쪽', '앞', '뒤'], base = `${c1} 쌓기나무 ${w}에 ${c2} 쌓기나무가 있어요.`;
        const ask = Math.random() < 0.5, ans = ask ? opp : w, q = ask ? `${c1} 쌓기나무는 ${c2} 쌓기나무의 어느 쪽에 있을까요?` : `${c2} 쌓기나무는 ${c1} 쌓기나무의 어느 쪽에 있을까요?`;
        return Q(`${base} ${q}`, [ans, ans === w ? opp : w, ...pickN(pool.filter((x) => !rel.includes(x)), 2)], ans, '두 쌓기나무를 직접 놓았다고 생각하고, 물어보는 쌓기나무를 기준으로 살펴볼까?');
      } },
    ],
    qs: [
      { q: '삼각형에서 두 변이 만나는 점을 무엇이라고 할까요?', ch: ['꼭짓점', '변', '중심', '면'], a: '꼭짓점', h: '뾰족하게 튀어나온 곳의 이름을 떠올려 봐!', tag: '2-math-1-2.name' },
      { q: '칠교판 조각 중 삼각형 조각은 몇 개일까요?', ch: [5, 2, 7, 4], a: 5, h: '칠교판의 조각을 모양별로 나누어 세어 볼까?', tag: '2-math-1-2.tangram' },
      { q: '쌓기나무를 1층에 4개, 2층에 2개 쌓았어요. 쌓기나무는 모두 몇 개일까요?', ch: [6, 5, 8, 2], a: 6, h: '층마다 쌓기나무 수를 더해 볼까?', tag: '2-math-1-2.stack' },
    ],
    hunt: [
      ['꼭짓점이 4개인 도형을 든 몬스터를 찾아라!', '사각형', ['삼각형', '원', '오각형', '육각형']],
      ['꼭짓점이 없는 도형을 든 몬스터를 찾아라!', '원', ['삼각형', '사각형', '오각형']],
      ['칠교판 조각의 수를 든 몬스터를 찾아라!', '7', ['5', '6', '8', '2']],
    ],
    pairs: [['삼각형', '변 3개'], ['사각형', '변 4개'], ['오각형', '변 5개'], ['육각형', '변 6개'], ['원', '꼭짓점 없음'], ['칠교판', '7조각']],
    pairRel: '도형과 특징이 짝꿍',
  });

  /* =====================================================================
     1학기 3단원 · 덧셈과 뺄셈 (받아올림·받아내림 있는 두 자리 수)
     ===================================================================== */
  const carryMistake = (a, b) => (Math.floor(a / 10) + Math.floor(b / 10)) * 10 + (((a % 10) + (b % 10)) % 10); // 받아올림을 잊은 답
  const borrowMistake = (a, b) => Math.abs(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10)); // 큰 숫자에서 작은 숫자를 뺀 실수
  // diff 1 (두 자리)+(한 자리) · 2 (두 자리)+(두 자리), 합 99 이하 · 3 십의 자리에서도 받아올림 (합 100 이상)
  function addPair(diff) {
    let a, b;
    if (diff === 1) do { a = R(11, 89); b = R(2, 9); } while ((a % 10) + b < 10 || a + b > 99);
    else if (diff === 2) do { a = R(11, 79); b = R(11, 79); } while ((a % 10) + (b % 10) < 10 || a + b > 99);
    else do { a = R(25, 98); b = R(25, 98); } while (a + b < 100 || (a % 10) + (b % 10) < 10);
    return [a, b];
  }
  // diff 1 (두 자리)-(한 자리) · 2 (몇십)-(몇십몇) · 3 (두 자리)-(두 자리)  — 모두 받아내림 있음
  function subPair(diff) {
    let a, b;
    if (diff === 1) do { a = R(21, 98); b = R(2, 9); } while (a % 10 >= b);
    else if (diff === 2) { a = R(2, 9) * 10; do { b = R(11, a - 1); } while (b % 10 === 0); }
    else do { a = R(31, 98); b = R(12, a - 5); } while (a % 10 >= b % 10);
    return [a, b];
  }
  const eqStr = ([x, op, y, z]) => `${x} ${op} ${y} = ${z}`;
  const eqTrue = ([x, op, y, z]) => (op === '+' ? x + y : x - y) === z;
  defineUnit('2-math-1-3', {
    title: '덧셈과 뺄셈',
    sc: [
      ['일의 자리끼리 더해서 10이 넘으면 십의 자리로 1을 받아올림해. 27 더하기 5는 32야!', { t: 'list', items: ['27 + 5', '일의 자리: 7 + 5 = 12', '십의 자리: 1 + 2 = 3', '답: 32'] }],
      ['두 자리 수끼리도 같아. 38 더하기 45는 일의 자리가 13이라 1을 올리고, 십의 자리는 1 더하기 3 더하기 4로 8이야. 그래서 83!', { t: 'list', items: ['38 + 45', '일의 자리: 8 + 5 = 13', '십의 자리: 1 + 3 + 4 = 8', '답: 83'] }],
      ['일의 자리끼리 뺄 수 없으면 십의 자리에서 10을 받아내림해. 52 빼기 18은 34야.', { t: 'list', items: ['52 - 18', '일의 자리: 12 - 8 = 4', '십의 자리: 4 - 1 = 3', '답: 34'] }],
      ['덧셈과 뺄셈은 서로 친구야. 25 더하기 17은 42니까, 42 빼기 17은 25, 42 빼기 25는 17이야.', { t: 'list', items: ['25 + 17 = 42', '42 - 17 = 25', '42 - 25 = 17'] }],
      ['모르는 수는 네모로 나타내. 네모 더하기 8이 15면, 15 빼기 8로 네모를 구할 수 있어!', { t: 'word', text: '□ + 8 = 15', sub: '□ = 15 - 8 = 7' }],
    ],
    gens: [
      { tag: '2-math-1-3.add', label: '받아올림 있는 덧셈', diff: 1, leveled: true, make: (diff = R(1, 3)) => {
        const [a, b] = addPair(diff), s = a + b;
        return numQ(`${a} + ${b} = ?`, s, [carryMistake(a, b), s + 10, s + 1, s - 1, s + 11], '일의 자리부터 더하고, 십이 넘으면 윗자리로 받아올림하는 것을 잊지 마!');
      } },
      { tag: '2-math-1-3.sub', label: '받아내림 있는 뺄셈', diff: 1, leveled: true, make: (diff = R(1, 3)) => {
        const [a, b] = subPair(diff), d = a - b;
        return numQ(`${a} - ${b} = ?`, d, [borrowMistake(a, b), d + 10, d - 10, d + 1, d - 1], '일의 자리끼리 뺄 수 없으면 십의 자리에서 받아내림해 볼까?');
      } },
      { tag: '2-math-1-3.three', label: '세 수의 계산', diff: 2, make: () => {
        const [o1, o2] = pick([['+', '+'], ['+', '-'], ['-', '+'], ['-', '-']]), f = (x, op, y) => (op === '+' ? x + y : x - y);
        let a, b, c, m, r;
        do { a = R(10, 70); b = R(5, 40); c = R(5, 40); m = f(a, o1, b); r = f(m, o2, c); } while (m <= 0 || m > 99 || r <= 0 || r > 99);
        const wrongOrder = f(a, o1, f(b, o1 === '-' ? (o2 === '+' ? '-' : '+') : o2, c));
        return numQ(`${a} ${o1} ${b} ${o2} ${c} = ?`, r, [wrongOrder, r + 10, r - 10, r + 1, r - 1], '앞에서부터 두 수씩 차례로 계산해 볼까?');
      } },
      { tag: '2-math-1-3.relation', label: '덧셈과 뺄셈의 관계', diff: 2, make: () => {
        let a, b; do { a = R(12, 68); b = R(12, 68); } while (a + b > 99 || a === b);
        const c = a + b, h = '전체와 두 부분이 무엇인지 먼저 찾아볼까? 전체에서 한 부분을 빼면 다른 부분이 남아!';
        if (Math.random() < 0.5) {
          const ans = eqStr(pick([[c, '-', a, b], [c, '-', b, a]]));
          const wrong = [[a, '-', b, c], [b, '-', a, c], [c, '-', a, c], [c, '-', b, c], [c, '-', a, a + 10], [a, '-', c, b]].filter((e) => !eqTrue(e)).map(eqStr);
          return Q(`${a} + ${b} = ${c}${nj(c, '을', '를')} 뺄셈식으로 바르게 나타낸 것은 무엇일까요?`, [ans, ...pickN(wrong, 3)], ans, h);
        }
        const ans = eqStr(pick([[a, '+', b, c], [b, '+', a, c]]));
        const wrong = [[c, '+', a, b], [c, '+', b, a], [a, '+', c, b], [b, '+', c, a], [a, '+', b, c + 10]].filter((e) => !eqTrue(e)).map(eqStr);
        return Q(`${c} - ${a} = ${b}${nj(b, '을', '를')} 덧셈식으로 바르게 나타낸 것은 무엇일까요?`, [ans, ...pickN(wrong, 3)], ans, h);
      } },
      { tag: '2-math-1-3.box', label: '□의 값 구하기', diff: 2, make: () => {
        const x = R(12, 70), y = R(8, 99 - x), s = x + y, k = R(0, 3), h = '덧셈과 뺄셈의 관계를 이용해 거꾸로 계산해 볼까?';
        if (k === 0) return numQ(`어떤 수에 ${y}${nj(y, '을', '를')} 더했더니 ${s}${nj(s, '이', '가')} 되었어요. 어떤 수는 무엇일까요?`, x, [s + y, x + 10, x - 10, x + 1], h, { v: { t: 'big', text: `□ + ${y} = ${s}` } });
        if (k === 1) return numQ(`${x}에 어떤 수를 더했더니 ${s}${nj(s, '이', '가')} 되었어요. 어떤 수는 무엇일까요?`, y, [s + x, y + 10, y - 10, y + 1], h, { v: { t: 'big', text: `${x} + □ = ${s}` } });
        if (k === 2) return numQ(`어떤 수에서 ${y}${nj(y, '을', '를')} 뺐더니 ${x}${nj(x, '이', '가')} 되었어요. 어떤 수는 무엇일까요?`, s, [Math.abs(x - y), s + 10, s - 10, s - 1], h, { v: { t: 'big', text: `□ - ${y} = ${x}` } });
        return numQ(`${s}에서 어떤 수를 뺐더니 ${x}${nj(x, '이', '가')} 되었어요. 어떤 수는 무엇일까요?`, y, [s + x, y + 10, y - 10, y + 1], h, { v: { t: 'big', text: `${s} - □ = ${x}` } });
      } },
      { tag: '2-math-1-3.story', label: '덧셈·뺄셈 이야기', diff: 2, make: () => {
        const k = R(0, 4), h = '모으는 상황인지, 덜어 내거나 견주는 상황인지 먼저 생각해 볼까?';
        if (k <= 1) {
          const [a, b] = addPair(R(1, 2)), s = a + b;
          const q = k === 0 ? `줄넘기를 어제 ${a}번, 오늘 ${b}번 했어요. 모두 몇 번 했을까요?` : `동화책을 어제 ${a}쪽 읽고 오늘 ${b}쪽을 더 읽었어요. 모두 몇 쪽 읽었을까요?`;
          return numQ(q, s, [carryMistake(a, b), s + 10, s + 1, s - 1], h);
        }
        const [a, b] = subPair(R(1, 3)), d = a - b;
        const q = k === 2 ? `색종이 ${a}장 중에서 ${b}장을 썼어요. 남은 색종이는 몇 장일까요?` : k === 3 ? `구슬 ${a}개 중에서 ${b}개를 동생에게 주었어요. 남은 구슬은 몇 개일까요?` : `밤을 형은 ${a}개, 나는 ${b}개 주웠어요. 형은 나보다 몇 개 더 주웠을까요?`;
        return numQ(q, d, [borrowMistake(a, b), d + 10, d + 1, d - 1, a + b], h);
      } },
    ],
    qs: [
      { q: '46 + 38 = ?', ch: [84, 74, 712, 85], a: 84, h: '일의 자리끼리 더한 값이 십을 넘는지 먼저 살펴볼까?', tag: '2-math-1-3.add' },
      { q: '60 - 24 = ?', ch: [36, 44, 46, 34], a: 36, h: '일의 자리 0에서는 뺄 수 없으니 십의 자리에서 받아내림해 볼까?', tag: '2-math-1-3.sub' },
      { q: '어떤 수에 19를 더했더니 45가 되었어요. 어떤 수는 무엇일까요?', v: { t: 'big', text: '□ + 19 = 45' }, ch: [26, 64, 36, 27], a: 26, h: '더한 수를 다시 빼면 처음 수가 나와!', tag: '2-math-1-3.box' },
    ],
    hunt: [
      ['36 더하기 27의 답을 든 몬스터를 찾아라!', '63', ['53', '513', '64', '62']],
      ['53 빼기 28의 답을 든 몬스터를 찾아라!', '25', ['35', '31', '24', '26']],
      ['네모 더하기 9가 31일 때 네모에 알맞은 수를 든 몬스터를 찾아라!', '22', ['40', '21', '23', '32']],
    ],
    pairs: [['17 + 8', '25'], ['39 + 24', '63'], ['42 - 6', '36'], ['70 - 33', '37'], ['56 + 27', '83'], ['91 - 45', '46']],
    pairRel: '식과 답이 짝꿍',
  });

  /* =====================================================================
     1학기 4단원 · 길이 재기 (여러 가지 단위 · 1cm · 자로 재기 · 어림하기)
     ===================================================================== */
  const SHORT_LONG = [['클립', '연필'], ['클립', '우산'], ['지우개', '연필'], ['지우개', '우산'], ['연필', '우산'], ['클립', '빗자루'], ['지우개', '빗자루']];
  const RULER_OBJ = ['연필', '크레파스', '풀', '색연필', '나뭇잎', '열쇠', '머리핀', '숟가락'];
  const EST_CM = [['엄지손톱의 너비', 1, [10, 30, 100]], ['클립의 길이', 3, [30, 60, 100]], ['지우개의 길이', 5, [1, 50, 100]], ['색종이 한 변의 길이', 15, [1, 2, 100]], ['공책의 긴 쪽', 25, [2, 5, 100]], ['숟가락의 길이', 20, [2, 80, 200]]];
  defineUnit('2-math-1-4', {
    title: '길이 재기',
    sc: [
      ['뼘이나 클립으로도 길이를 잴 수 있어. 그런데 사람마다 뼘의 길이가 달라서 잰 횟수가 달라지지.', { t: 'pair', l: '민지 6뼘', r: '준호 8뼘' }],
      ['그래서 누구나 똑같이 쓰는 단위가 필요해. 이만큼의 길이를 1cm라고 쓰고, 1 센티미터라고 읽어.', { t: 'word', text: '1cm', sub: '1 센티미터' }],
      ['자로 길이를 잴 때는 물건의 한쪽 끝을 눈금 0에 맞추고, 다른 쪽 끝의 눈금을 읽어.', { t: 'list', items: ['한쪽 끝을 0에 맞추기', '다른 쪽 끝의 눈금 읽기', '눈금 7이면 7cm'] }],
      ['끝이 눈금 사이에 있으면 더 가까운 쪽 눈금을 읽고 약을 붙여. 6과 7 사이에서 7에 더 가까우면 약 7cm야.', { t: 'word', text: '약 7cm', sub: '7에 더 가까울 때' }],
      ['자를 쓰지 않고 길이를 짐작하는 것을 어림이라고 해. 어림한 길이도 앞에 약을 붙여 말해.', { t: 'word', text: '어림하기', sub: '색종이 한 변은 약 15cm' }],
    ],
    gens: [
      { tag: '2-math-1-4.unit', label: '여러 가지 단위', diff: 2, make: () => {
        if (Math.random() < 0.5) {
          const [s, l] = pick(SHORT_LONG), more = Math.random() < 0.5, ans = more ? s : l;
          return Q(`같은 줄넘기 줄의 길이를 ${s}${kj(s, '과', '와')} ${l}${roJ(l)} 재었어요. 잰 횟수가 더 ${more ? '많은' : '적은'} 것은 무엇일까요?`, [ans, more ? l : s, '두 가지가 같아요', '알 수 없어요'], ans, '짧은 물건과 긴 물건으로 같은 길이를 잰다고 상상해 볼까?');
        }
        const [p1, p2] = pickN(KIDS, 2), [x, y] = pickN(range(6, 12), 2), ans = x < y ? p1 : p2;
        return Q(`책상의 긴 쪽을 ${p1}${kj(p1, '은', '는')} ${x}뼘, ${p2}${kj(p2, '은', '는')} ${y}뼘으로 재었어요. 한 뼘의 길이가 더 긴 친구는 누구일까요?`, [ans, ans === p1 ? p2 : p1, '두 친구가 같아요', '알 수 없어요'], ans, '한 뼘이 길면 끝까지 재는 데 몇 번이 필요할지 생각해 볼까?');
      } },
      { tag: '2-math-1-4.cm', label: '1cm 알기', diff: 1, make: () => {
        const n = R(2, 15), r = R(0, 2), h = '작은 눈금 한 칸의 길이가 몇 번인지 세면 길이를 알 수 있어!';
        if (r === 0) return unitQ(`1cm가 ${n}번이면 몇 cm일까요?`, n, [n + 1, n - 1, n * 10, n + 10], 'cm', h);
        if (r === 1) return unitQ(`${n}cm는 1cm가 몇 번일까요?`, n, [n + 1, n - 1, n * 10, n + 2], '번', h);
        return Q(`${n}cm를 바르게 읽은 것은 무엇일까요?`, [`${n} 센티미터`, `${n} 미터`, `${n + 1} 센티미터`, `${n * 10} 센티미터`], `${n} 센티미터`, 'cm는 길이를 나타내는 단위야. 영상에서 배운 읽는 법을 떠올려 봐!');
      } },
      { tag: '2-math-1-4.ruler', label: '자로 길이 재기', diff: 1, leveled: true, make: (diff = R(1, 3)) => {
        const obj = pick(RULER_OBJ);
        if (diff === 1) { const e = R(3, 15); return unitQ(`${obj}의 한쪽 끝을 자의 눈금 0에 맞추었더니 다른 쪽 끝이 눈금 ${e}에 닿았어요. ${obj}의 길이는 몇 cm일까요?`, e, [e + 1, e - 1, e + 10, e + 2], 'cm', '다른 쪽 끝이 닿은 눈금을 읽어 볼까?'); }
        const s = R(1, 6), L = R(3, 10), e = s + L, h = '시작한 눈금부터 작은 칸이 몇 개인지 하나씩 세어 볼까?';
        if (diff === 2) return unitQ(`${obj}의 한쪽 끝은 자의 눈금 ${s}에, 다른 쪽 끝은 눈금 ${e}에 닿았어요. ${obj}의 길이는 몇 cm일까요?`, L, [e, s + e, L + 1, L - 1], 'cm', h);
        return unitQ(`자의 눈금 ${s}부터 ${e}까지는 1cm가 몇 번일까요?`, L, [e, s + e, L + 1, L - 1], '번', h);
      } },
      { tag: '2-math-1-4.about', label: '약 몇 cm', diff: 2, make: () => {
        const k = R(2, 12), hiSide = Math.random() < 0.5, ans = hiSide ? k + 1 : k, obj = pick(RULER_OBJ);
        const ch = choicesFrom(ans, [k, k + 1, k + 2, k - 1].filter(okC(ans)), 'cm').map((c) => `약 ${c}`);
        return Q(`${obj}의 한쪽 끝을 자의 눈금 0에 맞추었어요. 다른 쪽 끝은 눈금 ${k}${nj(k, '과', '와')} ${k + 1} 사이에 있고, ${ans}에 더 가까워요. ${obj}의 길이는 약 몇 cm일까요?`, ch, `약 ${ans}cm`, '눈금 사이에 있을 때는 더 가까운 쪽 눈금을 읽고 앞에 약을 붙여!');
      } },
      { tag: '2-math-1-4.estimate', label: '길이 어림하기', diff: 2, make: () => {
        if (Math.random() < 0.5) {
          const [obj, x, w] = pick(EST_CM), f = (c) => `약 ${c}cm`;
          return Q(`${obj}${kj(obj, '은', '는')} 약 몇 cm일까요?`, [f(x), ...w.map(f)], f(x), '눈금 한 칸이 얼마나 짧은지 떠올리며 짐작해 볼까?');
        }
        const L = R(10, 30), names = pickN(KIDS, 4), diffs = pickN(range(1, 6), 4);
        const ests = diffs.map((d) => L + (Math.random() < 0.5 ? d : -d)), ans = names[diffs.indexOf(Math.min(...diffs))];
        const p = `실제 길이가 ${L}cm인 리본을 보고 친구들이 길이를 어림했어요. ${names.map((nm, i) => `${nm}${kj(nm, '은', '는')} 약 ${ests[i]}cm`).join(', ')}라고 했어요.`;
        return Q('실제 길이에 가장 가깝게 어림한 친구는 누구일까요?', names, ans, '실제 길이와 어림한 길이의 차이를 하나씩 구해 볼까?', { p });
      } },
    ],
    qs: [
      { q: '자의 눈금 2에서 9까지는 몇 cm일까요?', ch: ['7cm', '9cm', '11cm', '2cm'], a: '7cm', h: '시작한 눈금부터 작은 칸을 하나씩 세어 볼까?', tag: '2-math-1-4.ruler' },
      { q: '같은 길이를 잴 때 잰 횟수가 가장 많은 것은 무엇일까요?', ch: ['클립', '연필', '우산', '빗자루'], a: '클립', h: '단위가 짧을수록 몇 번을 재야 할지 생각해 볼까?', tag: '2-math-1-4.unit' },
      { q: '1cm가 5번이면 몇 cm일까요?', ch: ['5cm', '1cm', '6cm', '50cm'], a: '5cm', h: '작은 눈금 한 칸이 몇 번인지 세어 볼까?', tag: '2-math-1-4.cm' },
    ],
    hunt: [
      ['1cm가 8번인 길이를 든 몬스터를 찾아라!', '8cm', ['1cm', '80cm', '9cm', '18cm']],
      ['눈금 3에서 10까지의 길이를 든 몬스터를 찾아라!', '7cm', ['10cm', '13cm', '3cm', '6cm']],
      ['색종이 한 변의 길이로 알맞은 팻말을 든 몬스터를 찾아라!', '약 15cm', ['약 1cm', '약 150cm', '약 2cm']],
    ],
    pairs: [['엄지손톱 너비', '약 1cm'], ['클립', '약 3cm'], ['지우개', '약 5cm'], ['색종이 한 변', '약 15cm'], ['숟가락', '약 20cm'], ['공책의 긴 쪽', '약 25cm']],
    pairRel: '물건과 어림한 길이가 짝꿍',
  });

  /* =====================================================================
     1학기 5단원 · 분류하기
     ===================================================================== */
  const GOOD_C = ['색깔', '모양', '다리의 수', '바퀴의 수', '구멍의 수', '사는 곳', '날개가 있는지 없는지'];
  const BAD_C = ['예쁜 것과 예쁘지 않은 것', '좋아하는 것과 싫어하는 것', '귀여운 것과 무서운 것', '맛있는 것과 맛없는 것', '멋진 것과 멋없는 것'];
  const LEG2 = ['닭', '참새', '오리', '타조', '펭귄'], LEG4 = ['강아지', '고양이', '소', '말', '토끼', '돼지'];
  const WATER = ['고래', '붕어', '상어', '문어', '오징어'], LAND = ['사자', '토끼', '다람쥐', '코끼리', '여우'];
  const GROUPS = [
    ['다리가 2개인 동물', LEG2, LEG4], ['다리가 4개인 동물', LEG4, LEG2], ['물속에 사는 동물', WATER, LAND], ['땅 위에 사는 동물', LAND, WATER],
    ['하늘을 나는 탈것', ['비행기', '헬리콥터', '열기구'], ['자동차', '기차', '배', '자전거', '버스']],
    ['물 위나 물속을 다니는 탈것', ['배', '요트', '잠수함'], ['자동차', '기차', '비행기', '자전거']],
    ['학용품', ['연필', '지우개', '공책', '자', '풀'], ['숟가락', '냄비', '칫솔', '수건']],
  ];
  const CS = [['🔴', '빨간색', '원'], ['🔵', '파란색', '원'], ['🟡', '노란색', '원'], ['🟥', '빨간색', '사각형'], ['🟦', '파란색', '사각형'], ['🟨', '노란색', '사각형']];
  const FRUITS = [['🍎', '사과'], ['🍌', '바나나'], ['🍇', '포도'], ['🍓', '딸기'], ['🍊', '귤'], ['🍑', '복숭아']];
  defineUnit('2-math-1-5', {
    title: '분류하기',
    sc: [
      ['물건을 기준에 따라 나누는 것을 분류라고 해. 분류를 하면 정리하기가 쉬워져!', { t: 'title', text: '분류하기' }],
      ['기준은 누가 나누어도 결과가 같아야 해. 색깔, 모양, 다리의 수는 좋은 기준이야.', { t: 'list', items: ['색깔 ⭕', '모양 ⭕', '다리의 수 ⭕', '예쁜 것 ❌'] }],
      ['예쁜 것과 예쁘지 않은 것은 사람마다 생각이 달라서 분류 기준으로 알맞지 않아.', { t: 'pair', l: '예뻐!', r: '안 예뻐!' }],
      ['색깔을 기준으로 나누고 세어 볼까? 빨간색 3개, 파란색 2개야.', { t: 'word', text: '🔴🟥🔴 | 🔵🟦', sub: '빨간색 3개 · 파란색 2개' }],
      ['분류해서 세어 보면 무엇이 가장 많은지 한눈에 알 수 있어.', { t: 'list', items: ['🍎 사과 4개', '🍌 바나나 2개', '🍇 포도 5개', '가장 많은 것: 포도'] }],
    ],
    gens: [
      { tag: '2-math-1-5.criterion', label: '분류 기준', diff: 1, make: () => {
        const h = '누가 나누어도 결과가 똑같이 나오는 기준인지 생각해 볼까?';
        if (Math.random() < 0.5) { const ans = pick(GOOD_C); return Q('분류 기준으로 알맞은 것은 무엇일까요?', [ans, ...pickN(BAD_C, 3)], ans, h); }
        const ans = pick(BAD_C);
        return Q('분류 기준으로 알맞지 않은 것은 무엇일까요?', [ans, ...pickN(GOOD_C, 3)], ans, h);
      } },
      { tag: '2-math-1-5.belong', label: '기준에 맞게 모으기', diff: 1, make: () => {
        const [rule, yes, no] = pick(GROUPS), h = '보기를 하나씩 떠올리며 기준에 맞는지 따져 볼까?';
        if (Math.random() < 0.6) { const ans = pick(yes); return Q(`${rule}끼리 모으려고 해요. 이 무리에 들어갈 것은 무엇일까요?`, [ans, ...pickN(no, 3)], ans, h); }
        const ans = pick(no);
        return Q(`${rule}끼리 모으려고 해요. 이 무리에 들어갈 수 없는 것은 무엇일까요?`, [ans, ...pickN(yes, 3)], ans, h);
      } },
      { tag: '2-math-1-5.count', label: '분류하여 세기', diff: 1, make: () => {
        const n = R(7, 12), items = Array.from({ length: n }, () => pick(CS)), [, c, s] = pick(items), r = R(0, 2);
        const test = r === 0 ? (x) => x[1] === c : r === 1 ? (x) => x[2] === s : (x) => x[1] === c && x[2] === s;
        const label = r === 0 ? `${c}인 것은` : r === 1 ? `${s} 모양은` : `${c} ${s}${kj(s, '은', '는')}`, cnt = items.filter(test).length;
        return numQ(`그림에서 ${label} 모두 몇 개일까요?`, cnt, [cnt + 1, cnt - 1, n - cnt, cnt + 2], '기준에 맞는 것에 하나씩 표시하면서 세어 볼까?', { v: { t: 'big', text: items.map((x) => x[0]).join('') } });
      } },
      { tag: '2-math-1-5.most', label: '분류한 결과 알아보기', diff: 2, make: () => {
        const fs = pickN(FRUITS, 4), counts = pickN(range(1, 6), 4), v = { t: 'big', text: shuffle(fs.flatMap(([e], i) => Array(counts[i]).fill(e))).join('') };
        if (Math.random() < 0.3) { const i = R(0, 3), nm = fs[i][1]; return numQ(`그림에서 ${nm}${kj(nm, '은', '는')} 몇 개일까요?`, counts[i], [counts[i] + 1, counts[i] - 1, counts[(i + 1) % 4]], '같은 과일끼리 모아서 하나씩 세어 볼까?', { v }); }
        const most = Math.random() < 0.5, ans = fs[counts.indexOf(most ? Math.max(...counts) : Math.min(...counts))][1];
        return Q(`과일을 종류별로 분류해 세어 보려고 해요. 그림에서 수가 ${most ? '가장 많은' : '가장 적은'} 과일은 무엇일까요?`, fs.map((f) => f[1]), ans, '같은 과일끼리 모아서 하나씩 세어 볼까?', { v });
      } },
      { tag: '2-math-1-5.which', label: '분류 기준 찾기', diff: 2, make: () => {
        const r = R(0, 2), h = '한 무리 안에서 모두 똑같은 점이 무엇인지 찾아볼까?', q = '두 무리로 나누었어요. 어떤 기준으로 분류했을까요?';
        if (r === 0) {
          const [c1, c2] = pickN(['빨간색', '파란색', '노란색'], 2), g = (c) => { const two = CS.filter((x) => x[1] === c); return shuffle([...two, pick(two)]).map((x) => x[0]).join(''); };
          return Q(q, ['색깔', '모양', '크기', '개수'], '색깔', h, { v: { t: 'big', text: `${g(c1)} | ${g(c2)}` } });
        }
        if (r === 1) {
          const g = (s) => { const pool = CS.filter((x) => x[2] === s); return shuffle([...pickN(pool, 2), pick(pool)]).map((x) => x[0]).join(''); };
          return Q(q, ['모양', '색깔', '크기', '개수'], '모양', h, { v: { t: 'big', text: `${g('원')} | ${g('사각형')}` } });
        }
        const legs = Math.random() < 0.5, [A, B] = legs ? [pickN(LEG2, 3), pickN(LEG4, 3)] : [pickN(WATER, 3), pickN(LAND, 3)];
        const list = (g) => `${g.join(', ')}${kj(g[2], '이', '가')}`, ans = legs ? '다리의 수' : '사는 곳';
        return Q(q, [ans, '색깔', '좋아하는 것', '이름의 첫 글자'], ans, h, { p: `가 무리에는 ${list(A)} 있고, 나 무리에는 ${list(B)} 있어요.` });
      } },
    ],
    qs: [
      { q: '분류 기준으로 알맞지 않은 것은 무엇일까요?', ch: ['좋아하는 것과 싫어하는 것', '색깔', '모양', '다리의 수'], a: '좋아하는 것과 싫어하는 것', h: '누가 나누어도 결과가 똑같은지 따져 볼까?', tag: '2-math-1-5.criterion' },
      { q: '그림에서 노란색인 것은 모두 몇 개일까요?', v: { t: 'big', text: '🟡🟦🟨🔴🟡🔵' }, ch: [3, 2, 4, 6], a: 3, h: '노란색인 것에 하나씩 표시하며 세어 볼까?', tag: '2-math-1-5.count' },
      { q: '다리가 4개인 동물끼리 모으려고 해요. 이 무리에 들어갈 것은 무엇일까요?', ch: ['고양이', '닭', '참새', '오리'], a: '고양이', h: '보기의 동물을 하나씩 떠올리며 다리를 세어 볼까?', tag: '2-math-1-5.belong' },
    ],
    hunt: [
      ['분류 기준으로 알맞은 것을 든 몬스터를 찾아라!', '색깔', ['예쁜 것', '좋아하는 것', '귀여운 것']],
      ['다리가 2개인 동물을 든 몬스터를 찾아라!', '닭', ['강아지', '소', '말', '토끼']],
      ['하늘을 나는 탈것을 든 몬스터를 찾아라!', '비행기', ['자동차', '배', '기차', '자전거']],
    ],
    pairs: [['닭', '다리 2개'], ['강아지', '다리 4개'], ['고래', '물속'], ['비행기', '하늘'], ['자동차', '땅 위'], ['연필', '학용품']],
    pairRel: '동물·물건과 무리가 짝꿍',
  });

  /* =====================================================================
     1학기 6단원 · 곱셈 (묶어 세기 · 몇의 몇 배 · 곱셈식)
     ===================================================================== */
  const SNACK_E = ['🍪', '🍩', '🧁', '🍬', '🍓', '🌷'];
  const MUL_STORY = [
    (a, b) => `한 접시에 만두가 ${a}개씩 있어요. ${b}접시에 있는 만두는 모두 몇 개일까요?`,
    (a, b) => `한 봉지에 사탕이 ${a}개씩 들어 있어요. ${b}봉지에 들어 있는 사탕은 모두 몇 개일까요?`,
    (a, b) => `한 모둠에 학생이 ${a}명씩 있어요. ${b}모둠의 학생은 모두 몇 명일까요?`,
    (a, b) => `필통 하나에 연필이 ${a}자루씩 들어 있어요. 필통 ${b}개에 들어 있는 연필은 모두 몇 자루일까요?`,
  ];
  defineUnit('2-math-1-6', {
    title: '곱셈',
    sc: [
      ['물건이 많을 때는 하나씩 세는 것보다 묶어 세면 빨라. 2씩 묶으면 2, 4, 6, 8!', { t: 'groups', size: 2, count: 4, e: '🍒', label: '2, 4, 6, 8' }],
      ['3씩 4묶음은 3의 4배라고 해. 3을 4번 더한 것과 같아.', { t: 'groups', size: 3, count: 4, e: '🍩', label: '3의 4배' }],
      ['3의 4배를 곱셈식으로 3 × 4 = 12라고 써. 3 곱하기 4는 12와 같습니다라고 읽어.', { t: 'list', items: ['3 + 3 + 3 + 3 = 12', '3 × 4 = 12', '3 곱하기 4는 12와 같습니다'] }],
      ['곱셈은 같은 수를 여러 번 더하는 것을 간단하게 나타낸 거야.', { t: 'grid', w: 3, h: 4 }],
    ],
    gens: [
      { tag: '2-math-1-6.group', label: '묶어 세기', diff: 1, make: () => {
        const size = R(2, 5), count = R(2, 5), e = pick(SNACK_E), p = size * count, r = R(0, 2);
        if (r === 0) return numQ(`${size}개씩 ${count}묶음이면 모두 몇 개일까요?`, p, [p + size, p - size, size + count, p + 1], '묶음을 하나씩 짚으며 뛰어 세어 볼까?', { v: { t: 'groups', size, count, e } });
        if (r === 1) return unitQ(`그림을 ${size}개씩 묶으면 몇 묶음이 될까요?`, count, [count + 1, count - 1, size, p], '묶음', '정해진 수만큼 손으로 묶어 가며 세어 볼까?', { v: { t: 'dots', a: p, e } });
        return numQ(`${size}씩 ${count}번 뛰어 세면 얼마일까요?`, p, [p + size, p - size, size + count, p - 1], '뛸 때마다 손가락을 하나씩 접으며 세어 볼까?');
      } },
      { tag: '2-math-1-6.times', label: '몇의 몇 배', diff: 1, make: () => {
        const a = R(2, 9), b = R(2, 9), p = a * b, r = R(0, 2), h = '같은 수를 여러 번 더한다고 생각해 볼까?';
        if (r === 0) return numQ(`${a}의 ${b}배는 얼마일까요?`, p, [a + b, p + a, p - a, p + 1], h);
        if (r === 1) return unitQ(`${p}${nj(p, '은', '는')} ${a}의 몇 배일까요?`, b, [b + 1, b - 1, a, b + 2], '배', '그 수를 몇 번 더해야 되는지 하나씩 더해 볼까?');
        return unitQ(`노란 끈은 ${a}cm, 초록 끈은 ${p}cm예요. 초록 끈의 길이는 노란 끈의 길이의 몇 배일까요?`, b, [b + 1, b - 1, a, p - a], '배', '노란 끈을 몇 번 이어야 초록 끈과 길이가 같아지는지 생각해 볼까?');
      } },
      { tag: '2-math-1-6.eq', label: '곱셈식', diff: 2, make: () => {
        const a = R(2, 9), b = pick(range(2, 6).filter((x) => x !== a)), p = a * b, r = R(0, 2), ans = `${a} × ${b} = ${p}`;
        if (r === 0) return Q(`${Array(b).fill(a).join(' + ')}${nj(a, '을', '를')} 곱셈식으로 나타낸 것은 무엇일까요?`, [ans, `${b} × ${b} = ${b * b}`, `${a} + ${b} = ${a + b}`, `${a} × ${b + 1} = ${a * (b + 1)}`, `${a} × ${a} = ${a * a}`], ans, '같은 수가 몇 번 더해졌는지 세어 볼까?');
        if (r === 1) {
          const s = (x, op, y, z) => `${x} ${op} ${y}${nj(y, '은', '는')} ${z}${nj(z, '과', '와')} 같습니다`, good = s(a, '곱하기', b, p);
          return Q(`${a} × ${b} = ${p}${nj(p, '을', '를')} 바르게 읽은 것은 무엇일까요?`, [good, s(a, '더하기', b, p), s(a, '곱하기', b, a + b), s(b, '더하기', a, p + 1)], good, '곱셈 기호를 무엇이라고 읽는지 떠올려 봐!');
        }
        return Q(`한 봉지에 귤이 ${a}개씩 ${b}봉지 있어요. 귤의 수를 곱셈식으로 나타낸 것은 무엇일까요?`, [ans, `${a} + ${b} = ${a + b}`, `${a} × ${b} = ${p + a}`, `${a} × ${b + 1} = ${a * (b + 1)}`], ans, '몇 개씩 몇 묶음인지 먼저 찾고, 곱이 맞는지도 확인해 봐!');
      } },
      { tag: '2-math-1-6.story', label: '곱셈 이야기', diff: 2, make: () => {
        const r = R(0, 5);
        if (r === 4) { const b = R(2, 9); return numQ(`자동차 한 대에 바퀴가 4개씩 있어요. 자동차 ${b}대의 바퀴는 모두 몇 개일까요?`, 4 * b, [4 + b, 4 * b + 4, 4 * b - 4, 4 * b + 1], '자동차 한 대마다 바퀴를 묶음으로 생각하고 뛰어 세어 볼까?'); }
        if (r === 5) { const b = R(2, 9); return numQ(`세발자전거 한 대에 바퀴가 3개씩 있어요. 세발자전거 ${b}대의 바퀴는 모두 몇 개일까요?`, 3 * b, [3 + b, 3 * b + 3, 3 * b - 3, 3 * b + 1], '자전거 한 대마다 바퀴를 묶음으로 생각하고 뛰어 세어 볼까?'); }
        const a = R(2, 9), b = R(2, 9), p = a * b;
        return numQ(MUL_STORY[r](a, b), p, [a + b, p + a, p - a, p + b], '몇씩 몇 묶음인지 찾아서 곱셈으로 생각해 볼까?');
      } },
      { tag: '2-math-1-6.meaning', label: '곱셈의 뜻', diff: 2, make: () => {
        const a = R(2, 9), b = R(2, 9);
        if (Math.random() < 0.5) return unitQ(`${a} × ${b}${nj(b, '은', '는')} ${a}${nj(a, '을', '를')} 몇 번 더한 것과 같을까요?`, b, [a, b + 1, b - 1, a * b], '번', '곱하기 뒤에 있는 수가 무엇을 뜻하는지 떠올려 봐!');
        return unitQ(`${a}씩 ${b}묶음은 ${a}의 몇 배일까요?`, b, [a, b + 1, b - 1, a * b], '배', '묶음의 수와 몇 배가 어떤 관계인지 떠올려 봐!');
      } },
    ],
    qs: [
      { q: '3의 5배는 얼마일까요?', ch: [15, 8, 35, 12], a: 15, h: '3을 몇 번 더해야 하는지 생각해 볼까?', tag: '2-math-1-6.times' },
      { q: '6 + 6 + 6 + 6을 곱셈식으로 나타낸 것은 무엇일까요?', ch: ['6 × 4 = 24', '4 × 4 = 16', '6 + 4 = 10', '6 × 6 = 36'], a: '6 × 4 = 24', h: '6이 몇 번 더해졌는지 세어 볼까?', tag: '2-math-1-6.eq' },
      { q: '🍩 4개씩 3묶음이면 모두 몇 개일까요?', v: { t: 'groups', size: 4, count: 3, e: '🍩' }, ch: [12, 7, 16, 10], a: 12, h: '4씩 뛰어 세어 볼까?', tag: '2-math-1-6.group' },
    ],
    hunt: [
      ['5의 3배를 든 몬스터를 찾아라!', '15', ['8', '53', '10', '20']],
      ['2 곱하기 6의 답을 든 몬스터를 찾아라!', '12', ['8', '26', '10', '14']],
      ['4 + 4 + 4를 곱셈식으로 쓴 팻말을 든 몬스터를 찾아라!', '4 × 3', ['3 × 3', '4 + 3', '4 × 4']],
    ],
    pairs: [['2의 3배', '6'], ['3의 3배', '9'], ['4의 2배', '8'], ['5의 2배', '10'], ['2의 6배', '12'], ['7의 2배', '14']],
    pairRel: '몇의 몇 배와 답이 짝꿍',
  });

  /* =====================================================================
     2학기 1단원 · 네 자리 수
     ===================================================================== */
  defineUnit('2-math-2-1', {
    title: '네 자리 수',
    sc: [
      ['999보다 1 큰 수, 900보다 100 큰 수를 1000이라고 해. 천이라고 읽어!', { t: 'word', text: '1000', sub: '천' }],
      ['100이 10개 모여도 1000이야. 1000이 3개면 3000, 삼천이지.', { t: 'list', items: ['100이 10개 · 1000', '1000이 3개 · 3000 삼천', '1000이 7개 · 7000 칠천'] }],
      ['2475는 1000이 2개, 100이 4개, 10이 7개, 1이 5개인 수야. 이천사백칠십오라고 읽어.', { t: 'list', items: ['2475', '2000 + 400 + 70 + 5', '천의 자리 2 · 백의 자리 4', '십의 자리 7 · 일의 자리 5'] }],
      ['1000씩 뛰어 세면 천의 자리 숫자가 1씩 커져. 크기를 비교할 때는 천의 자리부터 차례로 비교해!', { t: 'list', items: ['1000씩: 3200, 4200, 5200', '100씩: 3200, 3300, 3400', '4521은 4512보다 커요'] }],
    ],
    gens: [
      { tag: '2-math-2-1.thousand', label: '천과 몇천', diff: 1, make: () => {
        const n = R(1, 9), r = R(0, 4), h = '천은 백이 열 개 모인 수라는 걸 떠올려 볼까?';
        if (r === 0) return numQ(`${pick(['900보다 100 큰 수', '990보다 10 큰 수', '999보다 1 큰 수', '100이 10개인 수'])}는 무엇일까요?`, 1000, [100, 999, 1001, 1100, 9000, 1010], h);
        if (r === 1) return numQ(`1000이 ${n}개이면 얼마일까요?`, n * 1000, [n * 100, (n + 1) * 1000, (n - 1) * 1000, n * 10, n], '천이 하나씩 늘 때마다 천의 자리 숫자가 하나씩 커져!');
        if (r === 2) return numQ(`${n * 1000}${nj(n * 1000, '은', '는')} 1000이 몇 개인 수일까요?`, n, [n * 10, n * 100, n + 1, n - 1], '천의 자리 숫자가 무엇인지 살펴볼까?');
        if (r === 3) { const x = R(1, 9) * 100; return numQ(`1000은 ${x}보다 얼마만큼 더 큰 수일까요?`, 1000 - x, [x, 1000 - x + 100, 1000 - x - 100, 1000 + x], '백씩 뛰어 세어서 천이 될 때까지 몇 번 뛰는지 세어 볼까?'); }
        return strQ(`${n * 1000}${nj(n * 1000, '을', '를')} 읽으면 어떻게 읽을까요?`, readNum(n * 1000), [readNum(n * 100), readNum(n * 10), readNum((n % 9 + 1) * 1000), readNum(n * 1000 + n * 100)], '맨 앞의 숫자를 읽고 그 자리의 이름을 붙여 볼까?');
      } },
      { tag: '2-math-2-1.make', label: '네 자리 수 만들기', diff: 1, make: () => {
        const a = R(1, 9), b = R(0, 9), c = R(0, 9), d = R(0, 9), n = a * 1000 + b * 100 + c * 10 + d;
        if (Math.random() < 0.6) {
          const parts = [`1000이 ${a}개`, b && `100이 ${b}개`, c && `10이 ${c}개`, d && `1이 ${d}개`].filter(Boolean).join(', ');
          return numQ(`${parts}인 수는 무엇일까요?`, n, [a * 1000 + c * 100 + b * 10 + d, n + 100, n - 100, a < 9 ? n + 1000 : n - 1000, n + 10, n - 10, a * 100 + c * 10 + d], '천 모형, 백 모형, 십 모형, 일 모형의 수를 각 자리에 차례로 써 볼까?');
        }
        const bb = R(1, 9), cc = R(1, 9), m = a * 1000 + bb * 100 + cc * 10;
        return unitQ(`1000원짜리 지폐 ${a}장, 100원짜리 동전 ${bb}개, 10원짜리 동전 ${cc}개는 모두 얼마일까요?`, m, [a * 1000 + cc * 100 + bb * 10, m + 100, m - 100, a < 9 ? m + 1000 : m - 1000, a + bb + cc], '원', '지폐와 동전이 각각 어느 자리 숫자가 되는지 생각해 볼까?');
      } },
      { tag: '2-math-2-1.read', label: '네 자리 수 읽고 쓰기', diff: 1, make: () => genRead(4) },
      { tag: '2-math-2-1.place', label: '자릿값', diff: 2, make: () => genPlace(4) },
      { tag: '2-math-2-1.skip', label: '뛰어 세기', diff: 1, leveled: true, make: (diff = R(1, 3)) => genSkip(4, diff) },
      { tag: '2-math-2-1.compare', label: '수의 크기 비교', diff: 2, make: () => genCompare(4) },
    ],
    qs: [
      { q: '5000은 1000이 몇 개인 수일까요?', ch: [5, 50, 500, 4], a: 5, h: '천의 자리 숫자를 살펴볼까?', tag: '2-math-2-1.thousand' },
      { q: '3060을 바르게 읽은 것은 무엇일까요?', ch: ['삼천육십', '삼천육백', '삼백육십', '삼천영육십'], a: '삼천육십', h: '숫자가 0인 자리는 읽지 않는다는 걸 떠올려 봐!', tag: '2-math-2-1.read' },
      { q: '6427에서 숫자 4가 나타내는 수는 무엇일까요?', ch: [4, 40, 400, 4000], a: 400, h: '숫자 4가 어느 자리에 있는지 먼저 찾아볼까?', tag: '2-math-2-1.place' },
    ],
    hunt: [
      ['999보다 1 큰 수를 든 몬스터를 찾아라!', '1000', ['1001', '998', '9990', '100']],
      ['1000이 4개, 10이 5개인 수를 든 몬스터를 찾아라!', '4050', ['4500', '450', '4005', '40050']],
      ['3500보다 1000 큰 수를 든 몬스터를 찾아라!', '4500', ['3600', '5500', '2500', '3510']],
    ],
    pairs: [['천', '1000'], ['이천', '2000'], ['오천', '5000'], ['구천', '9000'], ['삼천이백', '3200'], ['칠천오십', '7050']],
    pairRel: '수 이름과 숫자가 짝꿍',
  });

  /* =====================================================================
     2학기 2단원 · 곱셈구구 (2~9단 · 1단 · 0의 곱 · 곱셈표)
     ===================================================================== */
  const DAN = [[2, 5], [3, 4, 6], [7, 8, 9]];
  const otherProducts = (a, b) => [`${a} × ${b + 1}`, `${a + 1} × ${b}`, `${b} × ${a + 1}`, `${b + 1} × ${a}`, `${a} × ${Math.max(1, b - 1)}`, `${Math.max(1, a - 1)} × ${b}`, `${a} × ${b + 2}`, `${b - 1} × ${a}`, `${b} × ${a - 1}`].filter((s) => prodOf(s) !== a * b && s.split(' × ').every((x) => +x >= 1 && +x <= 9)).filter((s, i, arr) => arr.indexOf(s) === i);
  const GUGU_STORY = [
    [8, (b) => `문어 한 마리의 다리는 8개예요. 문어 ${b}마리의 다리는 모두 몇 개일까요?`],
    [4, (b) => `강아지 한 마리의 다리는 4개예요. 강아지 ${b}마리의 다리는 모두 몇 개일까요?`],
    [2, (b) => `오리 한 마리의 다리는 2개예요. 오리 ${b}마리의 다리는 모두 몇 개일까요?`],
    [7, (b) => `1주일은 7일이에요. ${b}주일은 모두 며칠일까요?`],
    [0, (a, b) => `한 상자에 도넛이 ${a}개씩 들어 있어요. ${b}상자에 들어 있는 도넛은 모두 몇 개일까요?`],
    [0, (a, b) => `의자가 한 줄에 ${a}개씩 ${b}줄 놓여 있어요. 의자는 모두 몇 개일까요?`],
  ];
  defineUnit('2-math-2-2', {
    title: '곱셈구구',
    sc: [
      ['2단 곱셈구구는 곱이 2씩 커져. 2, 4, 6, 8, 10! 5단은 5씩 커지지.', { t: 'list', items: ['2 × 1 = 2', '2 × 2 = 4', '2 × 3 = 6', '5 × 3 = 15'] }],
      ['3단, 4단, 6단, 8단도 마찬가지야. 몇 단이면 곱이 그 수만큼씩 커져.', { t: 'grid', w: 4, h: 3 }],
      ['9단은 곱의 십의 자리 숫자는 1씩 커지고, 일의 자리 숫자는 1씩 작아져.', { t: 'list', items: ['9 × 2 = 18', '9 × 3 = 27', '9 × 4 = 36', '9 × 5 = 45'] }],
      ['1과 어떤 수의 곱은 항상 그 수야. 0과 어떤 수의 곱, 어떤 수와 0의 곱은 항상 0이지.', { t: 'list', items: ['1 × 5 = 5', '0 × 5 = 0', '5 × 0 = 0'] }],
      ['곱셈표를 보면 곱하는 두 수의 순서를 바꾸어도 곱이 같아. 3 × 4와 4 × 3은 둘 다 12야!', { t: 'pair', l: '3 × 4 = 12', r: '4 × 3 = 12' }],
    ],
    gens: [
      { tag: '2-math-2-2.table', label: '곱셈구구', diff: 1, leveled: true, make: (diff = R(1, 3)) => {
        const a = pick(DAN[diff - 1]), b = R(2, 9), p = a * b;
        return numQ(`${a} × ${b} = ?`, p, [p + a, p - a, p + 1, p - 1, a + b], '그 단의 곱셈구구를 처음부터 차례로 외워 볼까?');
      } },
      { tag: '2-math-2-2.onezero', label: '1단과 0의 곱', diff: 1, make: () => {
        const a = R(2, 9), k = R(0, 5), h1 = '하나씩 여러 번 모으거나 여러 개를 한 번 모으면 어떻게 될까?', h0 = '아무것도 없는 것을 여러 번 모으면 어떻게 될까?';
        if (k === 0) return numQ(`1 × ${a} = ?`, a, [a + 1, a - 1, 1, a * 10], h1);
        if (k === 1) return numQ(`${a} × 1 = ?`, a, [a + 1, a - 1, 1, a * 10], h1);
        if (k === 2) return numQ(`0 × ${a} = ?`, 0, [a, 1, a + 1], h0);
        if (k === 3) return numQ(`${a} × 0 = ?`, 0, [a, 1, a + 1], h0);
        if (k === 4) return numQ(`꽃병 ${a}개에 꽃이 1송이씩 꽂혀 있어요. 꽃은 모두 몇 송이일까요?`, a, [a + 1, 1, a * 2], h1);
        return numQ(`접시 ${a}개에 쿠키가 0개씩 있어요. 쿠키는 모두 몇 개일까요?`, 0, [a, 1, a + 1], h0);
      } },
      { tag: '2-math-2-2.missing', label: '곱셈구구로 □ 구하기', diff: 2, make: () => {
        const a = R(2, 9), b = R(2, 9), p = a * b, h = '곱셈구구를 차례로 외우며 곱이 같아지는 곳을 찾아볼까?';
        if (Math.random() < 0.5) return numQ(`${a}에 어떤 수를 곱하면 ${p}${nj(p, '이', '가')} 될까요?`, b, [b + 1, b - 1, a, p - a], h, { v: { t: 'big', text: `${a} × □ = ${p}` } });
        return numQ(`어떤 수에 ${b}${nj(b, '을', '를')} 곱하면 ${p}${nj(p, '이', '가')} 될까요?`, a, [a + 1, a - 1, b, p - b], h, { v: { t: 'big', text: `□ × ${b} = ${p}` } });
      } },
      { tag: '2-math-2-2.rule', label: '곱셈표의 규칙', diff: 2, make: () => {
        const r = R(0, 3);
        if (r === 0) { const a = R(2, 9); return numQ(`곱셈구구에서 ${a}단의 곱은 얼마씩 커질까요?`, a, [a + 1, a - 1, a * 2, 10], '그 단의 곱을 차례로 써 보고 이웃한 두 곱의 차를 구해 볼까?'); }
        if (r === 1) {
          const [a, b] = pickN(range(2, 9), 2), ans = `${b} × ${a}`;
          return Q(`${a} × ${b}${nj(b, '과', '와')} 곱이 같은 것은 무엇일까요?`, [ans, ...pickN(otherProducts(a, b), 3)], ans, '보기마다 곱을 구해 보거나, 곱하는 두 수의 순서를 바꿔 볼까?');
        }
        if (r === 2) return Q('5단 곱셈구구에서 곱의 일의 자리 숫자는 무엇과 무엇이 되풀이될까요?', ['0과 5', '1과 5', '5와 10', '2와 5'], '0과 5', '5단 곱을 차례로 써 보고 일의 자리 숫자만 살펴볼까?');
        const a = pick([2, 4, 6, 8]);
        return Q(`${a}단 곱셈구구의 곱은 모두 어떤 수일까요?`, ['짝수', '홀수', '10보다 큰 수', '한 자리 수'], '짝수', '곱을 몇 개 써 보고 둘씩 짝을 지을 수 있는지 살펴볼까?');
      } },
      { tag: '2-math-2-2.story', label: '곱셈구구 활용', diff: 2, make: () => {
        const [fa, f] = pick(GUGU_STORY), b = R(2, 9), a = fa || R(2, 9), p = a * b;
        return numQ(fa ? f(b) : f(a, b), p, [p + a, p - a, a + b, p + 1], '몇씩 몇 묶음인지 찾아서 곱셈구구를 떠올려 볼까?');
      } },
      { tag: '2-math-2-2.compare', label: '곱의 크기 비교', diff: 2, make: () => {
        const exprs = [], prods = new Set();
        while (exprs.length < 4) { const s = `${R(2, 9)} × ${R(2, 9)}`, v = prodOf(s); if (!prods.has(v)) { prods.add(v); exprs.push(s); } }
        const big = Math.random() < 0.5, target = big ? Math.max(...prods) : Math.min(...prods), ans = exprs.find((s) => prodOf(s) === target);
        return Q(`곱이 ${big ? '가장 큰' : '가장 작은'} 것은 무엇일까요?`, exprs, ans, '보기마다 곱셈구구로 곱을 구해서 견주어 볼까?');
      } },
    ],
    qs: [
      { q: '7 × 8 = ?', ch: [56, 54, 48, 63], a: 56, h: '7단을 처음부터 차례로 외워 볼까?', tag: '2-math-2-2.table' },
      { q: '0 × 9 = ?', ch: [0, 9, 1, 90], a: 0, h: '아무것도 없는 것을 여러 번 모으면 어떻게 될까?', tag: '2-math-2-2.onezero' },
      { q: '곱셈구구에서 4단의 곱은 얼마씩 커질까요?', ch: [4, 2, 8, 1], a: 4, h: '그 단의 곱을 차례로 써 보고 이웃한 두 곱의 차를 구해 볼까?', tag: '2-math-2-2.rule' },
    ],
    hunt: [
      ['6 곱하기 7의 답을 든 몬스터를 찾아라!', '42', ['36', '48', '13', '49']],
      ['1 곱하기 8의 답을 든 몬스터를 찾아라!', '8', ['1', '9', '18', '0']],
      ['5 곱하기 0의 답을 든 몬스터를 찾아라!', '0', ['5', '50', '1', '10']],
    ],
    pairs: [['3 × 7', '21'], ['4 × 6', '24'], ['8 × 9', '72'], ['6 × 6', '36'], ['9 × 3', '27'], ['7 × 5', '35']],
    pairRel: '곱셈과 곱이 짝꿍',
  });

  /* =====================================================================
     2학기 3단원 · 길이 재기 (1m · m와 cm · 길이의 합과 차 · 어림하기)
     ===================================================================== */
  const mcm = (m, c) => (c ? `${m}m ${c}cm` : `${m}m`);
  const lenFmt = (t) => (Math.random() < 0.5 ? `${t}cm` : mcm(Math.floor(t / 100), t % 100));
  const EST_M = [['교실 문의 높이', 2, 'm'], ['어른 침대의 긴 쪽', 2, 'm'], ['코끼리의 키', 3, 'm'], ['기린의 키', 5, 'm'], ['버스의 길이', 10, 'm'], ['연필의 길이', 15, 'cm'], ['색종이 한 변의 길이', 15, 'cm'], ['엄지손톱의 너비', 1, 'cm']];
  defineUnit('2-math-2-3', {
    title: '길이 재기',
    sc: [
      ['100cm를 1m라고 해. 1 미터라고 읽어. 1m는 1cm를 100번 이은 길이야.', { t: 'word', text: '1m = 100cm', sub: '1 미터' }],
      ['130cm는 1m보다 30cm 더 길어. 1m 30cm라고 쓰고 1 미터 30 센티미터라고 읽어.', { t: 'list', items: ['130cm', '= 100cm + 30cm', '= 1m 30cm'] }],
      ['길이를 더할 때는 m는 m끼리, cm는 cm끼리 더해. 뺄 때도 마찬가지야!', { t: 'list', items: ['1m 20cm + 2m 50cm', '= 3m 70cm', '3m 70cm - 1m 20cm', '= 2m 50cm'] }],
      ['몸에서 약 1m가 되는 부분이나 걸음을 이용하면 자 없이도 길이를 어림할 수 있어.', { t: 'word', text: '어림하기', sub: '교실 문의 높이는 약 2m' }],
    ],
    gens: [
      { tag: '2-math-2-3.tocm', label: 'm를 cm로', diff: 1, make: () => {
        const m = R(1, 5), c = Math.random() < 0.4 ? R(1, 9) : R(11, 99), t = m * 100 + c, r = R(0, 2), h = '1m가 몇 cm인지 먼저 떠올리고, 남은 cm를 더해 볼까?';
        if (r === 0) return unitQ(`${m}m ${c}cm는 몇 cm일까요?`, t, [m * 1000 + c, Number(`${m}${c}`), t + 100, t - 100, t + 10], 'cm', h);
        if (r === 1) return unitQ(`${m}m는 몇 cm일까요?`, m * 100, [m * 10, m * 1000, m, (m + 1) * 100], 'cm', '1m가 몇 cm인지 떠올려 봐!');
        return unitQ(`${m}m보다 ${c}cm 더 긴 길이는 몇 cm일까요?`, t, [m * 1000 + c, Number(`${m}${c}`), t + 100, m + c], 'cm', h);
      } },
      { tag: '2-math-2-3.tom', label: 'cm를 m와 cm로', diff: 1, make: () => {
        const m = R(1, 5);
        if (Math.random() < 0.25) return strQ(`${m * 100}cm는 몇 m일까요?`, `${m}m`, [`${m * 10}m`, `${m * 100}m`, `${m + 1}m`, `${m * 1000}m`], '몇 cm가 모여야 m 하나가 되는지 떠올려 봐!');
        let c; do { c = R(11, 99); } while (c % 10 === 0);
        const t = m * 100 + c;
        return strQ(`${t}cm는 몇 m 몇 cm일까요?`, mcm(m, c), [mcm(m * 10 + Math.floor(c / 10), c % 10), mcm(m, c % 10), mcm(m + 1, c), mcm(m, c > 20 ? c - 10 : c + 10)], '100cm를 1m로 바꾸고 남은 길이를 cm로 나타내 볼까?');
      } },
      { tag: '2-math-2-3.addsub', label: '길이의 합과 차', diff: 2, leveled: true, make: (diff = R(1, 3)) => {
        const add = diff === 1 || (diff === 3 && Math.random() < 0.5), h = 'm는 m끼리, cm는 cm끼리 계산해 볼까?';
        let a, b, c, d;
        if (add) { a = R(1, 4); c = R(1, 4); b = R(10, 70); d = R(5, 99 - b); } else { a = R(3, 6); c = R(1, a - 1); b = R(30, 95); d = R(5, b - 5); }
        const M = add ? a + c : a - c, C = add ? b + d : b - d, ans = mcm(M, C);
        const pool = [mcm(M + 1, C), mcm(M, add ? Math.abs(b - d) : b + d), C + 10 < 100 ? mcm(M, C + 10) : mcm(M, C - 10), mcm(add ? Math.max(1, Math.abs(a - c)) : a + c, C), mcm(M + 2, C)];
        const A = `${a}m ${b}cm`, B = `${c}m ${d}cm`;
        let q;
        if (diff < 3) q = `${A} ${add ? '+' : '-'} ${B}는 몇 m 몇 cm일까요?`;
        else q = add ? `빨간 끈 ${A}와 파란 끈 ${B}를 겹치지 않게 이었어요. 이은 끈은 모두 몇 m 몇 cm일까요?` : `${A}인 끈에서 ${B}를 잘라 냈어요. 남은 끈은 몇 m 몇 cm일까요?`;
        return strQ(q, ans, pool, h);
      } },
      { tag: '2-math-2-3.compare', label: '길이 비교', diff: 2, make: () => {
        const hh = R(1, 4), [x, y] = pickN(range(1, 9), 2), vals = [hh * 100 + x * 10 + y, hh * 100 + y * 10 + x, hh * 100 + x, hh * 100 + y * 10];
        const strs = vals.map(lenFmt), big = Math.random() < 0.5, ans = strs[vals.indexOf(big ? Math.max(...vals) : Math.min(...vals))];
        return Q(`길이가 ${big ? '가장 긴' : '가장 짧은'} 것은 무엇일까요?`, strs, ans, '모두 cm로 바꾸어 나타낸 다음 견주어 볼까?');
      } },
      { tag: '2-math-2-3.estimate', label: '길이 어림하기', diff: 2, make: () => {
        const [obj, x, u] = pick(EST_M), f = (n, uu) => `약 ${n}${uu}`, ans = f(x, u);
        const wrong = u === 'm' ? [f(x, 'cm'), f(x * 10, 'm'), f(x * 10, 'cm')] : [f(x, 'm'), f(x * 10, 'cm'), f(x * 10, 'm')];
        return Q(`${obj}${kj(obj, '은', '는')} 약 얼마일까요?`, [ans, ...wrong], ans, '1m와 1cm가 얼마나 긴지 손으로 나타내 보고 견주어 볼까?');
      } },
      { tag: '2-math-2-3.body', label: '몸으로 어림하기', diff: 2, make: () => {
        const r = R(0, 2);
        if (r === 0) { const n = pick([2, 4, 6, 8]), k = n / 2; return Q(`한 걸음의 길이가 약 50cm예요. ${n}걸음 걸은 거리는 약 몇 m일까요?`, [`약 ${k}m`, `약 ${n}m`, `약 ${n * 50}m`, `약 ${k * 10}m`], `약 ${k}m`, '두 걸음이 모이면 몇 cm가 되는지 먼저 생각해 볼까?'); }
        if (r === 1) { const n = R(2, 5); return Q(`양팔을 벌린 길이가 약 1m예요. 칠판의 긴 쪽이 양팔을 벌린 길이로 ${n}번이면 칠판의 긴 쪽은 약 몇 m일까요?`, [`약 ${n}m`, `약 ${n}cm`, `약 ${n * 10}m`, `약 ${n + 1}m`], `약 ${n}m`, '양팔을 한 번 벌릴 때마다 길이가 얼마씩 늘어나는지 생각해 볼까?'); }
        const n = R(2, 9);
        return unitQ(`${n}m는 1m를 몇 번 이은 길이일까요?`, n, [n * 10, n * 100, n + 1, n - 1], '번', '1m 막대를 하나씩 이어 붙인다고 생각해 볼까?');
      } },
    ],
    qs: [
      { q: '1m는 몇 cm일까요?', ch: ['100cm', '10cm', '1000cm', '50cm'], a: '100cm', h: '1cm를 몇 번 이어야 1m가 되는지 떠올려 봐!', tag: '2-math-2-3.tocm' },
      { q: '2m 7cm는 몇 cm일까요?', ch: ['207cm', '27cm', '270cm', '2007cm'], a: '207cm', h: 'm를 먼저 cm로 바꾸고 남은 cm를 더해 볼까?', tag: '2-math-2-3.tocm' },
      { q: '3m 40cm + 2m 25cm는 몇 m 몇 cm일까요?', ch: ['5m 65cm', '5m 15cm', '6m 65cm', '1m 15cm'], a: '5m 65cm', h: 'm는 m끼리, cm는 cm끼리 더해 볼까?', tag: '2-math-2-3.addsub' },
    ],
    hunt: [
      ['135cm를 m와 cm로 나타낸 팻말을 든 몬스터를 찾아라!', '1m 35cm', ['13m 5cm', '1m 3cm', '3m 15cm']],
      ['교실 문의 높이로 알맞은 팻말을 든 몬스터를 찾아라!', '약 2m', ['약 2cm', '약 20m', '약 20cm']],
      ['4m 50cm 빼기 1m 20cm의 답을 든 몬스터를 찾아라!', '3m 30cm', ['5m 70cm', '3m 70cm', '2m 30cm']],
    ],
    pairs: [['1m', '100cm'], ['2m', '200cm'], ['1m 50cm', '150cm'], ['3m 5cm', '305cm'], ['2m 40cm', '240cm'], ['4m 15cm', '415cm']],
    pairRel: '같은 길이끼리 짝꿍',
  });

  /* =====================================================================
     2학기 4단원 · 시각과 시간 (몇 시 몇 분 · 1시간 = 60분 · 하루 · 달력)
     ===================================================================== */
  const nextHour = (h) => (h % 12) + 1;
  const fmtHM = (H, M) => (H ? (M ? `${H}시간 ${M}분` : `${H}시간`) : `${M}분`);
  const DAY_FACTS = [
    ['하루는 몇 시간일까요?', '24시간', ['12시간', '60시간', '10시간'], '짧은바늘이 하루에 시계를 몇 바퀴 도는지 떠올려 봐!'],
    ['짧은바늘은 하루에 시계를 몇 바퀴 돌까요?', '2바퀴', ['1바퀴', '12바퀴', '24바퀴'], '오전에 한 번, 오후에 한 번 도는지 생각해 볼까?'],
    ['전날 밤 12시부터 낮 12시까지를 무엇이라고 할까요?', '오전', ['오후', '하루', '저녁'], '낮 12시보다 앞선 시간을 부르는 말을 떠올려 봐!'],
    ['낮 12시부터 밤 12시까지를 무엇이라고 할까요?', '오후', ['오전', '하루', '아침'], '낮 12시가 지난 뒤의 시간을 부르는 말을 떠올려 봐!'],
    ['오전은 몇 시간일까요?', '12시간', ['24시간', '6시간', '60시간'], '시계의 짧은바늘이 한 바퀴 도는 시간을 생각해 볼까?'],
  ];
  const DAY_SCENES = [['아침', 6, 10, '오전'], ['새벽', 3, 5, '오전'], ['저녁', 6, 8, '오후'], ['밤', 9, 11, '오후'], ['낮', 1, 4, '오후']];
  defineUnit('2-math-2-4', {
    title: '시각과 시간',
    sc: [
      ['긴바늘이 가리키는 숫자가 1이면 5분, 2면 10분, 3이면 15분이야. 숫자 한 칸마다 5분씩 늘어나!', { t: 'list', items: ['숫자 1 · 5분', '숫자 2 · 10분', '숫자 3 · 15분', '숫자 6 · 30분'] }],
      ['시계의 작은 눈금 한 칸은 1분이야. 긴바늘이 4에서 작은 눈금 2칸 더 가면 22분이지.', { t: 'word', text: '22분', sub: '20분 + 2분' }],
      ['긴바늘이 한 바퀴 도는 데 60분이 걸려. 60분은 1시간이야. 2시 50분은 3시 10분 전이라고도 말해.', { t: 'list', items: ['60분 = 1시간', '1시간 20분 = 80분', '2시 50분 = 3시 10분 전'] }],
      ['하루는 24시간이야. 전날 밤 12시부터 낮 12시까지는 오전, 낮 12시부터 밤 12시까지는 오후라고 해.', { t: 'pair', l: '오전 12시간', r: '오후 12시간' }],
      ['1주일은 7일이고, 1년은 12개월이야. 달마다 날수가 달라서 30일인 달도 있고 31일인 달도 있어.', { t: 'list', items: ['1주일 = 7일', '1년 = 12개월', '30일: 4월, 6월, 9월, 11월'] }],
    ],
    gens: [
      { tag: '2-math-2-4.clock', label: '몇 시 몇 분', diff: 1, leveled: true, make: (diff = R(1, 3)) => {
        const h = R(1, 12), nh = nextHour(h), k = R(1, 11), m = 5 * k;
        if (diff === 1) {
          if (Math.random() < 0.5) return unitQ(`긴바늘이 숫자 ${k}${nj(k, '을', '를')} 가리키면 몇 분일까요?`, m, [k, m + 5, m - 5, 10 * k], '분', '긴바늘이 숫자 한 칸을 움직이면 몇 분이 지나는지 떠올려 봐!');
          return numQ(`${m}분일 때 긴바늘은 어떤 숫자를 가리킬까요?`, k, [k + 1, k - 1, m <= 12 ? m : 12 - k, 12 - k], '숫자 한 칸이 몇 분인지 생각하며 거꾸로 세어 볼까?');
        }
        const hh = '짧은바늘로 몇 시를, 긴바늘로 몇 분을 읽어 볼까?';
        if (diff === 2) {
          const ans = `${h}시 ${m}분`, swap = 5 * h < 60 && k !== h ? `${k}시 ${5 * h}분` : `${h}시 ${m + 5 < 60 ? m + 5 : m - 5}분`;
          return strQ(`짧은바늘이 ${h}${nj(h, '과', '와')} ${nh} 사이, 긴바늘이 ${k}${nj(k, '을', '를')} 가리켜요. 몇 시 몇 분일까요?`, ans, [`${nh}시 ${m}분`, `${h}시 ${k}분`, swap, `${nh}시 ${k}분`], hh);
        }
        const kk = R(0, 11), j = R(1, 4), mm = 5 * kk + j, where = kk ? `숫자 ${kk}에서` : '12에서';
        const hint = '숫자 한 칸은 몇 분, 작은 눈금 한 칸은 몇 분인지 떠올려 봐!';
        if (Math.random() < 0.5) return unitQ(`긴바늘이 ${where} 작은 눈금 ${j}칸 더 간 곳을 가리켜요. 몇 분일까요?`, mm, [kk + j, 5 * kk, 5 * (kk + 1), mm + 5, mm + 1], '분', hint);
        return strQ(`짧은바늘이 ${h}${nj(h, '과', '와')} ${nh} 사이, 긴바늘이 ${where} 작은 눈금 ${j}칸 더 간 곳을 가리켜요. 몇 시 몇 분일까요?`, `${h}시 ${mm}분`, [`${nh}시 ${mm}분`, `${h}시 ${kk + j}분`, `${h}시 ${mm + 5}분`, `${h}시 ${5 * (kk + 1) + j}분`, `${h}시 ${mm + 10}분`], hint);
      } },
      { tag: '2-math-2-4.before', label: '몇 시 몇 분 전', diff: 2, make: () => {
        const h = R(1, 12), nh = nextHour(h), m = pick([40, 45, 50, 55]), b = 60 - m, hint = '긴바늘이 12까지 가려면 몇 분이 더 남았는지 세어 볼까?';
        if (Math.random() < 0.5) return unitQ(`${h}시 ${m}분은 ${nh}시 몇 분 전일까요?`, b, [m, b + 5, b + 10, b - 5], '분 전', hint);
        return strQ(`${nh}시 ${b}분 전은 몇 시 몇 분일까요?`, `${h}시 ${m}분`, [`${nh}시 ${m}분`, `${h}시 ${b}분`, `${nh}시 ${b}분`], hint);
      } },
      { tag: '2-math-2-4.hourmin', label: '1시간과 60분', diff: 2, make: () => {
        const r = R(0, 3), h = '1시간은 몇 분인지 먼저 떠올려 볼까?';
        if (r === 0) { const a = R(1, 2), b = R(1, 11) * 5; return unitQ(`${a}시간 ${b}분은 몇 분일까요?`, 60 * a + b, [100 * a + b, 60 * a, 60 * a + b + 10, 10 * a + b], '분', h); }
        if (r === 1) {
          let t; do { t = 5 * R(13, 34); } while (t % 60 === 0);
          const H = Math.floor(t / 60), M = t % 60, wrong100 = t >= 100 && t % 100 < 60 ? fmtHM(Math.floor(t / 100), t % 100) : fmtHM(H + 2, M);
          return strQ(`${t}분은 몇 시간 몇 분일까요?`, fmtHM(H, M), [wrong100, fmtHM(H + 1, M), fmtHM(H, M + 10 < 60 ? M + 10 : M - 10), fmtHM(H, M === 30 ? 35 : 60 - M)], h);
        }
        if (r === 2) { const a = R(1, 2); return unitQ(`${a}시간은 몇 분일까요?`, 60 * a, [100 * a, 60 * a + 60, 30 * a, 10 * a], '분', '긴바늘이 한 바퀴 돌 때마다 몇 분이 지나는지 생각해 볼까?'); }
        return Q('긴바늘이 시계를 한 바퀴 도는 데 걸리는 시간은 몇 분일까요?', ['60분', '12분', '100분', '30분'], '60분', '긴바늘이 작은 눈금 한 칸을 갈 때 1분이 지나. 작은 눈금이 모두 몇 칸인지 세어 볼까?');
      } },
      { tag: '2-math-2-4.elapsed', label: '걸린 시간', diff: 2, make: () => {
        const h1 = R(1, 9), m1 = R(0, 4) * 10, dm = R(1, (50 - m1) / 10) * 10, dh = R(0, 2), h2 = h1 + dh, m2 = m1 + dm;
        const act = pick(['숙제', '책 읽기', '피아노 연습', '블록 놀이', '종이접기']), start = m1 ? `${h1}시 ${m1}분` : `${h1}시`;
        const ans = fmtHM(dh, dm), pool = [fmtHM(dh + 1, dm), fmtHM(dh, dm + 10 < 60 ? dm + 10 : dm - 10), fmtHM(dh, m2), fmtHM(dh + 1, dm + 10 < 60 ? dm + 10 : dm - 10), fmtHM(dh + 2, dm)].filter((s) => s !== ans);
        return strQ(`${act}${kj(act, '을', '를')} ${start}에 시작해서 ${h2}시 ${m2}분에 끝냈어요. 걸린 시간은 얼마일까요?`, ans, pool, '시작한 시각부터 끝난 시각까지 몇 시간, 몇 분이 지났는지 차례로 세어 볼까?');
      } },
      { tag: '2-math-2-4.day', label: '하루의 시간', diff: 2, make: () => {
        const r = R(0, 2);
        if (r === 0) { const a = R(7, 11), b = R(1, 6), ans = 12 - a + b; return unitQ(`오전 ${a}시부터 오후 ${b}시까지는 몇 시간일까요?`, ans, [a + b, ans + 1, ans - 1, ans + 12], '시간', '낮 12시까지 몇 시간, 그다음 몇 시간인지 나누어 세어 볼까?'); }
        if (r === 1) {
          const [s, lo, hi, ap] = pick(DAY_SCENES), hr = R(lo, hi), other = ap === '오전' ? '오후' : '오전';
          return strQ(`${s} ${hr}시를 오전이나 오후를 붙여 나타내면 어떻게 될까요?`, `${ap} ${hr}시`, [`${other} ${hr}시`, `${ap} ${hr + 1}시`, `${other} ${hr + 1}시`], '낮 12시보다 앞선 시각인지 지난 시각인지 생각해 볼까?');
        }
        const [q, a, w, h] = pick(DAY_FACTS);
        return Q(q, [a, ...w], a, h);
      } },
      { tag: '2-math-2-4.calendar', label: '달력', diff: 2, make: () => {
        const r = R(0, 3);
        if (r === 0) {
          const d = R(1, 7), w = R(0, 6), k = R(1, 21);
          return strQ(`어느 달의 ${d}일은 ${WD[w]}이에요. 같은 달 ${d + k}일은 무슨 요일일까요?`, WD[(w + k) % 7], WD, '같은 요일은 며칠마다 돌아오는지 떠올려 볼까?');
        }
        if (r === 1) {
          const n = R(1, 4), s = R(0, 2), h = '한 주는 며칠인지 먼저 떠올려 볼까?';
          if (s === 0) return unitQ(`${n}주일은 며칠일까요?`, 7 * n, [5 * n, 10 * n, 7 * (n + 1), 7 * n + 1], '일', h);
          if (s === 1) return unitQ(`${7 * n}일은 몇 주일일까요?`, n, [n + 1, n + 2, 7 * n, n + 3], '주일', h);
          const k = R(1, 6);
          return unitQ(`1주일 ${k}일은 며칠일까요?`, 7 + k, [1 + k, 10 + k, 7 + k + 1, 7 * k], '일', h);
        }
        if (r === 2) {
          const thirty = Math.random() < 0.5, [yes, no] = thirty ? [[4, 6, 9, 11], [1, 3, 5, 7, 8, 10, 12]] : [[1, 3, 5, 7, 8, 10, 12], [2, 4, 6, 9, 11]], ans = `${pick(yes)}월`;
          return Q(`날수가 ${thirty ? 30 : 31}일인 달은 무엇일까요?`, [ans, ...pickN(no, 3).map((x) => `${x}월`)], ans, '주먹을 쥐고 손등의 튀어나온 곳과 들어간 곳으로 달을 세어 볼까?');
        }
        return pick([
          () => Q('1년은 몇 개월일까요?', ['12개월', '10개월', '7개월', '24개월'], '12개월', '1월부터 마지막 달까지 차례로 세어 볼까?'),
          () => Q('1주일은 며칠일까요?', ['7일', '5일', '10일', '12일'], '7일', '월요일부터 일요일까지 요일을 차례로 세어 볼까?'),
        ])();
      } },
    ],
    qs: [
      { q: '짧은바늘이 4와 5 사이, 긴바늘이 7을 가리켜요. 몇 시 몇 분일까요?', ch: ['4시 35분', '5시 35분', '4시 7분', '7시 20분'], a: '4시 35분', h: '짧은바늘로 몇 시를, 긴바늘로 몇 분을 읽어 볼까?', tag: '2-math-2-4.clock' },
      { q: '1시간 30분은 몇 분일까요?', ch: ['90분', '130분', '60분', '80분'], a: '90분', h: '1시간은 몇 분인지 먼저 떠올려 볼까?', tag: '2-math-2-4.hourmin' },
      { q: '오전 10시부터 오후 2시까지는 몇 시간일까요?', ch: ['4시간', '8시간', '12시간', '3시간'], a: '4시간', h: '낮 12시까지 몇 시간, 그다음 몇 시간인지 나누어 세어 볼까?', tag: '2-math-2-4.day' },
    ],
    hunt: [
      ['긴바늘이 9를 가리킬 때의 분을 든 몬스터를 찾아라!', '45분', ['9분', '40분', '50분', '35분']],
      ['1시간과 같은 시간을 든 몬스터를 찾아라!', '60분', ['100분', '10분', '30분', '24분']],
      ['하루의 시간을 든 몬스터를 찾아라!', '24시간', ['12시간', '60시간', '7시간']],
    ],
    pairs: [['1시간', '60분'], ['하루', '24시간'], ['1주일', '7일'], ['1년', '12개월'], ['2시간', '120분'], ['2주일', '14일']],
    pairRel: '같은 시간끼리 짝꿍',
  });

  /* =====================================================================
     2학기 5단원 · 표와 그래프 (표의 내용은 지문에 글로)
     ===================================================================== */
  const SURVEY = [
    ['과일', ['사과', '포도', '딸기', '귤', '바나나', '수박']],
    ['계절', ['봄', '여름', '가을', '겨울']],
    ['동물', ['강아지', '고양이', '토끼', '햄스터', '거북']],
    ['운동', ['축구', '줄넘기', '달리기', '피구', '수영']],
    ['색깔', ['빨간색', '파란색', '노란색', '초록색', '보라색']],
    ['간식', ['떡볶이', '김밥', '과자', '아이스크림', '빵']],
  ];
  function survey() {
    const [what, all] = pick(SURVEY), items = pickN(all, 4), counts = pickN(range(1, 9), 4), total = counts.reduce((x, y) => x + y, 0);
    return { what, items, counts, total };
  }
  const listText = (s, skip = -1) => s.items.map((n, i) => (i === skip ? null : `${n} ${s.counts[i]}명`)).filter(Boolean).join(', ');
  const tableP = (s, withTotal) => `우리 반 친구들이 좋아하는 ${s.what}${kj(s.what, '을', '를')} 조사하여 표로 나타냈어요. ${listText(s)}${withTotal ? `이고, 합계는 ${s.total}명이에요.` : '이에요.'}`;
  const graphP = (s) => `우리 반 친구들이 좋아하는 ${s.what}${kj(s.what, '을', '를')} 조사하여 동그라미로 그래프를 그렸어요. ${s.items.map((n, i) => `${n}${kj(n, '은', '는')} 동그라미 ${s.counts[i]}개`).join(', ')}예요.`;
  const likeQ = (n) => `${n}${kj(n, '을', '를')} 좋아하는 친구`;
  const TG_FACTS = [
    ['조사한 친구가 모두 몇 명인지 알아보기 편리한 것은 무엇일까요?', '표', ['그래프', '조사한 종이', '달력'], '합계가 적혀 있는 것을 떠올려 봐!'],
    ['가장 많은 것과 가장 적은 것을 한눈에 알아보기 편리한 것은 무엇일까요?', '그래프', ['표', '조사한 종이', '달력'], '동그라미의 높이를 견줄 수 있는 것을 떠올려 봐!'],
    ['그래프에 동그라미를 그리는 방법으로 알맞은 것은 무엇일까요?', '한 칸에 하나씩 빈칸 없이', ['한 칸에 두 개씩', '띄엄띄엄 떨어뜨려서', '아무 칸에나 마음대로'], '동그라미 수를 한눈에 견주려면 어떻게 그려야 할지 생각해 봐!'],
    ['자료를 표로 정리할 때 빠뜨리거나 두 번 세지 않으려면 어떻게 할까요?', '센 자료에 표시를 해요', ['눈으로 대충 세어요', '가장 많은 것만 세어요', '마지막에 한꺼번에 세어요'], '이미 센 것과 아직 안 센 것을 구별하는 방법을 생각해 봐!'],
    ['표에서 조사한 수를 모두 더한 값을 쓰는 칸은 무엇일까요?', '합계', ['제목', '이름', '날짜'], '모든 수를 더한 값을 부르는 말을 떠올려 봐!'],
  ];
  defineUnit('2-math-2-5', {
    title: '표와 그래프',
    sc: [
      ['친구들이 좋아하는 과일을 조사했어. 조사한 자료를 표로 나타내면 수를 한눈에 알 수 있어.', { t: 'list', items: ['사과 5명', '포도 3명', '딸기 6명', '합계 14명'] }],
      ['표의 합계를 보면 조사한 친구가 모두 몇 명인지 바로 알 수 있지.', { t: 'word', text: '합계 14명', sub: '5 + 3 + 6 = 14' }],
      ['그래프는 동그라미를 한 칸에 하나씩 빈칸 없이 그려서 나타내. 가장 많은 것과 가장 적은 것이 한눈에 보여!', { t: 'list', items: ['딸기 ○○○○○○', '사과 ○○○○○', '포도 ○○○'] }],
      ['표는 수를 정확하게 알기 좋고, 그래프는 많고 적음을 견주기 좋아.', { t: 'pair', l: '표: 수와 합계', r: '그래프: 한눈에 비교' }],
    ],
    gens: [
      { tag: '2-math-2-5.total', label: '표의 합계', diff: 1, make: () => {
        const s = survey(), t = s.total;
        return unitQ('조사한 친구는 모두 몇 명일까요?', t, [t + 1, t - 1, t + 2, t - 2, Math.max(...s.counts)], '명', '표에 있는 친구 수를 모두 더해 볼까?', { p: tableP(s, false) });
      } },
      { tag: '2-math-2-5.most', label: '가장 많은 것과 적은 것', diff: 1, make: () => {
        const s = survey(), most = Math.random() < 0.5, ans = s.items[s.counts.indexOf(most ? Math.max(...s.counts) : Math.min(...s.counts))];
        const p = Math.random() < 0.5 ? tableP(s, true) : graphP(s);
        return Q(`${most ? '가장 많은' : '가장 적은'} 친구들이 좋아하는 ${s.what}${kj(s.what, '은', '는')} 무엇일까요?`, s.items, ans, '친구 수를 차례로 견주어 볼까?', { p });
      } },
      { tag: '2-math-2-5.diff', label: '몇 명 더 많을까', diff: 2, make: () => {
        const s = survey(), [i, j] = pickN([0, 1, 2, 3], 2), [b, sm] = s.counts[i] > s.counts[j] ? [i, j] : [j, i], d = s.counts[b] - s.counts[sm];
        return unitQ(`${likeQ(s.items[b])}는 ${likeQ(s.items[sm])}보다 몇 명 더 많을까요?`, d, [s.counts[b] + s.counts[sm], d + 1, d - 1, s.counts[b]], '명', '두 수 중 큰 수에서 작은 수를 빼 볼까?', { p: tableP(s, true) });
      } },
      { tag: '2-math-2-5.missing', label: '표의 빈칸', diff: 2, make: () => {
        const s = survey(), k = R(0, 3), x = s.items[k], c = s.counts[k];
        const p = `우리 반 친구들이 좋아하는 ${s.what}${kj(s.what, '을', '를')} 조사하여 표로 나타냈어요. ${listText(s, k)}이고, 합계는 ${s.total}명이에요. ${likeQ(x)} 수는 지워져서 보이지 않아요.`;
        return unitQ(`${likeQ(x)}는 몇 명일까요?`, c, [c + 1, c - 1, s.total - c, c + 2], '명', '합계에서 나머지 친구 수를 모두 빼 볼까?', { p });
      } },
      { tag: '2-math-2-5.graph', label: '그래프 읽기', diff: 2, make: () => {
        const s = survey(), mx = Math.max(...s.counts), r = R(0, 1);
        if (r === 0) return unitQ('동그라미를 한 칸에 하나씩 그려 그래프로 나타내려고 해요. 친구 수를 나타내는 칸은 적어도 몇 칸이 있어야 할까요?', mx, [mx + 1, mx - 1, s.total, Math.min(...s.counts)], '칸', '가장 많은 친구 수가 몇 명인지 찾아볼까?', { p: tableP(s, true) });
        const sorted = [...s.counts].sort((x, y) => x - y), k = sorted[R(0, 2)], cnt = s.counts.filter((c) => c > k).length;
        return unitQ(`그래프에서 동그라미가 ${k}개보다 많은 ${s.what}${kj(s.what, '은', '는')} 모두 몇 가지일까요?`, cnt, [cnt + 1, cnt - 1, 4 - cnt, 4], '가지', '동그라미 수를 하나씩 기준과 견주어 볼까?', { p: graphP(s) });
      } },
      { tag: '2-math-2-5.concept', label: '표와 그래프의 좋은 점', diff: 1, make: () => {
        const [q, a, w, h] = pick(TG_FACTS);
        return Q(q, [a, ...w], a, h);
      } },
    ],
    qs: [
      { p: '우리 반 친구들이 좋아하는 계절을 조사했어요. 봄 6명, 여름 8명, 가을 4명, 겨울 5명이에요.', q: '조사한 친구는 모두 몇 명일까요?', ch: ['23명', '22명', '24명', '8명'], a: '23명', h: '계절별 친구 수를 모두 더해 볼까?', tag: '2-math-2-5.total' },
      { p: '우리 반 친구들이 좋아하는 계절을 조사했어요. 봄 6명, 여름 8명, 가을 4명, 겨울 5명이에요.', q: '가장 적은 친구들이 좋아하는 계절은 무엇일까요?', ch: ['가을', '봄', '여름', '겨울'], a: '가을', h: '친구 수를 차례로 견주어 볼까?', tag: '2-math-2-5.most' },
      { q: '가장 많은 것과 가장 적은 것을 한눈에 알아보기 편리한 것은 무엇일까요?', ch: ['그래프', '표', '조사한 종이', '달력'], a: '그래프', h: '동그라미의 높이를 견줄 수 있는 것을 떠올려 봐!', tag: '2-math-2-5.concept' },
    ],
    hunt: [
      ['많고 적음을 한눈에 견주기 좋은 것을 든 몬스터를 찾아라!', '그래프', ['표', '달력', '시계']],
      ['사과 4명, 귤 3명, 포도 5명의 합계를 든 몬스터를 찾아라!', '12명', ['11명', '13명', '5명']],
      ['딸기 7명, 수박 2명일 때 딸기가 몇 명 더 많은지 든 몬스터를 찾아라!', '5명', ['9명', '2명', '7명']],
    ],
    pairs: [['표', '수를 정확히 알기 좋아요'], ['그래프', '많고 적음이 한눈에'], ['합계', '모두 더한 수'], ['조사', '자료를 모으기'], ['가로', '옆으로 놓인 방향'], ['세로', '위아래로 놓인 방향']],
    pairRel: '낱말과 뜻이 짝꿍',
  });

  /* =====================================================================
     2학기 6단원 · 규칙 찾기 (무늬 · 쌓은 모양 · 덧셈표 · 곱셈표 · 생활 속 규칙)
     ===================================================================== */
  const PE = ['🔴', '🔵', '🟡', '🟢', '⭐', '❤️', '🔺', '🟦', '🌙', '🍀'];
  const PT = [[[0, 1, 2], [0, 0, 1], [0, 1, 1]], [[0, 0, 1, 1], [0, 1, 1, 2], [0, 1, 2, 2], [0, 1, 0, 2]]];
  const ADD_DIR = [
    ['오른쪽으로 한 칸씩 갈 때마다', '1씩 커져요'], ['아래쪽으로 한 칸씩 내려갈 때마다', '1씩 커져요'],
    ['오른쪽 아래로 한 칸씩 내려갈 때마다', '2씩 커져요'], ['왼쪽 아래로 한 칸씩 내려갈 때마다', '모두 같아요'],
  ];
  const MUL_FACTS = [
    ['곱셈표에서 2단, 4단, 6단, 8단의 수는 모두 어떤 수일까요?', '짝수', ['홀수', '10보다 큰 수', '한 자리 수'], '곱을 몇 개 써 보고 둘씩 짝을 지을 수 있는지 살펴볼까?'],
    ['곱셈표에서 5단 수의 일의 자리 숫자에는 어떤 규칙이 있을까요?', '5와 0이 되풀이돼요', ['1씩 커져요', '모두 5예요', '모두 0이에요'], '5단 곱을 차례로 써 보고 일의 자리 숫자만 살펴볼까?'],
    ['곱셈표에 왼쪽 위에서 오른쪽 아래로 점선을 긋고 접으면 만나는 두 수는 어떨까요?', '서로 같아요', ['서로 달라요', '1씩 차이 나요', '합이 10이에요'], '곱하는 두 수의 순서를 바꾸면 곱이 어떻게 되는지 떠올려 봐!'],
    ['곱셈표에서 3단, 5단, 7단, 9단의 수에는 어떤 규칙이 있을까요?', '홀수와 짝수가 번갈아 나와요', ['모두 짝수예요', '모두 홀수예요', '모두 같아요'], '곱을 차례로 써 보고 홀수인지 짝수인지 하나씩 따져 볼까?'],
  ];
  const hmText = (t) => (t % 60 ? `${Math.floor(t / 60)}시 ${t % 60}분` : `${t / 60}시`);
  defineUnit('2-math-2-6', {
    title: '규칙 찾기',
    sc: [
      ['빨강, 파랑, 노랑이 차례로 되풀이되는 무늬야. 되풀이되는 부분을 찾으면 다음에 올 것을 알 수 있어.', { t: 'word', text: '🔴🔵🟡🔴🔵🟡❓', sub: '되풀이되는 부분 찾기' }],
      ['쌓기나무를 1개, 3개, 5개로 쌓았다면 2개씩 늘어나는 규칙이야. 다음에는 7개를 쌓겠지?', { t: 'list', items: ['첫째 1개', '둘째 3개', '셋째 5개', '넷째 7개'] }],
      ['덧셈표에서 오른쪽으로 가면 1씩, 아래로 내려가면 1씩 커져. 오른쪽 아래로 내려가면 2씩 커지지!', { t: 'list', items: ['2 3 4 5', '3 4 5 6', '4 5 6 7'] }],
      ['곱셈표에서 3단은 3씩 커져. 그리고 3 × 5와 5 × 3처럼 순서를 바꿔도 곱이 같은 칸이 있어.', { t: 'pair', l: '3 × 5 = 15', r: '5 × 3 = 15' }],
      ['달력에도 규칙이 있어. 아래로 한 칸 내려가면 날짜가 7씩 커져. 1주일이 7일이기 때문이야.', { t: 'list', items: ['1 2 3 4 5 6 7', '8 9 10 11 12 13 14', '15 16 17 18 19 20 21'] }],
    ],
    gens: [
      { tag: '2-math-2-6.pattern', label: '무늬의 규칙', diff: 1, leveled: true, make: (diff = R(1, 3)) => {
        const t = pick(diff === 1 ? PT[0] : pick(PT)), els = pickN(PE, 3), L = t.length, used = uniq(t.map((k) => els[k]));
        const h = '되풀이되는 부분을 손으로 묶어 보고, 몇 개씩 되풀이되는지 살펴볼까?';
        if (diff < 3) {
          const shown = 2 * L + R(0, L - 1), seq = Array.from({ length: shown }, (_, i) => els[t[i % L]]), ans = els[t[shown % L]];
          return Q('규칙에 따라 늘어놓았어요. 물음표 자리에 올 것은 무엇일까요?', [ans, ...used.filter((x) => x !== ans), ...pickN(PE.filter((x) => !used.includes(x)), 3)], ans, h, { v: { t: 'big', text: `${seq.join('')}❓` } });
        }
        const shown = 2 * L, seq = Array.from({ length: shown }, (_, i) => els[t[i % L]]), n = R(shown + 3, shown + 8), ans = els[t[(n - 1) % L]];
        return Q(`규칙에 따라 계속 늘어놓을 때 ${n}번째에 올 것은 무엇일까요?`, [ans, ...used.filter((x) => x !== ans), ...pickN(PE.filter((x) => !used.includes(x)), 3)], ans, h, { v: { t: 'big', text: `${seq.join('')}…` } });
      } },
      { tag: '2-math-2-6.stack', label: '쌓은 모양의 규칙', diff: 2, make: () => {
        const a = R(1, 4), d = R(1, 4), r = R(0, 2), head = `쌓기나무를 규칙에 따라 쌓았어요. 첫째는 ${a}개, 둘째는 ${a + d}개, 셋째는 ${a + 2 * d}개예요.`;
        const h = '앞의 모양과 견주어 쌓기나무가 몇 개씩 늘어나는지 살펴볼까?';
        if (r === 0) return numQ(`${head} 넷째에 쌓을 쌓기나무는 몇 개일까요?`, a + 3 * d, [a + 3 * d + 1, a + 3 * d - 1, a + 2 * d, a + 4 * d], h);
        if (r === 1) return numQ(`${head} 다섯째에 쌓을 쌓기나무는 몇 개일까요?`, a + 4 * d, [a + 3 * d, a + 5 * d, a + 4 * d + 1, a + 4 * d - 1], h);
        return unitQ(`${head} 쌓기나무는 몇 개씩 늘어날까요?`, d, [d + 1, d + 2, d + 3, a + d], '개씩', '이웃한 두 모양의 쌓기나무 수의 차를 구해 볼까?');
      } },
      { tag: '2-math-2-6.addtable', label: '덧셈표의 규칙', diff: 2, make: () => {
        const r = R(0, 2);
        if (r === 0) { const x = R(1, 9), y = R(1, 9); return numQ(`덧셈표에서 세로줄의 ${x}${nj(x, '과', '와')} 가로줄의 ${y}${nj(y, '이', '가')} 만나는 칸에 들어갈 수는 무엇일까요?`, x + y, [x * y, x + y + 1, x + y - 1, x + y + 10], '두 수를 더해 볼까?'); }
        if (r === 1) {
          const [where, ans] = pick(ADD_DIR);
          return Q(`덧셈표에서 ${where} 수는 어떻게 될까요?`, [ans, ...pickN(['1씩 커져요', '2씩 커져요', '10씩 커져요', '모두 같아요', '1씩 작아져요'].filter((x) => x !== ans), 3)], ans, '가로줄의 수와 세로줄의 수가 각각 어떻게 바뀌는지 생각해 볼까?', { p: '가로줄과 세로줄에 1부터 9까지의 수를 차례로 쓴 덧셈표가 있어요.' });
        }
        const s = R(2, 10);
        return numQ(`덧셈표에서 오른쪽 아래로 ${s}, ${s + 2}, ${s + 4}, 빈칸이 놓여 있어요. 빈칸에 알맞은 수는 무엇일까요?`, s + 6, [s + 5, s + 8, s + 7, s + 4], '이웃한 두 수의 차를 구해 볼까?');
      } },
      { tag: '2-math-2-6.multable', label: '곱셈표의 규칙', diff: 2, make: () => {
        const r = R(0, 3);
        if (r === 0) { const a = R(2, 9), b = R(2, 9), p = a * b; return numQ(`곱셈표에서 세로줄의 ${a}${nj(a, '과', '와')} 가로줄의 ${b}${nj(b, '이', '가')} 만나는 칸에 들어갈 수는 무엇일까요?`, p, [a + b, p + a, p - a, p + b], '두 수를 곱셈구구로 곱해 볼까?'); }
        if (r === 1) { const a = R(2, 9); return strQ(`곱셈표에서 ${a}단의 수는 얼마씩 커질까요?`, `${a}씩 커져요`, range(1, 9).map((x) => `${x}씩 커져요`), '그 단의 수를 차례로 써 보고 이웃한 두 수의 차를 구해 볼까?'); }
        if (r === 2) { const [a, b] = pickN(range(2, 9), 2), ans = `${b} × ${a}`; return Q(`곱셈표에서 ${a} × ${b}${nj(b, '과', '와')} 곱이 같은 칸은 어디일까요?`, [ans, ...pickN(otherProducts(a, b), 3)], ans, '곱하는 두 수의 순서를 바꿔 볼까?'); }
        const [q, a, w, h] = pick(MUL_FACTS);
        return Q(q, [a, ...w], a, h);
      } },
      { tag: '2-math-2-6.life', label: '생활 속 규칙', diff: 2, make: () => {
        const r = R(0, 4);
        if (r === 0) { const d = R(1, 21); return unitQ(`달력에서 ${d}일 바로 아래 칸의 날짜는 며칠일까요?`, d + 7, [d + 1, d + 10, d + 6, d + 8], '일', '달력의 한 줄은 며칠로 되어 있는지 떠올려 봐!'); }
        if (r === 1) { const d = R(8, 28); return unitQ(`달력에서 ${d}일 바로 위 칸의 날짜는 며칠일까요?`, d - 7, [d - 1, d - 10, d - 6, d - 8], '일', '달력의 한 줄은 며칠로 되어 있는지 떠올려 봐!'); }
        if (r === 2) { const a = R(1, 7), w = pick(WD); return unitQ(`어느 달의 ${w}${kj(w, '은', '는')} ${a}일, ${a + 7}일, ${a + 14}일이에요. 그다음 ${w}${kj(w, '은', '는')} 며칠일까요?`, a + 21, [a + 15, a + 20, a + 22, a + 24], '일', '같은 요일은 며칠마다 돌아오는지 생각해 볼까?'); }
        if (r === 3) {
          const k = pick([10, 15, 20]), t0 = R(7, 9) * 60 + pick([0, 10, 20, 30]), ts = [0, 1, 2, 3].map((i) => t0 + i * k), ans = hmText(ts[3]);
          return strQ(`버스가 ${hmText(ts[0])}, ${hmText(ts[1])}, ${hmText(ts[2])}에 출발했어요. 규칙에 따라 다음 버스는 언제 출발할까요?`, ans, [hmText(ts[3] + 5), hmText(ts[3] - 5), hmText(ts[3] + k), hmText(ts[2] + 60)], '출발 시각이 몇 분씩 늦어지는지 살펴볼까?');
        }
        const n = R(5, 9), third = Math.random() < 0.5, ans = third ? 2 * n + 1 : n + 1;
        return unitQ(`공연장 의자에 한 줄에 ${n}개씩 1번부터 차례로 번호를 붙였어요. ${third ? '셋째' : '둘째'} 줄의 첫 번째 의자는 몇 번일까요?`, ans, [ans - 1, ans + 1, third ? n + 1 : 2 * n + 1, ans + n], '번', '한 줄에 의자가 몇 개인지 생각하며 번호를 이어서 세어 볼까?');
      } },
      { tag: '2-math-2-6.numpattern', label: '수의 규칙', diff: 1, leveled: true, make: (diff = R(1, 3)) => {
        const h = '이웃한 두 수의 차를 구해서 얼마씩 커지거나 작아지는지 살펴볼까?';
        if (diff === 1) { const d = R(2, 5), s = R(1, 20), seq = [0, 1, 2, 3].map((i) => s + i * d), ans = s + 4 * d; return numQ(`${seq.join(', ')} 다음에 올 수는 무엇일까요?`, ans, [ans + d, ans + 1, ans - 1, ans + 2], h); }
        if (diff === 2) { const d = pick([3, 4, 5, 6, 10]), s = R(4 * d + 5, 4 * d + 40), seq = [0, 1, 2, 3].map((i) => s - i * d), ans = s - 4 * d; return numQ(`${seq.join(', ')} 다음에 올 수는 무엇일까요?`, ans, [ans - d, ans + 1, ans - 1, ans + d + 1], h); }
        const d = R(2, 9), s = R(1, 30), seq = [0, 1, 2, 3, 4].map((i) => s + i * d), k = R(1, 3), ans = seq[k];
        return numQ(`${seq.map((x, i) => (i === k ? '빈칸' : x)).join(', ')}에서 빈칸에 알맞은 수는 무엇일까요?`, ans, [ans + 1, ans - 1, ans + d + 1, ans - d - 1], h);
      } },
    ],
    qs: [
      { q: '달력에서 9일 바로 아래 칸의 날짜는 며칠일까요?', ch: ['16일', '10일', '18일', '19일'], a: '16일', h: '달력의 한 줄은 며칠로 되어 있는지 떠올려 봐!', tag: '2-math-2-6.life' },
      { q: '덧셈표에서 세로줄의 4와 가로줄의 7이 만나는 칸에 들어갈 수는 무엇일까요?', ch: [11, 28, 12, 10], a: 11, h: '두 수를 더해 볼까?', tag: '2-math-2-6.addtable' },
      { q: '3, 7, 11, 15 다음에 올 수는 무엇일까요?', ch: [19, 18, 20, 17], a: 19, h: '이웃한 두 수의 차를 구해 볼까?', tag: '2-math-2-6.numpattern' },
    ],
    hunt: [
      ['🔴🔵🔵🔴🔵🔵 다음에 올 모양을 든 몬스터를 찾아라!', '🔴', ['🔵', '🟡', '🟢']],
      ['곱셈표에서 4단의 수가 커지는 크기를 든 몬스터를 찾아라!', '4씩', ['2씩', '1씩', '8씩']],
      ['5, 10, 15, 20 다음 수를 든 몬스터를 찾아라!', '25', ['21', '30', '24', '35']],
    ],
    pairs: [['2단', '2씩 커져요'], ['3단', '3씩 커져요'], ['5단', '5씩 커져요'], ['9단', '9씩 커져요'], ['달력 아래 칸', '7씩 커져요'], ['덧셈표 오른쪽 칸', '1씩 커져요']],
    pairRel: '규칙과 커지는 크기가 짝꿍',
  });
})();

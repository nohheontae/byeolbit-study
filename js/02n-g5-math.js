/* 별빛 학습지 — 5학년 수학 진도 단원 (1학기 6단원 · 2학기 6단원) */
'use strict';

/* =====================================================================
   2-N. 5학년 수학 진도 단원
   - 2022 개정 검정 교과서 공통 단원 흐름 (출판사마다 순서·이름이 조금 다를 수 있음)
   - 개념 영상 · 문제 생성기 · 미션 · 짝 데이터의 문장·지문·힌트는 모두 자체 집필 (교과서 문장 복제 없음)
   - 단원 수가 많아 한 파일에 둠. 보조 함수는 다른 파일과 이름이 겹치지 않도록 즉시 실행 함수 안에 둡니다.
   - 분수 표기: '3/5' (음성은 '5분의 3'), 대분수 '1과 2/3'. 계산 결과는 기약분수, 가분수는 대분수로 나타냄
   - 소수는 정수(10배·100배·1000배)로 계산한 뒤 글자로 바꿔 부동소수점 오차가 없게 함
   - 5학년 범위: 분수의 나눗셈 · 소수의 나눗셈 · 겉넓이 · 부피는 다루지 않음
   ===================================================================== */
(() => {
  /* ---------- 공용 도우미 ---------- */
  const pickN = (arr, n) => shuffle(arr).slice(0, n);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const isInt = (x) => Number.isInteger(x);
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const okHint = (a, h) => (containsAnswer(h, a) ? GENERIC_HINT : h);
  // 힌트에 정답이 우연히 겹치는 등 무효 문제가 나오면 다시 뽑기
  const safe = (make) => (d) => { let q; for (let i = 0; i < 40; i++) { q = make(d); if (isValidQ(q)) return q; } return q; };
  const G = (tag, label, make, opt = {}) => ({ tag, label, diff: opt.diff || 2, leveled: !!opt.leveled, make: safe(make) });
  const numQ = (q, ans, cands, h, unit = '', extra) => { const a = `${ans}${unit}`; return Q(q, choicesFrom(ans, cands.filter((c) => isInt(c) && c > 0 && c !== ans), unit), a, okHint(a, h), extra); };
  const mc = (q, a, wrongs, h, extra) => Q(q, [String(a), ...pickN(uniq(wrongs).filter((w) => w !== String(a)), 3)], String(a), okHint(String(a), h), extra);
  const divisors = (n) => range(1, n).filter((x) => n % x === 0);
  // 소리 내어 읽은 끝소리에 맞춘 조사: 분수는 분자, 숫자는 끝자리
  const fj = (s, withB, withoutB) => { const t = String(s), m = t.match(/(\d+)\/\d+$/) || t.match(/(\d+)$/); return m ? nj(m[1], withB, withoutB) : kj(t, withB, withoutB); };

  /* ---------- 분수 도우미: 가분수 N/D 로 계산하고 표기할 때만 대분수로 ---------- */
  const red = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
  const mix = (w, n, d) => (w ? (n ? `${w}${nj(w, '과', '와')} ${n}/${d}` : `${w}`) : `${n}/${d}`);
  const fs = (N, D) => { const [n, d] = red(N, D); return d === 1 ? String(n) : mix(Math.floor(n / d), n % d, d); };
  // 분수 답 보기: 정답과 값이 같은 오답은 빼고, 모자라면 1/D 씩 비켜 채움
  function fracQ(q, N, D, cands, h, unit = '', extra) {
    const ans = fs(N, D) + unit, seen = new Set([ans]), out = [ans];
    const add = ([n, d]) => {
      if (out.length >= 4 || !isInt(n) || !isInt(d) || d <= 0 || n <= 0 || n * D === N * d) return;
      const s = fs(n, d) + unit; if (!seen.has(s)) { seen.add(s); out.push(s); }
    };
    shuffle(cands).forEach(add);
    for (let k = 1; out.length < 4 && k < 30; k++) { add([N + k, D]); add([N - k, D]); }
    return Q(q, out, ans, okHint(ans, h), extra);
  }
  // 기약 진분수의 분자 하나 고르기 (분모 b)
  const properNum = (b) => pick(range(1, b - 1).filter((a) => gcd(a, b) === 1));

  /* ---------- 소수 도우미: 정수 v 를 10^p 로 나눈 값의 글자 ---------- */
  const ds = (v, p) => {
    if (!p) return String(v);
    const s = String(Math.abs(v)).padStart(p + 1, '0'), ip = s.slice(0, s.length - p), fp = s.slice(s.length - p).replace(/0+$/, '');
    return `${v < 0 ? '-' : ''}${ip}${fp ? `.${fp}` : ''}`;
  };
  // 소수 답 보기: cands 는 [정수, 자릿수] 목록
  function decQ(q, v, p, cands, h, unit = '', extra) {
    const ans = ds(v, p) + unit, seen = new Set([ans]), out = [ans];
    const add = ([x, k]) => { if (out.length >= 4 || !isInt(x) || x <= 0) return; const s = ds(x, k) + unit; if (!seen.has(s)) { seen.add(s); out.push(s); } };
    shuffle(cands).forEach(add);
    for (let k = 1; out.length < 4 && k < 30; k++) { add([v + k, p]); add([v - k, p]); }
    return Q(q, out, ans, okHint(ans, h), extra);
  }

  /* =====================================================================
     1학기 1단원 · 자연수의 혼합 계산
     ===================================================================== */
  const ORDER_H = '괄호 안을 가장 먼저, 그다음 ×와 ÷, 마지막으로 +와 -를 계산해. 같은 단계끼리는 앞에서부터 차례로!';
  const OP_FIRST = [
    // [식, 가장 먼저 계산할 연산] — 모든 단계가 자연수로 나누어떨어지게 만듦
    () => { const b = R(2, 6), c = R(2, 6), q = R(2, 6), d = R(2, 5), e = R(1, q * d - 1); return [`${(b + c) * q} ÷ (${b} + ${c}) × ${d} - ${e}`, '덧셈']; },
    () => { const c = R(2, 9), q = R(2, 9), d = R(2, 5), e = R(2, 20); return [`${q * d + R(5, 30)} - ${c * q} ÷ ${c} × ${d} + ${e}`, '나눗셈']; },
    () => { const b = R(2, 9), a = b + R(2, 9), c = R(2, 6), e = R(2, 9), d = e * R(2, 6); return [`(${a} - ${b}) × ${c} + ${d} ÷ ${e}`, '뺄셈']; },
    () => { const d = R(2, 6), k = R(2, 6), c = R(2, 9), a = R(10, 40), e = R(1, 9); return [`${a} + ${d * k} × ${c} ÷ ${d} - ${e}`, '곱셈']; },
    () => { const a = R(3, 9), b = R(3, 9), d = R(2, 6), c = d * R(1, 4), e = R(2, 20); return [`${a} × ${b} - ${c} ÷ ${d} + ${e}`, '곱셈']; },
    () => { const c = R(2, 6), b = c * R(2, 8), d = R(2, 5), e = R(2, 4), a = d * e + R(5, 30); return [`${a} + ${b} ÷ ${c} - ${d} × ${e}`, '나눗셈']; },
    () => { const c = R(2, 9), b = c + R(2, 6), d = R(2, 4), a = d * R(2, 6), e = R(1, 20); return [`${a} × (${b} - ${c}) ÷ ${d} + ${e}`, '뺄셈']; },
  ];
  const MIX_WORD = [
    () => { const p = pick([300, 400, 500, 600, 700, 800]), n = R(2, 5), m = p * n < 5000 ? pick([5000, 10000]) : 10000, ans = m - p * n; return numQ(`한 개에 ${p}원인 지우개를 ${n}개 사고 ${m}원을 냈어요. 거스름돈은 얼마일까요?`, ans, [m - p - n, ans + 100, ans - 100, ans + 1000, (m - p) * n], '산 물건의 값을 먼저 하나의 곱셈으로 구하고, 낸 돈에서 빼 볼까?', '원'); },
    () => { const b = R(3, 8), q = R(4, 12), c = R(2, 9), a = b * q, ans = q + c; return numQ(`구슬 ${a}개를 ${b}명이 똑같이 나누어 가진 뒤, 그중 한 명이 ${c}개를 더 받았어요. 이 친구가 가진 구슬은 몇 개일까요?`, ans, [(a + c) % b === 0 ? (a + c) / b : ans + 2, a - c, ans + 1, ans - 1], '한 명이 처음에 받은 구슬 수를 나눗셈으로 먼저 구해 보자!', '개'); },
    () => { const a = R(6, 15), b = R(3, 9), c = R(2, 9), ans = a * b + c; return numQ(`귤이 한 상자에 ${a}개씩 ${b}상자 있고, 낱개로 ${c}개가 더 있어요. 귤은 모두 몇 개일까요?`, ans, [a * (b + c), a + b + c, ans + a, ans - c], '상자에 든 귤의 수를 곱셈으로 먼저 구하고 낱개를 더해 보자!', '개'); },
    () => { const b = R(3, 6), g = R(3, 8), c = R(2, 9), a = b * g, ans = g * c; return numQ(`학생 ${a}명이 ${b}명씩 모둠을 만들었어요. 모둠마다 색종이를 ${c}장씩 나누어 주려면 색종이는 모두 몇 장 필요할까요?`, ans, [a * c, a + c, ans + c, b * c], '모둠이 몇 개인지 나눗셈으로 먼저 구한 다음, 모둠 수만큼 곱해 볼까?', '장'); },
    () => { const b = R(3, 9), c = R(3, 8), a = b * c + R(2, 30), ans = a - b * c; return numQ(`연필 ${a}자루 중에서 ${b}자루씩 ${c}명에게 나누어 주었어요. 남은 연필은 몇 자루일까요?`, ans, [(a - b) * c, a - b - c, ans + b, ans + 10], '나누어 준 연필의 수를 곱셈으로 먼저 구해 보자. 그다음 처음 연필 수에서 빼면 돼!', '자루'); },
  ];
  defineUnit('5-math-1-1', {
    title: '자연수의 혼합 계산',
    sc: [
      ['오늘은 덧셈, 뺄셈, 곱셈, 나눗셈이 한 식에 섞여 있을 때 어떤 순서로 계산하는지 배워 볼 거야.', { t: 'title', text: '자연수의 혼합 계산' }],
      ['덧셈과 뺄셈만 섞여 있으면 앞에서부터 차례로 계산해. 30 빼기 8 더하기 5는 30 빼기 8을 먼저 해서 22, 거기에 5를 더해서 27이야.', { t: 'word', text: '30 - 8 + 5 = 27', sub: '앞에서부터 차례로' }],
      ['곱셈이나 나눗셈이 덧셈, 뺄셈과 섞여 있으면 곱셈과 나눗셈을 먼저 해. 20 빼기 3 곱하기 4는 3 곱하기 4인 12를 먼저 구해서 20 빼기 12, 답은 8이야.', { t: 'word', text: '20 - 3 × 4 = 8', sub: '곱셈 · 나눗셈 먼저!' }],
      ['괄호가 있으면 괄호 안을 가장 먼저 계산해. 괄호는 나부터 계산해 달라는 표시야. 20 빼기 3을 먼저 해서 17, 17 곱하기 4는 68!', { t: 'word', text: '(20 - 3) × 4 = 68', sub: '괄호 안을 가장 먼저' }],
      ['정리해 볼까? 괄호 안, 그다음 곱셈과 나눗셈, 마지막으로 덧셈과 뺄셈. 같은 단계끼리는 앞에서부터 계산하면 돼!', { t: 'list', items: ['① 괄호 안', '② 곱셈 · 나눗셈', '③ 덧셈 · 뺄셈', '같은 단계는 앞에서부터'] }],
    ],
    gens: [
      G('5-math-1-1.addsub', '덧셈과 뺄셈의 혼합 계산', () => {
        const r = Math.random();
        if (r < 0.4) { const a = R(30, 90), b = R(5, a - 15), c = R(3, 40), ans = a - b + c; return numQ(`${a} - ${b} + ${c} = ?`, ans, [a - b - c, ans + 10, ans - 10, a + b - c], '덧셈과 뺄셈만 있는 식은 앞에서부터 차례로 계산해. 맨 앞의 두 수부터 계산해 볼까?'); }
        if (r < 0.7) { const b = R(5, 25), c = R(5, 25), a = b + c + R(5, 60), ans = a - (b + c); return numQ(`${a} - (${b} + ${c}) = ?`, ans, [a - b + c, ans + 10, ans - 10, a + b + c], '괄호가 있으면 괄호 안을 가장 먼저 계산해야 해. 괄호 안의 덧셈부터 해 볼까?'); }
        const c = R(3, 20), b = c + R(5, 30), a = b + R(5, 50), ans = a - (b - c); return numQ(`${a} - (${b} - ${c}) = ?`, ans, [a - b - c, ans + 10, ans - 10, a - b], '괄호가 있으면 괄호 안을 가장 먼저 계산해야 해. 괄호 안의 뺄셈부터 해 볼까?');
      }),
      G('5-math-1-1.muldiv', '곱셈과 나눗셈의 혼합 계산', () => {
        const r = Math.random();
        if (r < 0.4) { const b = R(2, 9), q = R(2, 12), c = R(2, 9), a = b * q, ans = q * c; return numQ(`${a} ÷ ${b} × ${c} = ?`, ans, [a % (b * c) === 0 ? a / (b * c) : ans + c, ans + c, ans - c, q + c, a * c], '곱셈과 나눗셈만 있는 식은 앞에서부터 차례로 계산해. 나눗셈부터 해 볼까?'); }
        if (r < 0.7) { const c = R(2, 9), x = R(2, 9), b = R(2, 9), a = c * x, ans = x * b; return numQ(`${a} × ${b} ÷ ${c} = ?`, ans, [ans + b, ans - b, a * b, a + b - c, ans * 2], '앞에서부터 차례로 곱하고 나누어 보자. 먼저 두 수를 곱해 볼까?'); }
        const b = R(2, 5), c = R(2, 5), q = R(2, 9), a = b * c * q; return numQ(`${a} ÷ (${b} × ${c}) = ?`, q, [(a / b) * c, q + 1, q * 2, b * c], '괄호 안의 곱셈을 가장 먼저 계산해. 그다음 그 값으로 나누어 보자!');
      }),
      G('5-math-1-1.addmul', '덧셈·뺄셈·곱셈의 혼합 계산', () => {
        const r = Math.random(), a = R(5, 30), b = R(2, 9), c = R(2, 9);
        if (r < 0.3) { const ans = a + b * c; return numQ(`${a} + ${b} × ${c} = ?`, ans, [(a + b) * c, ans + c, ans - b, a + b + c], ORDER_H); }
        if (r < 0.55) { const ans = (a + b) * c; return numQ(`(${a} + ${b}) × ${c} = ?`, ans, [a + b * c, ans + c, ans - c, a * c + b], ORDER_H); }
        if (r < 0.8) { const x = b * c + R(3, 40), ans = x - b * c; return numQ(`${x} - ${b} × ${c} = ?`, ans, [(x - b) * c, ans + b, ans + 10, x - b - c], ORDER_H); }
        const x = b + R(2, 12), ans = (x - b) * c; return numQ(`(${x} - ${b}) × ${c} = ?`, ans, [x - b * c, ans + c, ans - c, x * c - b], ORDER_H);
      }),
      G('5-math-1-1.adddiv', '덧셈·뺄셈·나눗셈의 혼합 계산', () => {
        const r = Math.random(), c = R(2, 9), q = R(2, 12), a = R(5, 40);
        if (r < 0.3) { const b = c * q, ans = a + q; return numQ(`${a} + ${b} ÷ ${c} = ?`, ans, [(a + b) % c === 0 ? (a + b) / c : ans + c, ans + 1, a + b - c, ans - 2], ORDER_H); }
        if (r < 0.55) { const s = c * q, x = R(1, s - 1); return numQ(`(${x} + ${s - x}) ÷ ${c} = ?`, q, [(s - x) % c === 0 ? x + (s - x) / c : q + 2, q + 1, s, q * 2], ORDER_H); }
        if (r < 0.8) { const b = c * q, x = q + R(3, 50), ans = x - q; return numQ(`${x} - ${b} ÷ ${c} = ?`, ans, [x > b && (x - b) % c === 0 ? (x - b) / c : ans + 2, ans + 1, ans - 1, x + b - c], ORDER_H); }
        const b = R(2, 30), x = b + c * q; return numQ(`(${x} - ${b}) ÷ ${c} = ?`, q, [b % c === 0 && x > b / c ? x - b / c : q + 3, q + 1, q - 1, x - b], ORDER_H);
      }),
      G('5-math-1-1.all', '네 가지 연산의 혼합 계산', (diff = R(1, 3)) => {
        if (diff === 1) { const a = R(10, 40), b = R(2, 9), c = R(2, 9), d = R(1, a), ans = a + b * c - d; return numQ(`${a} + ${b} × ${c} - ${d} = ?`, ans, [(a + b) * c - d, c > d ? a + b * (c - d) : ans + 5, ans + c, ans - b], ORDER_H); }
        if (diff === 2) { const a = R(3, 9), b = R(3, 9), d = R(2, 6), q = R(1, 5), c = d * q, ans = a * b - q; return numQ(`${a} × ${b} - ${c} ÷ ${d} = ?`, ans, [(a * b - c) % d === 0 ? (a * b - c) / d : ans + 3, ans + 1, ans - 1, a * b - c], ORDER_H); }
        if (Math.random() < 0.5) { const a = R(2, 6), b = R(2, 9), c = R(2, 9), e = R(2, 5), d = e * R(1, 6), ans = a * (b + c) - d / e; return numQ(`${a} × (${b} + ${c}) - ${d} ÷ ${e} = ?`, ans, [a * b + c - d / e, ans + 2, ans - 2, a * (b + c) - d], ORDER_H); }
        const c = R(2, 6), q = R(2, 8), b = R(2, 20), a = b + c * q, d = R(2, 9), e = R(2, 5), ans = q + d * e; return numQ(`(${a} - ${b}) ÷ ${c} + ${d} × ${e} = ?`, ans, [(q + d) * e, ans + 1, ans - d, a - b + d * e], ORDER_H);
      }, { leveled: true }),
      G('5-math-1-1.order', '계산 순서와 문장제', () => {
        if (Math.random() < 0.45) {
          const [expr, op] = pick(OP_FIRST)();
          return mc(`${expr}에서 가장 먼저 계산해야 하는 것은 어느 것일까요?`, op, ['덧셈', '뺄셈', '곱셈', '나눗셈'], '괄호가 있는지 먼저 살펴보고, 괄호가 없으면 ×와 ÷ 가운데 앞에 있는 것을 찾아봐!');
        }
        return pick(MIX_WORD)();
      }),
    ],
    qs: [
      { q: '36 ÷ (4 + 5) × 2 = ?', ch: ['8', '2', '19', '28'], a: '8', h: '괄호 안을 가장 먼저 계산해. 그다음 ÷와 ×는 앞에서부터 차례로!', tag: '5-math-1-1.muldiv' },
      { q: '17 + 24 ÷ 6 - 3 = ?', ch: ['18', '25', '16', '20'], a: '18', h: '나눗셈을 먼저 계산한 다음, 덧셈과 뺄셈은 앞에서부터 차례로 해 볼까?', tag: '5-math-1-1.adddiv' },
      { q: '덧셈, 뺄셈, 곱셈이 섞여 있고 괄호가 없는 식에서 가장 먼저 계산하는 것은 무엇일까요?', ch: ['곱셈', '덧셈', '뺄셈', '맨 앞의 계산'], a: '곱셈', h: '영상에서 본 계산 순서 표를 떠올려 봐. 괄호 다음으로 힘이 센 계산이 무엇이었지?', tag: '5-math-1-1.order' },
      { q: '사탕이 한 봉지에 8개씩 5봉지 있어요. 이 사탕을 4명이 똑같이 나누어 가지면 한 명이 몇 개씩 가질까요?', ch: ['10개', '40개', '6개', '12개'], a: '10개', h: '사탕이 모두 몇 개인지 곱셈으로 먼저 구한 다음, 사람 수로 나누어 보자!', tag: '5-math-1-1.order' },
    ],
    hunt: [
      ['12 + 3 × 2의 값을 든 몬스터를 찾아라!', '18', ['30', '17', '15', '20']],
      ['(8 + 4) ÷ 2의 값을 든 몬스터를 찾아라!', '6', ['10', '4', '12', '8']],
      ['괄호 다음에 계산하는 것을 든 몬스터를 찾아라!', '곱셈·나눗셈', ['덧셈·뺄셈', '맨 뒤 계산', '큰 수 먼저']],
    ],
    pairs: [['5 + 2 × 3', '11'], ['(5 + 2) × 3', '21'], ['20 - 9 ÷ 3', '17'], ['(20 - 8) ÷ 4', '3'], ['9 × 2 - 6', '12'], ['24 ÷ 6 + 2', '6']],
    pairRel: '식과 계산 결과가 짝꿍',
  });

  /* =====================================================================
     1학기 2단원 · 약수와 배수
     ===================================================================== */
  const DIV_H = '1부터 차례로 나누어 보면서 나누어떨어지는 수를 찾아봐. 곱해서 그 수가 되는 두 수를 짝지어 찾으면 빠뜨리지 않아!';
  const listStr = (arr) => arr.join(', ');
  defineUnit('5-math-1-2', {
    title: '약수와 배수',
    sc: [
      ['오늘은 약수와 배수를 알아볼 거야. 나눗셈과 곱셈을 떠올리며 시작해 보자!', { t: 'title', text: '약수와 배수' }],
      ['어떤 수를 나누어떨어지게 하는 수를 그 수의 약수라고 해. 6은 1, 2, 3, 6으로 나누어떨어지니까 6의 약수는 1, 2, 3, 6이야.', { t: 'word', text: '6의 약수 1, 2, 3, 6', sub: '6을 나누어떨어지게 하는 수' }],
      ['어떤 수를 1배, 2배, 3배 한 수를 그 수의 배수라고 해. 4의 배수는 4, 8, 12, 16처럼 끝없이 이어져. 4 곱하기 5는 20이니까 20은 4와 5의 배수, 4와 5는 20의 약수야.', { t: 'groups', size: 4, count: 3, e: '🍪', label: '4, 8, 12 … 4의 배수' }],
      ['두 수의 공통인 약수를 공약수, 그중 가장 큰 수를 최대공약수라고 해. 12와 18의 공약수는 1, 2, 3, 6이고 최대공약수는 6이야.', { t: 'list', items: ['12의 약수 1, 2, 3, 4, 6, 12', '18의 약수 1, 2, 3, 6, 9, 18', '공약수 1, 2, 3, 6', '최대공약수 6'] }],
      ['두 수의 공통인 배수를 공배수, 그중 가장 작은 수를 최소공배수라고 해. 4와 6의 공배수는 12, 24, 36이고 최소공배수는 12야.', { t: 'word', text: '4와 6의 최소공배수 12', sub: '공배수 12, 24, 36 …' }],
    ],
    gens: [
      G('5-math-1-2.divisor', '약수', () => {
        const r = Math.random();
        if (r < 0.25) { const n = R(6, 60), k = divisors(n).length; return numQ(`${n}의 약수는 모두 몇 개일까요?`, k, [k + 1, k - 1, k + 2, k - 2], DIV_H, '개'); }
        if (r < 0.5) {
          const n = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60]), ans = pick(range(2, n - 1).filter((x) => n % x !== 0));
          return Q(`다음 중 ${n}의 약수가 아닌 것은 어느 것일까요?`, [ans, ...pickN(divisors(n), 3)].map(String), String(ans), DIV_H);
        }
        if (r < 0.75) {
          const n = pick([12, 15, 16, 18, 20, 21, 24, 27, 28, 30, 32, 35, 36, 40, 42, 44, 45]), ans = pick(divisors(n).filter((x) => x > 1 && x < n)), non = range(2, n - 1).filter((x) => n % x !== 0);
          return Q(`다음 중 ${n}의 약수인 것은 어느 것일까요?`, [ans, ...pickN(non, 3)].map(String), String(ans), DIV_H);
        }
        const n = pick([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 25, 26, 27, 28, 32, 33, 34, 35]), dv = divisors(n), mids = dv.filter((x) => x > 1 && x < n);
        const extra = pick(range(2, n - 1).filter((x) => n % x !== 0)), withExtra = [...dv, extra].sort((x, y) => x - y);
        const wrongs = [listStr(dv.filter((x) => x !== pick(mids))), listStr(withExtra), listStr([n, n * 2, n * 3]), listStr(dv.slice(0, -1)), listStr([1, n])].filter((s) => [...s].length <= 24);
        return mc(`${n}의 약수를 모두 바르게 쓴 것은 어느 것일까요?`, listStr(dv), wrongs, DIV_H);
      }),
      G('5-math-1-2.multiple', '배수', () => {
        const r = Math.random(), k = R(3, 12);
        if (r < 0.3) { const m = R(3, 9), ans = k * m; return numQ(`${k}의 배수를 작은 수부터 차례로 쓸 때 ${m}번째 수는 무엇일까요?`, ans, [ans + k, ans - k, k + m, ans + 1], '첫 번째 배수는 그 수를 1배 한 수야. 몇 배를 하면 되는지 생각해 볼까?'); }
        if (r < 0.55) { const ans = k * R(3, 9), non = range(ans - 8, ans + 8).filter((x) => x > 1 && x % k !== 0); return Q(`다음 중 ${k}의 배수인 것은 어느 것일까요?`, [ans, ...pickN(non, 3)].map(String), String(ans), '각 수를 나누어 보고 나누어떨어지는 수를 찾아봐. 곱셈구구를 떠올려도 좋아!'); }
        if (r < 0.8) { const mul = pickN(range(2, 9), 3).map((x) => x * k), ans = pick(range(k * 2, k * 9).filter((x) => x % k !== 0)); return Q(`다음 중 ${k}의 배수가 아닌 것은 어느 것일까요?`, [ans, ...mul].map(String), String(ans), '각 수가 나누어떨어지는지 하나씩 확인해 볼까? 곱셈구구를 떠올려 봐!'); }
        const N = R(30, 100), ans = Math.floor(N / k); return numQ(`1부터 ${N}까지의 자연수 중에서 ${k}의 배수는 모두 몇 개일까요?`, ans, [ans + 1, ans - 1, ans + 2, k], `${N}${nj(N, '을', '를')} ${k}${njRo(k)} 나눈 몫이 무엇을 뜻하는지 생각해 볼까?`, '개');
      }),
      G('5-math-1-2.relation', '약수와 배수의 관계', () => {
        if (Math.random() < 0.5) {
          const a = R(2, 9), b = R(2, 9), c = a * b;
          return Math.random() < 0.5
            ? mc(`${a} × ${b} = ${c}에서 ${c}${nj(c, '은', '는')} ${a}의 무엇일까요?`, '배수', ['약수', '공약수', '최대공약수'], '곱해서 만들어진 수는 곱한 수를 몇 배 한 수일까? 1배, 2배, 3배 하던 것을 떠올려 봐!')
            : mc(`${a} × ${b} = ${c}에서 ${a}${nj(a, '은', '는')} ${c}의 무엇일까요?`, '약수', ['배수', '공배수', '최소공배수'], `${c}${nj(c, '을', '를')} ${a}${njRo(a)} 나누면 나누어떨어지는지 생각해 볼까?`);
        }
        const a = R(2, 12), b = a * R(2, 6), pairStr = (x, y) => `${x}${nj(x, '과', '와')} ${y}`;
        const wr = []; while (wr.length < 3) { const x = R(4, 15), y = x + R(1, 20); if (y % x !== 0 && !wr.includes(pairStr(x, y))) wr.push(pairStr(x, y)); }
        return mc('다음 중 두 수가 약수와 배수의 관계인 것은 어느 것일까요?', pairStr(a, b), wr, '큰 수를 작은 수로 나누어 보자. 나누어떨어지는 짝을 찾으면 돼!');
      }),
      G('5-math-1-2.gcd', '공약수와 최대공약수', () => {
        let g, m, n; do { g = R(2, 9); m = R(1, 6); n = R(2, 7); } while (m === n || gcd(m, n) !== 1);
        const a = g * Math.min(m, n), b = g * Math.max(m, n), r = Math.random(), ab = `${a}${nj(a, '과', '와')} ${b}`;
        if (r < 0.45) return numQ(`${ab}의 최대공약수는 얼마일까요?`, g, [g * 2, 1, g + 1, a, b - a], '두 수를 모두 나누어떨어지게 하는 수를 찾아보고, 그중 가장 큰 수를 골라 봐!');
        if (r < 0.7) { const k = divisors(g).length; return numQ(`${ab}의 최대공약수가 ${g}일 때, 두 수의 공약수는 모두 몇 개일까요?`, k, [k + 1, k - 1, g, k + 2], '두 수의 공약수는 최대공약수의 약수와 같아. 최대공약수의 약수를 세어 볼까?', '개'); }
        const dv = divisors(g), wrongs = [listStr(divisors(a)), listStr(dv.slice(1)), listStr([...dv, g * 2]), listStr(dv.slice(0, -1)), listStr([1, g, a])].filter((s) => [...s].length <= 24);
        return mc(`${ab}의 공약수를 모두 쓴 것은 어느 것일까요?`, listStr(dv), wrongs, '두 수의 약수를 각각 써 본 다음, 양쪽에 모두 있는 수만 골라 볼까?');
      }),
      G('5-math-1-2.lcm', '공배수와 최소공배수', () => {
        let a, b; do { a = R(2, 12); b = R(3, 15); } while (a >= b || b % a === 0 || lcm(a, b) > 90);
        const L = lcm(a, b), ab = `${a}${nj(a, '과', '와')} ${b}`, r = Math.random();
        if (r < 0.45) return numQ(`${ab}의 최소공배수는 얼마일까요?`, L, [a * b, L + a, L + b, L * 2, gcd(a, b)], `${a}의 배수와 ${b}의 배수를 차례로 써 보고, 처음으로 같아지는 수를 찾아봐!`);
        if (r < 0.7) { const m = R(2, 4), ans = L * m; return numQ(`${ab}의 공배수를 작은 수부터 차례로 쓸 때 ${m}번째 수는 무엇일까요?`, ans, [L * (m + 1), L * (m - 1), a * b * m, ans + a], '두 수의 공배수는 최소공배수의 배수와 같아. 최소공배수부터 구해 볼까?'); }
        const ans = pick([L + a, L + b, L * 2 + a, L * 3 - b].filter((x) => x % L !== 0));
        return Q(`${ab}의 최소공배수가 ${L}일 때, 다음 중 두 수의 공배수가 아닌 것은 어느 것일까요?`, [ans, L * 2, L * 3, L * 4].map(String), String(ans), '두 수의 공배수는 최소공배수의 배수야. 최소공배수로 나누어떨어지는지 확인해 볼까?');
      }),
      G('5-math-1-2.apply', '최대공약수·최소공배수 활용', () => {
        if (Math.random() < 0.5) {
          let g, m, n; do { g = R(2, 12); m = R(2, 6); n = R(3, 8); } while (m === n || gcd(m, n) !== 1);
          const a = g * Math.min(m, n), b = g * Math.max(m, n);
          return Math.random() < 0.5
            ? numQ(`사과 ${a}개와 귤 ${b}개를 남김없이 최대한 많은 친구에게 똑같이 나누어 주려고 해요. 몇 명에게 나누어 줄 수 있을까요?`, g, [g * 2, a, b - a, g + 1], '두 과일을 모두 똑같이 나누어떨어지게 하는 사람 수 가운데 가장 큰 수를 찾아봐!', '명')
            : numQ(`가로 ${b}cm, 세로 ${a}cm인 직사각형 종이를 남는 부분 없이 똑같은 정사각형 여러 장으로 자르려고 해요. 정사각형을 가장 크게 자르면 한 변은 몇 cm일까요?`, g, [g * 2, a, b - a, g + 1], '정사각형의 한 변은 가로와 세로를 모두 나누어떨어지게 해야 해. 그런 수 가운데 가장 큰 수는?', 'cm');
        }
        let a, b; do { a = R(3, 12); b = R(4, 15); } while (a >= b || b % a === 0 || lcm(a, b) > 90);
        const L = lcm(a, b);
        return Math.random() < 0.5
          ? numQ(`버스 두 대가 각각 ${a}분, ${b}분마다 출발해요. 두 버스가 오전 9시에 함께 출발했다면, 처음으로 다시 함께 출발하는 것은 몇 분 뒤일까요?`, L, [a * b, a + b, L * 2, L + a], '두 버스가 출발하는 때를 각각 써 보고, 처음으로 겹치는 때를 찾아봐. 두 수의 공배수를 떠올려!', '분 뒤')
          : numQ(`가로 ${b}cm, 세로 ${a}cm인 직사각형 카드를 같은 방향으로 빈틈없이 이어 붙여 가장 작은 정사각형을 만들려고 해요. 정사각형의 한 변은 몇 cm일까요?`, L, [a * b, a + b, L * 2, L + a], '정사각형의 한 변은 가로의 배수이면서 세로의 배수여야 해. 그런 수 가운데 가장 작은 수는?', 'cm');
      }),
    ],
    qs: [
      { q: '18의 약수는 모두 몇 개일까요?', ch: ['6개', '5개', '4개', '9개'], a: '6개', h: '1 × 18처럼 곱해서 18이 되는 두 수를 짝지어 모두 찾아볼까?', tag: '5-math-1-2.divisor' },
      { q: '12와 18의 최대공약수는 얼마일까요?', ch: ['6', '3', '36', '2'], a: '6', h: '두 수의 약수를 각각 써 보고, 공통인 수 가운데 가장 큰 수를 찾아봐!', tag: '5-math-1-2.gcd' },
      { q: '6과 8의 최소공배수는 얼마일까요?', ch: ['24', '48', '12', '14'], a: '24', h: '두 수의 배수를 각각 차례로 써 보고 처음으로 같아지는 수를 찾아봐!', tag: '5-math-1-2.lcm' },
      { q: '어떤 수를 1배, 2배, 3배 한 수를 그 수의 무엇이라고 할까요?', ch: ['배수', '약수', '공약수', '최대공약수'], a: '배수', h: '몇 배 한 수라는 뜻의 이름이야. 4, 8, 12, 16을 떠올려 봐!', tag: '5-math-1-2.relation' },
    ],
    hunt: [
      ['12의 약수가 아닌 수를 든 몬스터를 찾아라!', '8', ['1', '3', '4', '6']],
      ['8과 12의 최대공약수를 든 몬스터를 찾아라!', '4', ['2', '24', '8', '96']],
      ['4와 10의 최소공배수를 든 몬스터를 찾아라!', '20', ['40', '2', '10', '14']],
    ],
    pairs: [['10의 약수의 개수', '4개'], ['16의 약수의 개수', '5개'], ['9와 12의 최대공약수', '3'], ['3과 4의 최소공배수', '12'], ['7의 배수 중 셋째 수', '21'], ['20과 30의 최대공약수', '10']],
    pairRel: '질문과 답이 짝꿍',
  });

  /* =====================================================================
     1학기 3단원 · 대응 관계
     ===================================================================== */
  // a: 기준이 되는 양, b: 따라 변하는 양, op: '×' 또는 '+', k: 규칙의 수, s: 표의 첫 값
  const CORR = [
    () => ({ a: '세발자전거의 수', b: '바퀴의 수', ua: '대', ub: '개', op: '×', k: 3, s: 1, ctx: '세발자전거 한 대에는 바퀴가 3개 있어요.' }),
    () => ({ a: '강아지의 수', b: '다리의 수', ua: '마리', ub: '개', op: '×', k: 4, s: 1, ctx: '강아지 한 마리의 다리는 4개예요.' }),
    () => ({ a: '거미의 수', b: '다리의 수', ua: '마리', ub: '개', op: '×', k: 8, s: 1, ctx: '거미 한 마리의 다리는 8개예요.' }),
    () => ({ a: '오징어의 수', b: '다리의 수', ua: '마리', ub: '개', op: '×', k: 10, s: 1, ctx: '오징어 한 마리의 다리는 10개예요.' }),
    () => { const k = pick([6, 9, 12]); return { a: '상자의 수', b: '초콜릿의 수', ua: '상자', ub: '개', op: '×', k, s: 1, ctx: `한 상자에 초콜릿이 ${k}개씩 들어 있어요.` }; },
    () => { const k = R(2, 9); return { a: '흐른 시간', b: '받은 물의 양', ua: '분', ub: '컵', op: '×', k, s: 1, ctx: `수도꼭지에서 1분마다 물이 ${k}컵씩 나와요.` }; },
    () => { const k = R(2, 6); return { a: '내 나이', b: '언니의 나이', ua: '살', ub: '살', op: '+', k, s: R(7, 10), ctx: `언니는 나보다 ${k}살 많아요.` }; },
    () => { const k = R(28, 36); return { a: '동생의 나이', b: '아버지의 나이', ua: '살', ub: '살', op: '+', k, s: R(3, 7), ctx: `아버지는 동생보다 ${k}살 많아요.` }; },
    () => ({ a: '자른 횟수', b: '도막의 수', ua: '번', ub: '도막', op: '+', k: 1, s: 1, ctx: '긴 끈 하나를 한 줄로 놓고 가위로 한 번씩 잘라요.' }),
  ];
  const corrVal = (c, x) => (c.op === '×' ? x * c.k : x + c.k);
  const corrTable = (c) => { const xs = range(c.s, c.s + 3); return `${c.ctx}\n${c.a} ${xs.map((x) => `${x}${c.ua}`).join(', ')}\n${c.b} ${xs.map((x) => `${corrVal(c, x)}${c.ub}`).join(', ')}`; };
  const RULE_OPS = ['+', '-', '×', '÷'];
  const ruleStr = (op, k) => `△ = □ ${op} ${k}`;
  defineUnit('5-math-1-3', {
    title: '대응 관계',
    sc: [
      ['오늘은 함께 변하는 두 양 사이의 규칙, 대응 관계를 알아볼 거야.', { t: 'title', text: '대응 관계' }],
      ['세발자전거가 한 대씩 늘어나면 바퀴는 3개씩 늘어나. 한 양이 변할 때 다른 양이 일정한 규칙으로 따라 변하는 관계를 대응 관계라고 해.', { t: 'groups', size: 3, count: 4, e: '⚫', label: '1대 3개 · 2대 6개 · 3대 9개 · 4대 12개' }],
      ['두 양을 표로 나타내면 규칙이 잘 보여. 세발자전거의 수에 3을 곱하면 바퀴의 수가 돼.', { t: 'list', items: ['세발자전거 1 · 2 · 3 · 4 (대)', '바퀴 3 · 6 · 9 · 12 (개)', '바퀴의 수 = 세발자전거의 수 × 3'] }],
      ['두 양을 네모나 세모 같은 기호로 나타내면 식으로 간단히 쓸 수 있어. 세발자전거의 수를 네모, 바퀴의 수를 세모라고 하면 세모는 네모 곱하기 3이야.', { t: 'word', text: '△ = □ × 3', sub: '□ 세발자전거의 수 · △ 바퀴의 수' }],
      ['거꾸로 네모는 세모 나누기 3이라고 써도 같은 관계야. 어느 양을 기준으로 보아도 규칙은 하나란다!', { t: 'word', text: '□ = △ ÷ 3', sub: '같은 관계를 다르게 쓴 식' }],
    ],
    gens: [
      G('5-math-1-3.table', '대응 관계 표 완성하기', () => {
        const c = pick(CORR)(), x = R(c.s + 4, c.s + 12), y = corrVal(c, x);
        const wr = c.op === '×' ? [x + c.k, y + c.k, y - c.k, c.k * (x + 1)] : [x * 2, y + 1, y - 1, x + c.k + 2];
        return numQ(`${c.a}${kj(c.a, '이', '가')} ${x}${c.ua}일 때 ${c.b}${kj(c.b, '은', '는')} 몇 ${c.ub}일까요?`, y, wr, '표에서 위아래로 짝지어진 두 수를 견주어 보고, 늘 똑같이 적용되는 규칙을 찾아봐!', c.ub, { p: corrTable(c) });
      }),
      G('5-math-1-3.formula', '대응 관계를 식으로', () => {
        const c = pick(CORR)(), ans = `△ = □ ${c.op} ${c.k}`;
        const wr = c.op === '×' ? [`△ = □ + ${c.k}`, `□ = △ × ${c.k}`, `△ = □ ÷ ${c.k}`, `△ = □ - ${c.k}`] : [`△ = □ × ${c.k}`, `△ = □ - ${c.k}`, `□ = △ + ${c.k}`, `△ = □ ÷ ${c.k}`];
        return mc(`${c.a}${kj(c.a, '을', '를')} □, ${c.b}${kj(c.b, '을', '를')} △라고 할 때 두 양 사이의 대응 관계를 바르게 나타낸 식은 어느 것일까요?`, ans, wr, '표의 수를 하나 골라 식에 넣어 보자. 어떤 식이 표의 모든 짝에 맞는지 확인해 볼까?', { p: corrTable(c) });
      }),
      G('5-math-1-3.inverse', '거꾸로 생각하기', () => {
        const c = pick(CORR)(), x = R(c.s + 4, c.s + 12), y = corrVal(c, x);
        const wr = c.op === '×' ? [y - c.k, x + 1, x - 1, y * c.k] : [x + 1, x - 1, x + 2, x + 3];
        return numQ(`${c.b}${kj(c.b, '이', '가')} ${y}${c.ub}일 때 ${c.a}${kj(c.a, '은', '는')} 몇 ${c.ua}일까요?`, x, wr, '규칙을 거꾸로 생각해 봐. 곱했으면 나누고, 더했으면 빼면 돼!', c.ua, { p: corrTable(c) });
      }),
      G('5-math-1-3.rule', '표를 보고 규칙 찾기', () => {
        const op = pick(RULE_OPS), k = op === '×' || op === '÷' ? R(2, 9) : R(2, 15), s = op === '-' ? k + R(1, 5) : R(1, 6);
        const xs = op === '÷' ? range(s, s + 3).map((x) => x * k) : range(s, s + 3);
        const f = (x) => ({ '+': x + k, '-': x - k, '×': x * k, '÷': x / k }[op]);
        const p = `□ ${xs.join(', ')}\n△ ${xs.map(f).join(', ')}`;
        return mc('표를 보고 □와 △ 사이의 대응 관계를 식으로 나타내면 어느 것일까요?', ruleStr(op, k), RULE_OPS.map((o) => ruleStr(o, k)), '표의 첫째 짝부터 넷째 짝까지 모두 맞는 식이어야 해. 하나씩 넣어 확인해 볼까?', { p });
      }),
      G('5-math-1-3.value', '식을 보고 값 구하기', () => {
        const k = R(2, 9), x = R(3, 15);
        if (Math.random() < 0.5) { const y = x * k; return numQ(`대응 관계가 △ = □ × ${k}일 때, □가 ${x}이면 △는 얼마일까요?`, y, [x + k, y + k, y - k, k * (x + 1)], '□ 자리에 주어진 수를 넣어서 계산해 보자!'); }
        const y = x * k; return numQ(`대응 관계가 △ = □ × ${k}일 때, △가 ${y}이면 □는 얼마일까요?`, x, [y - k, x + 1, x - 1, y + k], '곱셈을 거꾸로 생각해 봐. △를 어떤 수로 나누면 □가 될까?');
      }),
    ],
    qs: [
      { p: '탁자 한 개에 의자를 4개씩 놓아요.', q: '탁자의 수를 □, 의자의 수를 △라고 할 때 알맞은 식은 어느 것일까요?', ch: ['△ = □ × 4', '△ = □ + 4', '□ = △ × 4', '△ = □ - 4'], a: '△ = □ × 4', h: '탁자가 2개, 3개로 늘 때 의자가 몇 개씩 늘어나는지 표로 그려 볼까?', tag: '5-math-1-3.formula' },
      { q: '세발자전거가 9대 있을 때 바퀴는 모두 몇 개일까요?', ch: ['27개', '12개', '18개', '30개'], a: '27개', h: '세발자전거 한 대에 바퀴가 몇 개인지 떠올리고, 대응 관계를 식으로 세워 봐!', tag: '5-math-1-3.table' },
      { q: '대응 관계 △ = □ + 5에서 △가 12일 때 □는 얼마일까요?', ch: ['7', '17', '60', '5'], a: '7', h: '△는 □보다 5만큼 큰 수야. 거꾸로 생각하면 □는 △보다 어떤 수일까?', tag: '5-math-1-3.value' },
    ],
    hunt: [
      ['강아지 5마리의 다리 수를 든 몬스터를 찾아라!', '20개', ['9개', '25개', '16개', '24개']],
      ['△ = □ × 3에서 □가 6일 때 △를 찾아라!', '18', ['9', '2', '63', '12']],
      ['두발자전거 수 □와 바퀴 수 △의 식을 찾아라!', '△ = □ × 2', ['△ = □ + 2', '□ = △ × 2', '△ = □ ÷ 2']],
    ],
    pairs: [['세발자전거 1대', '바퀴 3개'], ['세발자전거 2대', '바퀴 6개'], ['세발자전거 4대', '바퀴 12개'], ['강아지 2마리', '다리 8개'], ['거미 2마리', '다리 16개'], ['오징어 3마리', '다리 30개'], ['강아지 5마리', '다리 20개']],
    pairRel: '대응하는 두 양이 짝꿍',
  });

  /* =====================================================================
     1학기 4단원 · 약분과 통분
     ===================================================================== */
  const BASE_F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [2, 7], [3, 7], [3, 8], [5, 8], [4, 9], [7, 10]];
  const DEC_DEN = [2, 4, 5, 10, 20, 25];
  const frStr = ([n, d]) => `${n}/${d}`;
  const sameVal = ([a, b], [c, d]) => a * d === b * c;
  defineUnit('5-math-1-4', {
    title: '약분과 통분',
    sc: [
      ['오늘은 크기가 같은 분수를 만들고, 분수를 간단히 하거나 분모를 같게 만드는 방법을 배워 볼 거야.', { t: 'title', text: '약분과 통분' }],
      ['피자를 2조각으로 나눈 것 중 1조각과, 4조각으로 나눈 것 중 2조각은 크기가 같아. 1/2과 2/4는 크기가 같은 분수야.', { t: 'frac', n: 2, d: 4 }],
      ['분모와 분자에 0이 아닌 같은 수를 곱하거나, 분모와 분자를 같은 수로 나누면 크기가 같은 분수가 돼.', { t: 'word', text: '2/3 = 4/6 = 6/9', sub: '분모와 분자에 같은 수를 곱하기' }],
      ['분모와 분자를 공약수로 나누어 간단히 하는 것을 약분이라고 해. 더 이상 약분할 수 없는 분수는 기약분수야. 12/18을 최대공약수 6으로 나누면 기약분수 2/3이 돼.', { t: 'word', text: '12/18 = 2/3', sub: '최대공약수 6으로 약분 · 기약분수' }],
      ['분모가 다른 분수의 분모를 같게 만드는 것을 통분이라고 해. 1/4과 1/6을 최소공배수 12를 공통분모로 통분하면 3/12과 2/12가 돼. 통분하면 크기를 쉽게 비교할 수 있어!', { t: 'list', items: ['1/4 = 3/12', '1/6 = 2/12', '공통분모 12'] }],
    ],
    gens: [
      G('5-math-1-4.equiv', '크기가 같은 분수', () => {
        const [p, q] = pick(BASE_F), k = R(2, 6), f = `${p}/${q}`;
        if (Math.random() < 0.5) {
          const wr = [[p + k, q + k], [p * k, q + k], [p + k, q * k], [p * k + 1, q * k], [p * k, q * k + 1], [q * k, p * k]].filter((x) => !sameVal(x, [p, q])).map(frStr);
          return mc(`${f}${fj(f, '과', '와')} 크기가 같은 분수는 어느 것일까요?`, `${p * k}/${q * k}`, wr, '분모와 분자에 똑같은 수를 곱했는지 하나씩 확인해 볼까? 더하면 크기가 달라져!');
        }
        return Math.random() < 0.5
          ? numQ(`${f} = □/${q * k}에서 □에 알맞은 수는 얼마일까요?`, p * k, [p + k, p * k + 1, q * k - p, p * k - 1], '분모에 몇을 곱했는지 먼저 찾아봐. 분자에도 똑같이 곱해야 해!')
          : numQ(`${f} = ${p * k}/□에서 □에 알맞은 수는 얼마일까요?`, q * k, [q + k, q * k + 1, q * p, q * k - 1], '분자에 몇을 곱했는지 먼저 찾아봐. 분모에도 똑같이 곱해야 해!');
      }),
      G('5-math-1-4.reduce', '약분과 기약분수', () => {
        if (Math.random() < 0.6) {
          const [p, q] = pick(BASE_F), k = R(2, 8), n = p * k, d = q * k, sp = [2, 3, 5, 7].find((x) => k % x === 0);
          const wr = [sp < k ? [n / sp, d / sp] : [p, q + 1], [p, q + 1], [p + 1, q], [q, p], [p + 1, q + 1], [1, q]].map(frStr);
          const f = `${n}/${d}`;
          return mc(`${f}${fj(f, '을', '를')} 약분하여 기약분수로 나타내면 무엇일까요?`, `${p}/${q}`, wr, '분모와 분자를 두 수의 최대공약수로 나누어 보자. 더 이상 나눌 수 없을 때까지!');
        }
        const g = pick([6, 8, 12]); let p, q; do { [p, q] = pick(BASE_F); } while (q * g > 100);
        const n = p * g, d = q * g, f = `${n}/${d}`, ans = pick([5, 7, 9, 10, 11].filter((x) => g % x !== 0));
        return Q(`${f}${fj(f, '을', '를')} 약분할 때 분모와 분자를 나눌 수 있는 수가 아닌 것은 어느 것일까요?`, [ans, ...pickN(divisors(g).filter((x) => x > 1), 3)].map(String), String(ans), '분모와 분자의 공약수로만 약분할 수 있어. 두 수를 모두 나누어떨어지게 하는지 하나씩 확인해 봐!');
      }),
      G('5-math-1-4.irreducible', '기약분수 찾기', () => {
        if (Math.random() < 0.5) {
          const d = pick([6, 8, 10, 12, 14, 15]), co = range(1, d - 1).filter((x) => gcd(x, d) === 1), non = range(2, d - 1).filter((x) => gcd(x, d) > 1), n = pick(co);
          return Q('다음 중 기약분수는 어느 것일까요?', [n, ...pickN(non, 3)].map((x) => `${x}/${d}`), `${n}/${d}`, '분모와 분자의 공약수가 1뿐인 분수를 찾아봐. 둘 다 2나 3, 5로 나누어떨어지는지 살펴볼까?');
        }
        const d = pick([8, 10, 12, 14, 15]), co = range(1, d - 1).filter((x) => gcd(x, d) === 1), n = pick(range(2, d - 1).filter((x) => gcd(x, d) > 1));
        return Q('다음 중 기약분수가 아닌 것은 어느 것일까요?', [n, ...pickN(co, 3)].map((x) => `${x}/${d}`), `${n}/${d}`, '분모와 분자를 함께 나눌 수 있는 수가 있는 분수를 찾아봐. 2, 3, 5로 하나씩 나누어 볼까?');
      }),
      G('5-math-1-4.common', '통분하기', () => {
        let b, d; do { b = R(2, 12); d = R(2, 12); } while (b === d || lcm(b, d) > 48);
        const a = properNum(b), c = properNum(d), L = lcm(b, d), A = (a * L) / b, C = (c * L) / d, f1 = `${a}/${b}`, f2 = `${c}/${d}`, two = `${f1}${fj(f1, '과', '와')} ${f2}`;
        if (Math.random() < 0.65) {
          const pr = (x, y, z) => `${x}/${z}, ${y}/${z}`;
          const wr = [pr(a, c, L), b * d !== L ? pr(a * d, c * b, b * d) : pr(A + 1, C, L), pr((a * L) / d, (c * L) / b, L), pr(A, C + 1, L), pr(A, C, b + d)];
          return mc(`${two}${fj(f2, '을', '를')} 분모의 최소공배수를 공통분모로 하여 통분하면 어느 것일까요?`, pr(A, C, L), wr, '두 분모의 최소공배수를 먼저 구해 봐. 분모에 곱한 수를 분자에도 똑같이 곱해야 해!');
        }
        const ans = pick([L + b, L + d, 2 * L + b, 2 * L + d].filter((x) => x % L !== 0));
        return Q(`${two}${fj(f2, '을', '를')} 통분할 때 다음 중 공통분모가 될 수 없는 수는 어느 것일까요?`, [ans, L, 2 * L, 3 * L].map(String), String(ans), '공통분모는 두 분모의 공배수여야 해. 두 분모로 모두 나누어떨어지는지 확인해 볼까?');
      }),
      G('5-math-1-4.compare', '분수의 크기 비교', () => {
        const fr = []; while (fr.length < 4) { const d = R(2, 12), n = properNum(d); if (!fr.some((x) => sameVal(x, [n, d]))) fr.push([n, d]); }
        const big = Math.random() < 0.5, val = ([n, d]) => n / d, ans = fr.reduce((m, x) => ((big ? val(x) > val(m) : val(x) < val(m)) ? x : m));
        return Q(`다음 분수 중 ${big ? '가장 큰' : '가장 작은'} 분수는 어느 것일까요?`, fr.map(frStr), frStr(ans), '두 분수씩 통분해서 분자를 비교해 볼까? 분모가 같으면 분자가 클수록 큰 분수야!');
      }),
      G('5-math-1-4.decimal', '분수와 소수의 크기 비교', () => {
        const d = pick(DEC_DEN), n = properNum(d), V = (n * 1000) / d, r = Math.random(), f = `${n}/${d}`;
        if (r < 0.35) return decQ(`${f}${fj(f, '을', '를')} 소수로 나타내면 얼마일까요?`, V, 3, [[n < 10 ? n * 100 : n * 10, 3], [V * 10, 3], [V + 100, 3], [V - 100, 3], [(n * 1000) % (d + 1) === 0 ? (n * 1000) / (d + 1) : V + 50, 3]], '분모를 10이나 100으로 만들 수 있는 수를 분모와 분자에 똑같이 곱해 볼까?');
        if (r < 0.65) { const s = ds(V, 3); return fracQ(`${s}${fj(s, '을', '를')} 기약분수로 나타내면 무엇일까요?`, n, d, [[n + 1, d], [Math.max(1, n - 1), d], [n, d * 2], [d - n, d], [1, n + d]], '소수를 분모가 10, 100, 1000인 분수로 먼저 쓰고, 분모와 분자를 공약수로 나누어 봐!'); }
        const items = []; const vals = [];
        while (items.length < 4) {
          let s, v;
          if (items.length < 2) { const dd = pick(DEC_DEN), nn = properNum(dd); v = (nn * 1000) / dd; s = `${nn}/${dd}`; } else { v = R(1, 19) * 50; s = ds(v, 3); }
          if (!vals.includes(v)) { vals.push(v); items.push(s); }
        }
        const big = Math.random() < 0.5, idx = vals.indexOf(big ? Math.max(...vals) : Math.min(...vals));
        return Q(`다음 수 중 ${big ? '가장 큰' : '가장 작은'} 수는 어느 것일까요?`, items, items[idx], '분수를 소수로 바꾸거나 소수를 분수로 바꾸어 같은 모양으로 만든 다음 비교해 볼까?');
      }),
    ],
    qs: [
      { q: '4/10을 기약분수로 나타내면 무엇일까요?', ch: ['2/5', '4/5', '1/5', '2/10'], a: '2/5', h: '분모와 분자를 둘 다 나누어떨어지게 하는 가장 큰 수를 먼저 찾아볼까?', tag: '5-math-1-4.reduce' },
      { q: '3/4과 5/6를 분모의 최소공배수로 통분하면 공통분모는 얼마일까요?', ch: ['12', '24', '10', '6'], a: '12', h: '두 분모의 배수를 차례로 써 보고 처음으로 같아지는 수를 찾아봐!', tag: '5-math-1-4.common' },
      { q: '두 분수 2/3와 3/5 중 더 큰 분수는 어느 것일까요?', ch: ['2/3', '3/5', '두 분수의 크기가 같아요', '비교할 수 없어요'], a: '2/3', h: '두 분수를 통분하면 분모가 같아져. 분모가 같으면 분자만 비교하면 돼!', tag: '5-math-1-4.compare' },
      { q: '0.6을 기약분수로 나타내면 무엇일까요?', ch: ['3/5', '6/100', '1/6', '2/3'], a: '3/5', h: '0.6이 10분의 몇인지 먼저 써 보고, 분모와 분자를 공약수로 나누어 봐!', tag: '5-math-1-4.decimal' },
    ],
    hunt: [
      ['2/3와 크기가 같은 분수를 든 몬스터를 찾아라!', '8/12', ['4/9', '3/4', '6/8', '2/6']],
      ['기약분수를 든 몬스터를 찾아라!', '5/8', ['4/6', '6/9', '2/8', '10/12']],
      ['1/2보다 큰 분수를 든 몬스터를 찾아라!', '5/9', ['3/7', '2/5', '4/9', '5/11']],
    ],
    pairs: [['6/8', '3/4'], ['10/15', '2/3'], ['0.5', '1/2'], ['0.2', '1/5'], ['4/16', '1/4'], ['6/18', '1/3'], ['0.6', '3/5']],
    pairRel: '크기가 같은 수가 짝꿍',
  });

  /* =====================================================================
     1학기 5단원 · 분수의 덧셈과 뺄셈 (분모가 다른 분수)
     ===================================================================== */
  const twoDen = (max = 36) => { let b, d; do { b = R(2, 12); d = R(2, 12); } while (b === d || lcm(b, d) > max); return [b, d]; };
  const ADD_H = '분모가 다르면 먼저 통분해. 분모는 그대로 두고 분자끼리 계산한 다음, 기약분수로 나타내 볼까?';
  const MIX_ADD_H = '자연수는 자연수끼리, 분수는 통분해서 분수끼리 더해 봐. 분수 부분이 1보다 크면 자연수로 올려 줘!';
  const MIX_SUB_H = '자연수는 자연수끼리, 분수는 통분해서 분수끼리 빼 봐. 분수끼리 뺄 수 없으면 자연수에서 하나를 받아내림해!';
  // 두 분수 고르기: 대분수 자연수 부분 w1, w2 (0 이면 진분수)
  const fracPair = (w1 = 0, w2 = 0, max = 36) => {
    const [b, d] = twoDen(max), a = properNum(b), c = properNum(d), L = lcm(b, d), A = (a * L) / b, C = (c * L) / d;
    return { a, b, c, d, L, A, C, w1, w2, s1: mix(w1, a, b), s2: mix(w2, c, d), X: w1 * L + A, Y: w2 * L + C };
  };
  const FR_WORD = [
    ['주스를 어제 {1}컵, 오늘 {2}컵 마셨어요. 이틀 동안 마신 주스는 모두 몇 컵일까요?', '+', '컵'],
    ['밀가루가 {1}컵 있었어요. 빵을 만드는 데 {2}컵을 썼다면 남은 밀가루는 몇 컵일까요?', '-', '컵'],
    ['숙제를 {1}시간, 책 읽기를 {2}시간 했어요. 숙제와 책 읽기를 한 시간은 모두 몇 시간일까요?', '+', '시간'],
    ['피아노를 {1}시간, 줄넘기를 {2}시간 했어요. 피아노를 줄넘기보다 몇 시간 더 했을까요?', '-', '시간'],
    ['우유가 {1}병 있었는데 {2}병을 마셨어요. 남은 우유는 몇 병일까요?', '-', '병'],
    ['피자를 형이 {1}판, 내가 {2}판 먹었어요. 두 사람이 먹은 피자는 모두 몇 판일까요?', '+', '판'],
  ];
  defineUnit('5-math-1-5', {
    title: '분수의 덧셈과 뺄셈',
    sc: [
      ['오늘은 분모가 다른 분수끼리 더하고 빼는 방법을 배워 볼 거야.', { t: 'title', text: '분수의 덧셈과 뺄셈' }],
      ['분모가 다르면 조각의 크기가 달라서 바로 더할 수 없어. 먼저 통분해서 조각 크기를 똑같이 만들어 주자. 1/2 더하기 1/3은 3/6 더하기 2/6이니까 5/6이야.', { t: 'list', items: ['1/2 + 1/3', '= 3/6 + 2/6', '= 5/6'] }],
      ['계산 결과는 기약분수로 나타내고, 분자가 분모보다 크면 대분수로 바꿔. 3/4 더하기 1/2은 3/4 더하기 2/4, 5/4니까 1과 1/4이야.', { t: 'list', items: ['3/4 + 1/2 = 3/4 + 2/4', '= 5/4', '= 1과 1/4'] }],
      ['대분수끼리 더할 때는 자연수는 자연수끼리, 분수는 통분해서 분수끼리 더해. 1과 1/2 더하기 2와 1/3은 3과 5/6이야.', { t: 'list', items: ['1과 1/2 + 2와 1/3', '= 1과 3/6 + 2와 2/6', '= 3과 5/6'] }],
      ['뺄셈도 통분부터! 분수끼리 뺄 수 없으면 자연수에서 1을 받아내림해. 3과 1/4 빼기 1과 1/2은 2와 5/4 빼기 1과 2/4, 그래서 1과 3/4이야.', { t: 'list', items: ['3과 1/4 - 1과 1/2', '= 2와 5/4 - 1과 2/4', '= 1과 3/4'] }],
    ],
    gens: [
      G('5-math-1-5.add-proper', '받아올림이 없는 진분수의 덧셈', () => {
        let f; do { f = fracPair(); } while (f.A + f.C >= f.L);
        const N = f.A + f.C;
        return fracQ(`${f.s1} + ${f.s2} = ?`, N, f.L, [[f.a + f.c, f.b + f.d], [f.a + f.c, f.L], [N + 1, f.L], [N - 1, f.L], [f.a * f.c, f.b * f.d]], ADD_H);
      }, { diff: 1 }),
      G('5-math-1-5.add-carry', '받아올림이 있는 진분수의 덧셈', () => {
        let f; do { f = fracPair(); } while (f.A + f.C <= f.L);
        const N = f.A + f.C;
        return fracQ(`${f.s1} + ${f.s2} = ?`, N, f.L, [[f.a + f.c, f.b + f.d], [N - f.L, f.L], [N + 1, f.L], [N - 1, f.L], [f.a + f.c, f.L]], ADD_H);
      }),
      G('5-math-1-5.add-mixed', '대분수의 덧셈', () => {
        const f = fracPair(R(1, 4), R(1, 4)), N = f.X + f.Y, W = f.w1 + f.w2;
        return fracQ(`${f.s1} + ${f.s2} = ?`, N, f.L, [[W * (f.b + f.d) + f.a + f.c, f.b + f.d], [N + f.L, f.L], [N - f.L, f.L], [N + 1, f.L], [N - 1, f.L]], MIX_ADD_H);
      }),
      G('5-math-1-5.sub-proper', '진분수의 뺄셈', () => {
        let f; do { f = fracPair(); } while (f.A <= f.C);
        const N = f.A - f.C;
        return fracQ(`${f.s1} - ${f.s2} = ?`, N, f.L, [[Math.abs(f.a - f.c), Math.abs(f.b - f.d)], [Math.abs(f.a - f.c), f.L], [N + 1, f.L], [N - 1, f.L], [f.A + f.C, f.L]], ADD_H);
      }, { diff: 1 }),
      G('5-math-1-5.sub-mixed', '대분수의 뺄셈', (diff = R(1, 3)) => {
        let f;
        if (diff === 3 && Math.random() < 0.5) {
          const [b] = twoDen(), a = properNum(b), W = R(2, 5), w2 = R(1, W - 1), X = W * b, Y = w2 * b + a;
          return fracQ(`${W} - ${mix(w2, a, b)} = ?`, X - Y, b, [[(W - w2) * b + a, b], [X - Y + b, b], [X - Y - 1, b], [X - Y + 1, b]], MIX_SUB_H);
        }
        do { f = fracPair(R(2, 5), R(1, 4)); } while (f.w1 <= f.w2 || (diff === 1 ? f.A < f.C : f.A >= f.C));
        const N = f.X - f.Y;
        return fracQ(`${f.s1} - ${f.s2} = ?`, N, f.L, [[(f.w1 - f.w2) * f.L + Math.abs(f.A - f.C), f.L], [N + f.L, f.L], [N - f.L, f.L], [N + 1, f.L], [N - 1, f.L]], MIX_SUB_H);
      }, { leveled: true }),
      G('5-math-1-5.word', '분수의 덧셈과 뺄셈 활용', () => {
        const [tpl, op, unit] = pick(FR_WORD), mixed = Math.random() < 0.5;
        let f; do { f = fracPair(mixed ? R(1, 3) : 0, mixed ? R(0, 2) : 0); } while (op === '-' && f.X <= f.Y);
        const N = op === '+' ? f.X + f.Y : f.X - f.Y;
        const q = tpl.replace('{1}', f.s1).replace('{2}', f.s2);
        return fracQ(q, N, f.L, [[N + 1, f.L], [N - 1, f.L], [N + f.L, f.L], [op === '+' ? Math.abs(f.X - f.Y) : f.X + f.Y, f.L]], op === '+' ? '두 양을 합치는 상황이야. 통분한 다음 더해 볼까?' : '처음 양에서 덜어 내는 상황이야. 통분한 다음 빼 볼까?', unit);
      }),
    ],
    qs: [
      { q: '1/3 + 1/4 = ?', ch: ['7/12', '2/7', '2/12', '1/12'], a: '7/12', h: '두 분모의 최소공배수로 통분한 다음 분자끼리 더해 볼까?', tag: '5-math-1-5.add-proper' },
      { q: '5/6 + 3/4 = ?', ch: ['1과 7/12', '8/10', '1과 1/12', '19/24'], a: '1과 7/12', h: '통분해서 더한 분자가 분모보다 크면 대분수로 바꿔 보자!', tag: '5-math-1-5.add-carry' },
      { q: '3과 1/5 - 1과 1/2 = ?', ch: ['1과 7/10', '2와 3/10', '2와 7/10', '1과 3/10'], a: '1과 7/10', h: '통분하면 분수끼리 뺄 수 없어. 자연수에서 하나를 받아내림해 볼까?', tag: '5-math-1-5.sub-mixed' },
      { q: '분모가 다른 분수의 덧셈을 할 때 가장 먼저 해야 할 일은 무엇일까요?', ch: ['통분하기', '분자끼리 더하기', '분모끼리 더하기', '대분수로 바꾸기'], a: '통분하기', h: '조각의 크기가 서로 다르면 바로 더할 수 없어. 조각 크기를 같게 만드는 방법을 떠올려 봐!', tag: '5-math-1-5.add-proper' },
    ],
    hunt: [
      ['1/2 + 1/4의 값을 든 몬스터를 찾아라!', '3/4', ['2/6', '2/4', '1/6', '1/8']],
      ['2/3 - 1/2의 값을 든 몬스터를 찾아라!', '1/6', ['1/3', '1/5', '3/6', '2/5']],
      ['1/2 + 2/3의 값을 든 몬스터를 찾아라!', '1과 1/6', ['3/5', '7/5', '1과 1/3', '5/6']],
    ],
    pairs: [['1/2 + 1/3', '5/6'], ['1/4 + 1/6', '5/12'], ['1/2 - 1/5', '3/10'], ['3/4 - 1/2', '1/4'], ['1/3 + 1/6', '1/2'], ['3/4 + 1/2', '1과 1/4']],
    pairRel: '식과 계산 결과가 짝꿍',
  });

  /* =====================================================================
     1학기 6단원 · 다각형의 둘레와 넓이
     ===================================================================== */
  const REG = [['정삼각형', 3], ['정사각형', 4], ['정오각형', 5], ['정육각형', 6], ['정팔각형', 8]];
  defineUnit('5-math-1-6', {
    title: '다각형의 둘레와 넓이',
    sc: [
      ['오늘은 여러 가지 다각형의 둘레와 넓이를 구하는 방법을 배워 볼 거야.', { t: 'title', text: '다각형의 둘레와 넓이' }],
      ['둘레는 도형의 테두리를 한 바퀴 돈 길이야. 정다각형은 한 변의 길이에 변의 수를 곱하고, 직사각형은 가로와 세로를 더해서 2배 해.', { t: 'list', items: ['정다각형: 한 변 × 변의 수', '직사각형: (가로 + 세로) × 2', '마름모: 한 변 × 4'] }],
      ['넓이는 한 변이 1cm인 정사각형이 몇 개 들어가는지로 나타내. 이 정사각형의 넓이가 1cm²야. 직사각형의 넓이는 가로 곱하기 세로! 그리고 1제곱미터는 10000제곱센티미터란다.', { t: 'grid', w: 5, h: 3 }],
      ['평행사변형은 잘라서 옮기면 직사각형이 되니까 밑변 곱하기 높이야. 삼각형은 똑같은 삼각형 두 개를 붙이면 평행사변형이 되니까 밑변 곱하기 높이 나누기 2!', { t: 'list', items: ['평행사변형: 밑변 × 높이', '삼각형: 밑변 × 높이 ÷ 2'] }],
      ['마름모는 한 대각선과 다른 대각선을 곱해서 2로 나누고, 사다리꼴은 윗변과 아랫변을 더해서 높이를 곱한 다음 2로 나눠.', { t: 'list', items: ['마름모: 대각선 × 대각선 ÷ 2', '사다리꼴: (윗변 + 아랫변) × 높이 ÷ 2'] }],
    ],
    gens: [
      G('5-math-1-6.perimeter', '다각형의 둘레', () => {
        const r = Math.random();
        if (r < 0.3) { const [nm, n] = pick(REG), s = R(3, 15); return numQ(`한 변의 길이가 ${s}cm인 ${nm}의 둘레는 몇 cm일까요?`, s * n, [s * (n - 1), s * (n + 1), s + n, s * n * 2], '정다각형은 변의 길이가 모두 같아. 변이 몇 개인지 세어 보자!', 'cm'); }
        if (r < 0.5) { const [nm, n] = pick(REG), s = R(3, 15); return numQ(`둘레가 ${s * n}cm인 ${nm}의 한 변은 몇 cm일까요?`, s, [s + 1, s - 1, s * n - n, s * 2], '정다각형은 변의 길이가 모두 같아. 둘레를 변의 수로 똑같이 나누어 볼까?', 'cm'); }
        if (r < 0.75) { const w = R(4, 20), h = R(2, w - 1), ans = 2 * (w + h); return numQ(`가로 ${w}cm, 세로 ${h}cm인 직사각형의 둘레는 몇 cm일까요?`, ans, [w + h, w * h, w * 2 + h, ans + 2], '직사각형은 마주 보는 변의 길이가 같아. 가로와 세로가 각각 두 번씩 있어!', 'cm'); }
        if (r < 0.9) { const a = R(4, 15), b = R(3, 12), ans = 2 * (a + b); return numQ(`이웃한 두 변의 길이가 ${a}cm, ${b}cm인 평행사변형의 둘레는 몇 cm일까요?`, ans, [a + b, a * b, ans + a, ans - b], '평행사변형은 마주 보는 두 변의 길이가 같아. 변이 모두 몇 개인지 떠올려 봐!', 'cm'); }
        const s = R(3, 15); return numQ(`한 변의 길이가 ${s}cm인 마름모의 둘레는 몇 cm일까요?`, s * 4, [s * 2, s * 3, s + 4, s * s], '마름모는 네 변의 길이가 모두 같아!', 'cm');
      }, { diff: 1 }),
      G('5-math-1-6.rect', '직사각형과 정사각형의 넓이', () => {
        const r = Math.random();
        if (r < 0.4) { const w = R(3, 20), h = R(2, 15), s = w * h; return numQ(`가로 ${w}cm, 세로 ${h}cm인 직사각형의 넓이는 몇 cm²일까요?`, s, [2 * (w + h), w + h, s + w, s - h], '넓이는 1cm² 타일이 몇 장 깔리는지 세는 거야. 한 줄에 몇 장, 몇 줄인지 생각해 보자!', 'cm²'); }
        if (r < 0.7) { const s = R(3, 15); return numQ(`한 변의 길이가 ${s}cm인 정사각형의 넓이는 몇 cm²일까요?`, s * s, [s * 4, s * 2, s * s + s, s * s - s], '정사각형은 가로와 세로의 길이가 같은 직사각형이야!', 'cm²'); }
        const w = R(3, 15), h = R(2, 12); return numQ(`넓이가 ${w * h}cm²이고 가로가 ${w}cm인 직사각형의 세로는 몇 cm일까요?`, h, [h + 1, h + 2, w * h - w, Math.max(1, h - 1)], '가로 × 세로 = 넓이야. 거꾸로 생각하면 넓이를 무엇으로 나누면 될까?', 'cm');
      }, { diff: 1 }),
      G('5-math-1-6.para-tri', '평행사변형과 삼각형의 넓이', () => {
        const r = Math.random();
        if (r < 0.3) { const b = R(3, 15), h = R(2, 12), s = b * h; return numQ(`밑변이 ${b}cm, 높이가 ${h}cm인 평행사변형의 넓이는 몇 cm²일까요?`, s, [s / 2 === Math.floor(s / 2) ? s / 2 : s + 1, 2 * (b + h), b + h, s + b], '평행사변형을 잘라 옮기면 직사각형이 돼. 밑변과 높이를 어떻게 하면 될까?', 'cm²'); }
        if (r < 0.65) { const b = R(2, 10) * 2, h = R(3, 12), s = (b * h) / 2; return numQ(`밑변이 ${b}cm, 높이가 ${h}cm인 삼각형의 넓이는 몇 cm²일까요?`, s, [b * h, s + b, s - h, b + h], '똑같은 삼각형 두 개를 붙이면 평행사변형이 돼. 그러면 삼각형 하나는 그 넓이의 얼마일까?', 'cm²'); }
        if (r < 0.85) { const b = R(3, 12), h = R(2, 12); return numQ(`넓이가 ${b * h}cm²이고 밑변이 ${b}cm인 평행사변형의 높이는 몇 cm일까요?`, h, [h * 2, h + 1, b * h - b, Math.max(1, h - 1)], '밑변 × 높이 = 넓이야. 넓이를 밑변으로 나누어 볼까?', 'cm'); }
        const b = R(3, 12), h = R(1, 6) * 2; return numQ(`넓이가 ${(b * h) / 2}cm²이고 밑변이 ${b}cm인 삼각형의 높이는 몇 cm일까요?`, h, [h / 2, h + 1, h + 2, h * 2], '삼각형의 넓이는 밑변 × 높이 ÷ 2야. 넓이에 2를 곱한 다음 밑변으로 나누어 볼까?', 'cm');
      }),
      G('5-math-1-6.rhombus-trap', '마름모와 사다리꼴의 넓이', () => {
        if (Math.random() < 0.5) { const p = R(2, 8) * 2, q = R(3, 15), s = (p * q) / 2; return numQ(`두 대각선의 길이가 ${p}cm, ${q}cm인 마름모의 넓이는 몇 cm²일까요?`, s, [p * q, s + p, p + q, s - q], '마름모를 둘러싼 직사각형을 떠올려 봐. 마름모는 그 직사각형 넓이의 얼마일까?', 'cm²'); }
        let a, b, h; do { a = R(2, 12); b = R(a + 1, 18); h = R(2, 12); } while (((a + b) * h) % 2 !== 0);
        const s = ((a + b) * h) / 2; return numQ(`윗변이 ${a}cm, 아랫변이 ${b}cm, 높이가 ${h}cm인 사다리꼴의 넓이는 몇 cm²일까요?`, s, [(a + b) * h, a * b * h > 0 && (a * h) / 2 === Math.floor((a * h) / 2) ? (a * h) / 2 + b : s + h, s + a, (b * h) / 2 === Math.floor((b * h) / 2) ? (b * h) / 2 : s - 1], '똑같은 사다리꼴 두 개를 거꾸로 붙이면 평행사변형이 돼. 그 밑변은 얼마일까?', 'cm²');
      }),
      G('5-math-1-6.units', '넓이의 단위', () => {
        const r = Math.random(), k = R(2, 9);
        if (r < 0.35) return numQ(`${k}m²는 몇 cm²일까요?`, k * 10000, [k * 100, k * 1000, k * 100000], '1m는 100cm야. 한 변이 100cm인 정사각형에는 1cm² 타일이 몇 장 들어갈까?', 'cm²');
        if (r < 0.6) return numQ(`${k * 10000}cm²는 몇 m²일까요?`, k, [k * 10, k * 100, k * 1000], '1m²가 몇 cm²인지 먼저 떠올려 봐. 그 수로 나누면 돼!', 'm²');
        const w = R(3, 15), h = R(2, 12);
        return Math.random() < 0.5
          ? numQ(`가로 ${w}m, 세로 ${h}m인 텃밭의 넓이는 몇 m²일까요?`, w * h, [2 * (w + h), w + h, w * h + w], '단위가 m여도 넓이를 구하는 방법은 같아. 가로와 세로를 어떻게 할까?', 'm²')
          : numQ(`가로 ${w}m, 세로 ${h}m인 직사각형의 넓이는 몇 cm²일까요?`, w * h * 10000, [w * h * 100, w * h * 1000, w * h], 'm² 단위로 넓이를 먼저 구한 다음, 1m²가 몇 cm²인지 떠올려 바꾸어 볼까?', 'cm²');
      }),
    ],
    qs: [
      { q: '가로 8cm, 세로 5cm인 직사각형의 둘레는 몇 cm일까요?', ch: ['26cm', '13cm', '40cm', '21cm'], a: '26cm', h: '직사각형은 가로와 세로가 각각 두 번씩 있어. 네 변을 모두 더해 볼까?', tag: '5-math-1-6.perimeter' },
      { q: '밑변이 10cm, 높이가 6cm인 삼각형의 넓이는 몇 cm²일까요?', ch: ['30cm²', '60cm²', '16cm²', '32cm²'], a: '30cm²', h: '똑같은 삼각형 두 개를 붙이면 평행사변형이 돼. 그 넓이의 절반을 생각해 봐!', tag: '5-math-1-6.para-tri' },
      { q: '1m²는 몇 cm²일까요?', ch: ['10000cm²', '100cm²', '1000cm²', '100000cm²'], a: '10000cm²', h: '1m는 100cm야. 한 변이 100cm인 정사각형의 넓이를 구해 볼까?', tag: '5-math-1-6.units' },
      { q: '윗변이 4cm, 아랫변이 8cm, 높이가 5cm인 사다리꼴의 넓이는 몇 cm²일까요?', ch: ['30cm²', '60cm²', '17cm²', '160cm²'], a: '30cm²', h: '윗변과 아랫변을 더한 다음 높이를 곱하고, 반으로 나누어 볼까?', tag: '5-math-1-6.rhombus-trap' },
    ],
    hunt: [
      ['한 변이 6cm인 정오각형의 둘레를 찾아라!', '30cm', ['24cm', '36cm', '11cm', '25cm']],
      ['밑변 7cm, 높이 4cm 평행사변형 넓이를 찾아라!', '28cm²', ['14cm²', '22cm²', '11cm²', '56cm²']],
      ['대각선 6cm, 8cm인 마름모 넓이를 찾아라!', '24cm²', ['48cm²', '14cm²', '28cm²', '12cm²']],
    ],
    pairs: [['직사각형의 넓이', '가로 × 세로'], ['평행사변형의 넓이', '밑변 × 높이'], ['삼각형의 넓이', '밑변 × 높이 ÷ 2'], ['마름모의 넓이', '대각선 × 대각선 ÷ 2'], ['정사각형의 넓이', '한 변 × 한 변'], ['1m²', '10000cm²']],
    pairRel: '도형과 넓이 구하는 방법이 짝꿍',
  });

  /* =====================================================================
     2학기 1단원 · 수의 범위와 어림하기
     ===================================================================== */
  const PLACES = [[10, '십'], [100, '백'], [1000, '천']];
  const roundBy = (n, place, how) => (how === '올림' ? Math.ceil(n / place) * place : how === '버림' ? Math.floor(n / place) * place : Math.floor((n + place / 2) / place) * place);
  const ROUND_H = {
    올림: '구하려는 자리 아래에 0이 아닌 숫자가 있으면 구하려는 자리 숫자를 하나 크게 하고, 그 아래는 모두 0으로 바꿔!',
    버림: '구하려는 자리 아래의 숫자를 모두 버려서 0으로 바꾸어 나타내 볼까?',
    반올림: '구하려는 자리 바로 아래 숫자를 봐. 그 숫자가 다섯보다 작으면 버리고, 다섯이거나 다섯보다 크면 올려!',
  };
  // 범위 조건 하나: 조건에 맞는 수 하나와 맞지 않는 수 여러 개 (경계의 수는 함정으로 꼭 넣음)
  const rangeSplit = (k, kind) => {
    const inc = kind === '이상' || kind === '이하', up = kind === '이상' || kind === '초과';
    const yes = up ? range(inc ? k : k + 1, k + 6) : range(k - 6, inc ? k : k - 1);
    const no = up ? range(k - 6, inc ? k - 1 : k) : range(inc ? k + 1 : k, k + 6);
    return [yes, no];
  };
  const RANGE_CTX = [
    ['이상', 'cm', [120, 140], (k) => `키가 ${k}cm 이상인 어린이만 탈 수 있는 놀이 기구가 있어요. 다음 중 이 놀이 기구를 탈 수 있는 키는 어느 것일까요?`],
    ['미만', '점', [60, 80], (k) => `점수가 ${k}점 미만이면 다시 시험을 봐야 해요. 다음 중 다시 시험을 봐야 하는 점수는 어느 것일까요?`],
    ['이하', '살', [7, 13], (k) => `나이가 ${k}살 이하인 어린이는 입장료가 무료예요. 다음 중 입장료가 무료인 나이는 어느 것일까요?`],
    ['초과', '명', [10, 15], (k) => `엘리베이터에 ${k}명 초과로 타면 경고음이 울려요. 다음 중 경고음이 울리는 사람 수는 어느 것일까요?`],
  ];
  const PRIZE = [['금상', 90, 101], ['은상', 80, 90], ['동상', 70, 80], ['장려상', 60, 70]];
  defineUnit('5-math-2-1', {
    title: '수의 범위와 어림하기',
    sc: [
      ['오늘은 수의 범위를 나타내는 말과, 수를 어림하는 세 가지 방법을 배워 볼 거야.', { t: 'title', text: '수의 범위와 어림하기' }],
      ['이상과 이하는 기준이 되는 수를 포함하고, 초과와 미만은 포함하지 않아. 10 이상은 10과 같거나 큰 수, 10 미만은 10보다 작은 수야.', { t: 'list', items: ['이상: 같거나 큰 수 (포함)', '이하: 같거나 작은 수 (포함)', '초과: 큰 수 (포함 안 함)', '미만: 작은 수 (포함 안 함)'] }],
      ['올림은 구하려는 자리 아래 수를 올려서 나타내는 방법이야. 241을 올림하여 십의 자리까지 나타내면 250이 돼.', { t: 'word', text: '241 → 250', sub: '올림하여 십의 자리까지' }],
      ['버림은 구하려는 자리 아래 수를 버려서 나타내는 방법이야. 249를 버림하여 십의 자리까지 나타내면 240이야.', { t: 'word', text: '249 → 240', sub: '버림하여 십의 자리까지' }],
      ['반올림은 구하려는 자리 바로 아래 숫자가 0, 1, 2, 3, 4이면 버리고, 5, 6, 7, 8, 9이면 올리는 방법이야. 245를 반올림하여 십의 자리까지 나타내면 250!', { t: 'word', text: '245 → 250', sub: '5 이상이면 올리고, 4 이하이면 버려요' }],
    ],
    gens: [
      G('5-math-2-1.ge-le', '이상과 이하', () => {
        if (Math.random() < 0.4) {
          const [kind, unit, [lo, hi], txt] = pick(RANGE_CTX), k = R(lo, hi), [yes, no] = rangeSplit(k, kind), ans = `${pick(yes)}${unit}`;
          return mc(txt(k), ans, [...(kind === '초과' || kind === '미만' ? [`${k}${unit}`] : []), ...pickN(no, 3).map((x) => `${x}${unit}`)], '경계가 되는 수가 조건에 들어가는지 먼저 따져 보고, 나머지 수를 하나씩 확인해 볼까?');
        }
        const kind = pick(['이상', '이하']), k = R(15, 80), [yes, no] = rangeSplit(k, kind), not = Math.random() < 0.4;
        const [A, B] = not ? [no, yes] : [yes, no], ans = pick(A);
        return Q(`다음 중 ${k} ${kind}인 ${not ? '수가 아닌 것은' : '수는'} 어느 것일까요?`, [ans, ...pickN(B, 3)].map(String), String(ans), `${kind}은 기준이 되는 수를 포함해. 기준이 되는 수와 견주어 하나씩 확인해 볼까?`);
      }, { diff: 1 }),
      G('5-math-2-1.gt-lt', '초과와 미만', () => {
        const kind = pick(['초과', '미만']), k = R(15, 80), [yes, no] = rangeSplit(k, kind), not = Math.random() < 0.4;
        if (!not) { const ans = pick(yes); return Q(`다음 중 ${k} ${kind}인 수는 어느 것일까요?`, [ans, k, ...pickN(no.filter((x) => x !== k), 2)].map(String), String(ans), `${kind}은 기준이 되는 수를 포함하지 않아. 기준이 되는 수 자체는 들어갈까?`); }
        const ans = Math.random() < 0.5 ? k : pick(no);
        return Q(`다음 중 ${k} ${kind}인 수가 아닌 것은 어느 것일까요?`, [ans, ...pickN(yes, 3)].map(String), String(ans), `${kind}은 기준이 되는 수를 포함하지 않아. 범위에 들어가지 않는 수를 찾아봐!`);
      }, { diff: 1 }),
      G('5-math-2-1.range', '수의 범위', () => {
        const a = R(10, 40), b = a + R(4, 12), lo = pick(['이상', '초과']), hi = pick(['이하', '미만']);
        const inside = range(a, b).filter((x) => (lo === '이상' ? x >= a : x > a) && (hi === '이하' ? x <= b : x < b));
        if (Math.random() < 0.5) { const c = inside.length; return numQ(`${a} ${lo} ${b} ${hi}인 자연수는 모두 몇 개일까요?`, c, [c + 1, c - 1, c + 2, b - a + 1], '경계의 두 수가 들어가는지 먼저 정하고, 범위에 들어가는 수를 차례로 세어 볼까?', '개'); }
        const out = [...(lo === '초과' ? [a] : []), ...(hi === '미만' ? [b] : []), a - 1, a - 2, b + 1, b + 2, a - 3], ans = pick(inside);
        return Q(`다음 중 ${a} ${lo} ${b} ${hi}인 수는 어느 것일까요?`, [ans, ...pickN(out, 3)].map(String), String(ans), '이상과 이하는 경계의 수를 포함하고, 초과와 미만은 포함하지 않아. 양쪽 경계를 모두 확인해 봐!');
      }),
      G('5-math-2-1.round', '올림·버림·반올림', () => {
        const [place, nm] = pick(PLACES), how = pick(['올림', '버림', '반올림']);
        let n; do { n = R(1001, 9999); } while (n % place === 0);
        const ans = roundBy(n, place, how), others = ['올림', '버림', '반올림'].map((m) => roundBy(n, place, m));
        const other = PLACES.filter(([p]) => p !== place).map(([p]) => roundBy(n, p, how));
        return numQ(`${n}${nj(n, '을', '를')} ${how}하여 ${nm}의 자리까지 나타내면 얼마일까요?`, ans, [...others, ...other, ans + place, ans - place], ROUND_H[how]);
      }),
      G('5-math-2-1.round-dec', '소수 어림하기', () => {
        const how = pick(['올림', '버림', '반올림']), toOne = Math.random() < 0.5, place = toOne ? 100 : 10;
        let v; do { v = R(101, 999); } while (v % 10 === 0 || (toOne && v % 100 === 0));
        const ans = roundBy(v, place, how), s = ds(v, 2), others = ['올림', '버림', '반올림'].map((m) => [roundBy(v, place, m), 2]);
        return decQ(`${s}${fj(s, '을', '를')} ${how}하여 ${toOne ? '일의 자리' : '소수 첫째 자리'}까지 나타내면 얼마일까요?`, ans, 2, [...others, [roundBy(v, toOne ? 10 : 100, how), 2], [ans + place, 2], [ans - place, 2]], ROUND_H[how]);
      }),
      G('5-math-2-1.life', '생활 속 어림하기', () => {
        const r = Math.random();
        if (r < 0.2) { let N; do { N = R(41, 199); } while (N % 10 === 0); const ans = Math.ceil(N / 10); return numQ(`학생 ${N}명이 한 번에 10명씩 탈 수 있는 배를 타려고 해요. 모두 타려면 배는 적어도 몇 번 운행해야 할까요?`, ans, [ans - 1, ans + 1, ans + 2], '마지막에 남은 학생들도 배를 타야 해. 올림, 버림, 반올림 중 어떤 방법이 알맞을까?', '번'); }
        if (r < 0.4) { let N; do { N = R(2001, 9999); } while (N % 1000 === 0); const ans = Math.floor(N / 1000); return numQ(`동전 ${N}원을 1000원짜리 지폐로 바꾸려고 해요. 지폐로 최대 몇 장까지 바꿀 수 있을까요?`, ans, [ans + 1, ans + 2, Math.floor(N / 100)], '1000원이 안 되는 나머지 돈은 지폐로 바꿀 수 없어. 올림, 버림, 반올림 중 어떤 방법이 알맞을까?', '장'); }
        if (r < 0.55) { let N; do { N = R(43, 389); } while (N % 10 === 0); const ans = Math.floor(N / 10); return numQ(`사과 ${N}개를 한 상자에 10개씩 담아 팔려고 해요. 팔 수 있는 사과는 최대 몇 상자일까요?`, ans, [ans + 1, ans - 1, ans + 2], '10개가 안 되는 사과로는 한 상자를 채울 수 없어. 어떤 어림 방법이 알맞을까?', '상자'); }
        if (r < 0.7) { const N = R(10001, 99999), ans = roundBy(N, 1000, '반올림'); return numQ(`어느 마을의 사람 수는 ${N}명이에요. 반올림하여 천의 자리까지 나타내면 몇 명일까요?`, ans, [roundBy(N, 1000, '올림'), roundBy(N, 1000, '버림'), roundBy(N, 100, '반올림'), ans + 1000], ROUND_H.반올림, '명'); }
        const s = pick([60, 69, 70, 79, 80, 89, 90, R(60, 99), R(60, 99)]), ans = PRIZE.find(([, lo, hi]) => s >= lo && s < hi)[0];
        return mc(`${s}점을 받은 학생이 받는 상은 무엇일까요?`, ans, PRIZE.map(([n]) => n), '점수가 어느 범위에 들어가는지 표에서 찾아봐. 이상과 미만이 경계의 점수를 포함하는지도 꼭 확인해!', { p: '금상: 90점 이상\n은상: 80점 이상 90점 미만\n동상: 70점 이상 80점 미만\n장려상: 60점 이상 70점 미만' });
      }),
    ],
    qs: [
      { q: '15 이상 20 미만인 자연수는 모두 몇 개일까요?', ch: ['5개', '6개', '4개', '20개'], a: '5개', h: '이상은 경계의 수를 포함하고 미만은 포함하지 않아. 범위에 들어가는 수를 하나씩 세어 볼까?', tag: '5-math-2-1.range' },
      { q: '2367을 반올림하여 백의 자리까지 나타내면 얼마일까요?', ch: ['2400', '2300', '2370', '2000'], a: '2400', h: '백의 자리 바로 아래인 십의 자리 숫자를 살펴봐. 버릴까, 올릴까?', tag: '5-math-2-1.round' },
      { q: '4528을 버림하여 십의 자리까지 나타내면 얼마일까요?', ch: ['4520', '4530', '4500', '4528'], a: '4520', h: '십의 자리 아래인 일의 자리 숫자를 버려서 0으로 바꾸어 볼까?', tag: '5-math-2-1.round' },
      { q: '경계가 되는 수를 포함하지 않는 말끼리 짝지은 것은 어느 것일까요?', ch: ['초과와 미만', '이상과 이하', '이상과 미만', '이하와 초과'], a: '초과와 미만', h: '10 이상, 10 이하에는 10이 들어가. 10이 들어가지 않는 두 말을 찾아봐!', tag: '5-math-2-1.gt-lt' },
    ],
    hunt: [
      ['10 초과인 수를 든 몬스터를 찾아라!', '11', ['10', '9', '8', '7']],
      ['347을 올림하여 백의 자리까지 나타낸 수를 찾아라!', '400', ['300', '350', '340', '500']],
      ['5 이하인 수를 든 몬스터를 찾아라!', '5', ['6', '7', '8', '9']],
    ],
    pairs: [['1234를 올림 (백)', '1300'], ['1234를 버림 (백)', '1200'], ['1278을 반올림 (십)', '1280'], ['4.56을 반올림 (일)', '5'], ['10 이상', '10을 포함해요'], ['10 미만', '10을 포함하지 않아요']],
    pairRel: '어림하기 · 범위와 그 결과가 짝꿍',
  });

  /* =====================================================================
     2학기 2단원 · 분수의 곱셈
     ===================================================================== */
  const MUL_H = '분자는 분자끼리, 분모는 분모끼리 곱해 봐. 곱하기 전에 약분하면 계산이 쉬워지고, 답은 기약분수로!';
  const MUL_MIX_H = '대분수는 먼저 가분수로 바꾼 다음 곱해 봐. 답이 가분수이면 대분수로 나타내!';
  defineUnit('5-math-2-2', {
    title: '분수의 곱셈',
    sc: [
      ['오늘은 분수에 자연수를 곱하고, 분수끼리 곱하는 방법을 배워 볼 거야.', { t: 'title', text: '분수의 곱셈' }],
      ['분수에 자연수를 곱할 때는 분자와 자연수를 곱해. 2/5 곱하기 3은 2/5를 세 번 더한 것과 같아서 6/5, 즉 1과 1/5이야.', { t: 'list', items: ['2/5 × 3 = 2/5 + 2/5 + 2/5', '= 6/5', '= 1과 1/5'] }],
      ['대분수에 자연수를 곱할 때는 대분수를 가분수로 바꾸면 편해. 1과 1/3 곱하기 2는 4/3 곱하기 2니까 8/3, 즉 2와 2/3이야.', { t: 'list', items: ['1과 1/3 × 2 = 4/3 × 2', '= 8/3', '= 2와 2/3'] }],
      ['분수끼리 곱할 때는 분자는 분자끼리, 분모는 분모끼리 곱해. 2/3 곱하기 3/4은 6/12, 약분하면 1/2이야.', { t: 'word', text: '2/3 × 3/4 = 6/12 = 1/2', sub: '분자끼리, 분모끼리 곱하기' }],
      ['어떤 수에 1보다 작은 분수를 곱하면 처음 수보다 작아지고, 1보다 큰 수를 곱하면 처음 수보다 커져.', { t: 'list', items: ['6 × 2/3 = 4 (작아져요)', '6 × 1과 1/2 = 9 (커져요)'] }],
    ],
    gens: [
      G('5-math-2-2.frac-nat', '(진분수) × (자연수)', () => {
        const b = R(2, 12), a = properNum(b), n = R(2, 12), N = a * n;
        return fracQ(`${a}/${b} × ${n} = ?`, N, b, [[a * n, b * n], [a, b * n], [a + n, b], [N + 1, b], [N - 1, b], [a * n, b + n]], '분수에 자연수를 곱할 때는 분자와 자연수를 곱해. 분모는 그대로!');
      }, { diff: 1 }),
      G('5-math-2-2.mixed-nat', '(대분수) × (자연수)', () => {
        const w = R(1, 3), b = R(2, 9), a = properNum(b), n = R(2, 6), X = w * b + a, N = X * n;
        return fracQ(`${mix(w, a, b)} × ${n} = ?`, N, b, [[w * n * b + a, b], [w * b + a * n, b], [N + b, b], [N + 1, b], [N - 1, b]], MUL_MIX_H);
      }),
      G('5-math-2-2.nat-frac', '(자연수) × (분수)', () => {
        const b = R(2, 10), a = properNum(b), n = Math.random() < 0.4 ? b * R(1, 4) : R(2, 12);
        if (Math.random() < 0.65) return fracQ(`${n} × ${a}/${b} = ?`, n * a, b, [[n, a * b], [n * b, a], [n + a, b], [n * a + 1, b], [n * a, b * n]], '자연수와 분자를 곱하고 분모는 그대로 둬. 곱하기 전에 약분할 수 있는지도 살펴봐!');
        const w = R(1, 2), X = w * b + a;
        return fracQ(`${n} × ${mix(w, a, b)} = ?`, n * X, b, [[n * w * b + a, b], [w * b + n * a, b], [n * X + b, b], [n * X + 1, b]], MUL_MIX_H);
      }),
      G('5-math-2-2.frac-frac', '(진분수) × (진분수)', () => {
        const unit = Math.random() < 0.3, b = R(2, 10), d = R(2, 10), a = unit ? 1 : properNum(b), c = unit ? 1 : properNum(d), N = a * c, D = b * d;
        return fracQ(`${a}/${b} × ${c}/${d} = ?`, N, D, [[a * c, b + d], [a + c, b * d], [a * d, b * c], [N + 1, D], [a * c * 2, D], [a + c, b + d]], unit ? '단위분수끼리 곱하면 분자는 그대로이고, 분모끼리 곱하면 돼. 조각이 더 잘게 나뉘는 모습을 떠올려 봐!' : MUL_H);
      }),
      G('5-math-2-2.mixed', '대분수의 곱셈과 세 분수의 곱셈', (diff = R(1, 3)) => {
        if (diff === 3) {
          const ds3 = [R(2, 6), R(2, 6), R(2, 6)], ns = ds3.map(properNum), N = ns[0] * ns[1] * ns[2], D = ds3[0] * ds3[1] * ds3[2];
          return fracQ(`${ns[0]}/${ds3[0]} × ${ns[1]}/${ds3[1]} × ${ns[2]}/${ds3[2]} = ?`, N, D, [[ns[0] + ns[1] + ns[2], D], [N, ds3[0] + ds3[1] + ds3[2]], [N + 1, D], [N * 2, D]], '세 분수의 곱셈도 분자는 분자끼리, 분모는 분모끼리 한꺼번에 곱하면 돼. 먼저 약분해 볼까?');
        }
        const b = R(2, 6), d = R(2, 6), a = properNum(b), c = properNum(d), w1 = R(1, 2), w2 = diff === 2 ? R(1, 2) : 0;
        const X = w1 * b + a, Y = w2 * d + c, N = X * Y, D = b * d;
        return fracQ(`${mix(w1, a, b)} × ${mix(w2, c, d)} = ?`, N, D, [[w1 * w2 * D + a * c, D], [(w1 + w2) * D + a * c, D], [N + 1, D], [N - 1, D], [N + D, D]], MUL_MIX_H);
      }, { leveled: true }),
      G('5-math-2-2.word', '분수의 곱셈 활용', () => {
        const r = Math.random(), b = R(2, 8), a = properNum(b), f = `${a}/${b}`;
        if (r < 0.25) { const L = b * R(2, 12), ans = (L * a) / b; return numQ(`끈 ${L}cm의 ${f}${fj(f, '은', '는')} 몇 cm일까요?`, ans, [L / b, L - ans, L * a, ans + a], '끈 전체를 분모만큼 똑같이 나눈 것 중 분자만큼이야. 한 부분의 길이부터 구해 볼까?', 'cm'); }
        if (r < 0.45) { const S = b * R(3, 6), ans = (S * a) / b; return numQ(`우리 반 학생 ${S}명 중 ${f}${fj(f, '이', '가')} 안경을 썼어요. 안경을 쓴 학생은 몇 명일까요?`, ans, [S / b, S - ans, ans + 1, ans + 2], '전체 학생 수에 분수를 곱해 보자. 전체를 분모만큼 똑같이 나누어 생각해도 좋아!', '명'); }
        if (r < 0.65) { const n = R(2, 9); return fracQ(`하루에 ${f}시간씩 ${n}일 동안 피아노를 연습했어요. 연습한 시간은 모두 몇 시간일까요?`, a * n, b, [[a, b * n], [a + n, b], [a * n + 1, b], [a * n, b * n]], '같은 시간을 여러 날 했으니 분수와 자연수의 곱셈으로 나타내 볼까?', '시간'); }
        if (r < 0.82) { const d = R(2, 6), c = properNum(d), g = `${c}/${d}`; return fracQ(`피자 한 판의 ${f}${fj(f, '이', '가')} 남았어요. 남은 피자의 ${g}${fj(g, '을', '를')} 먹었다면, 먹은 피자는 한 판의 얼마일까요?`, a * c, b * d, [[a * c, b + d], [a + c, b * d], [a * d, b * c], [a * c + 1, b * d]], '남은 피자를 전체로 보고 그중 일부를 먹었어. 두 분수를 곱해 볼까?'); }
        const n = R(4, 12), d = R(2, 6), c = properNum(d), ans = `${n} × ${f}`;
        return mc(`다음 중 계산 결과가 ${n}보다 작은 것은 어느 것일까요?`, ans, [`${n} × ${mix(1, c, d)}`, `${n} × ${R(2, 5)}`, `${n} × 1`, `${n} × ${mix(2, c, d)}`], '1보다 작은 수를 곱하면 처음 수보다 작아지고, 1보다 큰 수를 곱하면 커져. 곱하는 수만 살펴볼까?');
      }),
    ],
    qs: [
      { q: '3/8 × 4 = ?', ch: ['1과 1/2', '12/32', '3/32', '7/8'], a: '1과 1/2', h: '분자와 자연수를 곱하고, 분모는 그대로 둔 다음 기약분수와 대분수로 나타내 볼까?', tag: '5-math-2-2.frac-nat' },
      { q: '2/3 × 3/5 = ?', ch: ['2/5', '5/8', '6/8', '10/9'], a: '2/5', h: '분자는 분자끼리, 분모는 분모끼리 곱한 다음 약분해 보자!', tag: '5-math-2-2.frac-frac' },
      { q: '1과 1/2 × 4 = ?', ch: ['6', '4와 1/2', '5', '8'], a: '6', h: '대분수를 가분수로 먼저 바꾼 다음 곱해 볼까?', tag: '5-math-2-2.mixed-nat' },
      { q: '끈 20cm의 3/4은 몇 cm일까요?', ch: ['15cm', '5cm', '12cm', '80cm'], a: '15cm', h: '20cm를 4부분으로 똑같이 나눈 것 중 3부분이야. 한 부분이 몇 cm인지 먼저 구해 볼까?', tag: '5-math-2-2.word' },
    ],
    hunt: [
      ['1/2 × 1/3의 값을 든 몬스터를 찾아라!', '1/6', ['2/5', '1/5', '2/3', '1/3']],
      ['3/4 × 8의 값을 든 몬스터를 찾아라!', '6', ['24', '3/32', '8', '11']],
      ['12의 1/3을 든 몬스터를 찾아라!', '4', ['36', '3', '9', '12']],
    ],
    pairs: [['1/2 × 1/2', '1/4'], ['2/3 × 3', '2'], ['1/4 × 3', '3/4'], ['3 × 2/5', '1과 1/5'], ['1/3 × 1/5', '1/15'], ['2/3 × 3/4', '1/2']],
    pairRel: '식과 계산 결과가 짝꿍',
  });

  /* =====================================================================
     2학기 3단원 · 합동과 대칭
     ===================================================================== */
  const SYM_FACTS = [
    ['모양과 크기가 같아서 포개었을 때 완전히 겹치는 두 도형을 무엇이라고 할까요?', '서로 합동', ['서로 대칭', '서로 평행', '서로 수직'], '두 도형을 겹쳐서 딱 맞는 모습을 떠올려 봐. 이번 단원 앞부분에서 배운 말이야!'],
    ['서로 합동인 두 도형을 포개었을 때 완전히 겹치는 점을 무엇이라고 할까요?', '대응점', ['꼭짓점', '대칭축', '대칭의 중심'], '서로 짝이 되어 마주 대하는 점이라는 뜻의 이름이야!'],
    ['서로 합동인 두 도형을 포개었을 때 완전히 겹치는 변을 무엇이라고 할까요?', '대응변', ['대각선', '대칭축', '밑변'], '서로 짝이 되어 마주 대하는 변이라는 뜻의 이름이야!'],
    ['서로 합동인 두 도형을 포개었을 때 완전히 겹치는 각을 무엇이라고 할까요?', '대응각', ['직각', '예각', '둔각'], '서로 짝이 되어 마주 대하는 각이라는 뜻의 이름이야!'],
    ['서로 합동인 두 도형에서 대응변의 길이는 어떠할까요?', '서로 같아요', ['한쪽이 더 길어요', '한쪽이 2배예요', '알 수 없어요'], '합동인 도형은 포개면 완전히 겹쳐. 겹치는 변의 길이는 어떨까?'],
    ['한 직선을 따라 접었을 때 완전히 겹치는 도형을 무엇이라고 할까요?', '선대칭도형', ['점대칭도형', '합동인 도형', '정다각형'], '접는 선을 기준으로 양쪽이 똑같은 도형이야. 나비 모양을 떠올려 봐!'],
    ['선대칭도형에서 접은 직선을 무엇이라고 할까요?', '대칭축', ['대칭의 중심', '대각선', '대응변'], '도형이 양쪽으로 똑같이 나뉘는 기준이 되는 선이야!'],
    ['어떤 점을 중심으로 180° 돌렸을 때 처음 도형과 완전히 겹치는 도형을 무엇이라고 할까요?', '점대칭도형', ['선대칭도형', '합동인 도형', '정다각형'], '한 점을 중심으로 반 바퀴 돌리는 모습을 떠올려 봐!'],
    ['점대칭도형에서 돌릴 때 중심이 되는 점을 무엇이라고 할까요?', '대칭의 중심', ['대칭축', '꼭짓점', '대응점'], '도형을 돌릴 때 움직이지 않고 가운데에 있는 점의 이름을 떠올려 봐!'],
    ['선대칭도형에서 대응점끼리 이은 선분과 대칭축이 만나서 이루는 각은 몇 도일까요?', '90°', ['45°', '180°', '60°'], '대칭축은 대응점끼리 이은 선분과 수직으로 만나. 수직일 때의 각을 떠올려 봐!'],
    ['점대칭도형에서 대응점끼리 이은 선분은 어느 점에서 똑같이 둘로 나누어질까요?', '대칭의 중심', ['대칭축 위의 아무 점', '꼭짓점', '선분의 끝점'], '점대칭도형을 돌릴 때 중심이 되었던 점을 떠올려 봐!'],
    ['선대칭도형을 대칭축으로 나눈 두 부분은 서로 어떤 관계일까요?', '서로 합동', ['서로 평행', '크기만 같아요', '모양만 같아요'], '대칭축을 따라 접으면 두 부분이 완전히 겹쳐. 완전히 겹치는 두 도형을 뭐라고 했지?'],
    ['원의 대칭축은 몇 개일까요?', '셀 수 없이 많아요', ['1개', '2개', '4개'], '원의 중심을 지나는 직선으로 접어 봐. 어느 방향으로 접어도 겹칠까?'],
    ['점대칭도형은 대칭의 중심을 중심으로 몇 도 돌렸을 때 처음 도형과 완전히 겹치는 도형일까요?', '180°', ['90°', '45°', '60°'], '반 바퀴를 돌리는 거야. 한 바퀴가 몇 도인지 떠올려 봐!'],
  ];
  const LINE_YES = 'AHIMOTUVWXY'.split(''), LINE_NO = 'FGJLNPQRSZ'.split('');
  const POINT_YES = 'HINOSXZ'.split(''), POINT_NO = 'AFGJLMPRTUVWY'.split('');
  const BOTH = 'HIOX'.split(''), NOT_BOTH = 'AFGJLMNPQRSTUVWYZ'.split('');
  const SHAPE_BOTH = ['정사각형', '직사각형', '마름모', '정육각형', '원'], SHAPE_LINE_ONLY = ['정삼각형', '이등변삼각형', '정오각형', '직각삼각형'];
  const SHAPE_POINT = ['정사각형', '직사각형', '마름모', '정육각형', '원', '평행사변형'];
  const TRI1 = ['ㄱ', 'ㄴ', 'ㄷ'], TRI2 = ['ㄹ', 'ㅁ', 'ㅂ'];
  const sideName = (L, i, j) => `${L[Math.min(i, j)]}${L[Math.max(i, j)]}`;
  const angName = (L, v) => { const o = [0, 1, 2].filter((x) => x !== v); return `${L[o[0]]}${L[v]}${L[o[1]]}`; };
  defineUnit('5-math-2-3', {
    title: '합동과 대칭',
    sc: [
      ['오늘은 모양과 크기가 똑같은 도형, 그리고 접거나 돌렸을 때 겹치는 도형을 알아볼 거야.', { t: 'title', text: '합동과 대칭' }],
      ['모양과 크기가 같아서 포개었을 때 완전히 겹치는 두 도형을 서로 합동이라고 해. 겹치는 점은 대응점, 겹치는 변은 대응변, 겹치는 각은 대응각이야. 대응변의 길이와 대응각의 크기는 서로 같아.', { t: 'list', items: ['합동: 포개면 완전히 겹쳐요', '대응점 · 대응변 · 대응각', '대응변의 길이와 대응각의 크기는 같아요'] }],
      ['한 직선을 따라 접었을 때 완전히 겹치는 도형을 선대칭도형이라고 해. 그 직선이 대칭축이야. 날개를 편 나비를 떠올려 봐!', { t: 'word', text: '선대칭도형 🦋', sub: '대칭축을 따라 접으면 완전히 겹쳐요' }],
      ['어떤 점을 중심으로 180도 돌렸을 때 처음 도형과 완전히 겹치면 점대칭도형이야. 그 점을 대칭의 중심이라고 해.', { t: 'word', text: '점대칭도형', sub: '대칭의 중심으로 180° 돌리면 완전히 겹쳐요' }],
      ['대칭축은 대응점끼리 이은 선분을 수직으로 똑같이 둘로 나누고, 대칭의 중심도 대응점끼리 이은 선분을 똑같이 둘로 나눠.', { t: 'list', items: ['선대칭: 대칭축이 선분을 수직으로 이등분', '점대칭: 대칭의 중심이 선분을 이등분', '대응변의 길이 · 대응각의 크기는 같아요'] }],
    ],
    gens: [
      G('5-math-2-3.facts', '합동과 대칭의 뜻', () => { const [q, a, wr, h] = pick(SYM_FACTS); return mc(q, a, wr, h); }, { diff: 1 }),
      G('5-math-2-3.congruent', '합동인 도형의 성질', () => {
        const perm = shuffle([0, 1, 2]), map = (i) => perm[i];
        const pre = `삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 합동이에요. 꼭짓점 ㄱ, ㄴ, ㄷ의 대응점은 차례로 꼭짓점 ${perm.map((k) => TRI2[k]).join(', ')}이에요.`;
        const r = Math.random();
        if (r < 0.6) {
          let s; do { s = [R(3, 12), R(3, 12), R(3, 12)]; } while (new Set(s).size < 3 || s[0] + s[1] <= s[2] || s[1] + s[2] <= s[0] || s[0] + s[2] <= s[1]);
          const prs = [[0, 1], [1, 2], [0, 2]], len = { [sideName(TRI1, 0, 1)]: s[0], [sideName(TRI1, 1, 2)]: s[1], [sideName(TRI1, 0, 2)]: s[2] };
          const p = `${pre}\n변 ㄱㄴ은 ${s[0]}cm, 변 ㄴㄷ은 ${s[1]}cm, 변 ㄱㄷ은 ${s[2]}cm예요.`;
          if (r < 0.15) { const sum = s[0] + s[1] + s[2]; return numQ('삼각형 ㄹㅁㅂ의 둘레는 몇 cm일까요?', sum, [sum - s[0], sum + s[1], s[0] * 3, sum + 1], '합동인 도형은 대응변의 길이가 같아. 그러면 두 삼각형의 둘레는 어떨까?', 'cm', { p }); }
          const [i, j] = pick(prs), ans = len[sideName(TRI1, i, j)], nm = sideName(TRI2, map(i), map(j));
          return numQ(`변 ${nm}의 길이는 몇 cm일까요?`, ans, s, '변의 두 끝 꼭짓점이 각각 어느 꼭짓점의 대응점인지 찾아서 대응변을 알아볼까?', 'cm', { p });
        }
        let x; do { x = [R(30, 100), R(30, 100)]; x.push(180 - x[0] - x[1]); } while (x[2] < 30 || new Set(x).size < 3);
        const p = `${pre}\n각 ${angName(TRI1, 0)}은 ${x[0]}°, 각 ${angName(TRI1, 1)}은 ${x[1]}°예요.`;
        const v = R(0, 2), ans = x[v];
        return numQ(`각 ${angName(TRI2, map(v))}의 크기는 몇 도일까요?`, ans, [...x, 180 - ans, 90], '먼저 대응각을 찾아봐. 모르는 각이라면 삼각형의 세 각의 크기의 합을 떠올려 봐!', '°', { p });
      }),
      G('5-math-2-3.find', '대칭도형 찾기', () => {
        const r = Math.random();
        if (r < 0.2) return mc('다음 알파벳 중 선대칭도형인 것은 어느 것일까요?', pick(LINE_YES), LINE_NO, '글자 가운데에 세로선이나 가로선을 긋고 접는다고 생각해 봐. 완전히 겹치는 글자는?');
        if (r < 0.35) return mc('다음 알파벳 중 선대칭도형이 아닌 것은 어느 것일까요?', pick(LINE_NO), LINE_YES, '글자를 어느 방향으로 접어도 완전히 겹치지 않는 것을 찾아봐!');
        if (r < 0.55) return mc('다음 알파벳 중 점대칭도형인 것은 어느 것일까요?', pick(POINT_YES), POINT_NO, '책을 거꾸로 돌려 보듯 글자를 반 바퀴 돌려 봐. 처음과 똑같아 보이는 글자는?');
        if (r < 0.7) return mc('다음 알파벳 중 점대칭도형이 아닌 것은 어느 것일까요?', pick(POINT_NO), POINT_YES, '글자를 반 바퀴 돌렸을 때 처음과 달라 보이는 것을 찾아봐!');
        if (r < 0.8) return mc('다음 알파벳 중 선대칭도형이면서 점대칭도형인 것은 어느 것일까요?', pick(BOTH), NOT_BOTH, '접어서도 겹치고, 반 바퀴 돌려서도 겹치는지 두 가지를 모두 확인해 봐!');
        if (r < 0.9) return mc('다음 중 선대칭도형이면서 점대칭도형인 도형은 어느 것일까요?', pick(SHAPE_BOTH), SHAPE_LINE_ONLY, '반 바퀴 돌렸을 때도 처음 모양과 똑같이 겹치는 도형은 무엇일까?');
        return mc('다음 중 점대칭도형이 아닌 도형은 어느 것일까요?', pick(SHAPE_LINE_ONLY), SHAPE_POINT, '도형을 머릿속에서 반 바퀴 돌려 봐. 뾰족한 꼭짓점이 엉뚱한 곳으로 가는 도형은?');
      }),
      G('5-math-2-3.axes', '대칭축의 수', () => {
        const [nm, n] = pick(REG);
        return numQ(`${nm}의 대칭축은 모두 몇 개일까요?`, n, [n - 1, n + 1, n * 2, n / 2 === Math.floor(n / 2) ? n / 2 : n + 2], '정다각형은 꼭짓점이나 변의 가운데를 지나도록 접어 볼 수 있어. 접는 방법을 하나씩 세어 볼까?', '개');
      }),
      G('5-math-2-3.props', '대칭도형의 성질', () => {
        const r = Math.random();
        if (r < 0.25) { const L = R(3, 15) * 2; return numQ(`선대칭도형에서 대응점끼리 이은 선분의 길이가 ${L}cm예요. 이 선분이 대칭축과 만나는 점에서 한 대응점까지의 거리는 몇 cm일까요?`, L / 2, [L, L * 2, L / 2 + 1, L - 2], '대칭축은 대응점끼리 이은 선분을 똑같이 둘로 나눠!', 'cm'); }
        if (r < 0.5) { const d = R(3, 15); return numQ(`점대칭도형에서 대칭의 중심에서 한 점까지의 거리가 ${d}cm예요. 이 점과 대응점을 이은 선분의 길이는 몇 cm일까요?`, d * 2, [d, d + 2, d * 3, d * 4], '대칭의 중심은 대응점끼리 이은 선분을 똑같이 둘로 나눠. 거꾸로 생각해 볼까?', 'cm'); }
        if (r < 0.7) { const x = R(35, 140); return numQ(`점대칭도형에서 각 ㄱㄴㄷ의 대응각은 각 ㅁㅂㄹ이에요. 각 ㄱㄴㄷ이 ${x}°일 때 각 ㅁㅂㄹ은 몇 도일까요?`, x, [180 - x, x + 10, x - 10, 360 - x], '대칭도형에서 대응각의 크기는 어떠한지 떠올려 봐!', '°'); }
        if (r < 0.85) { const a = R(4, 15), b = R(3, 12); return numQ(`점대칭도형인 평행사변형에서 이웃한 두 변의 길이가 ${a}cm, ${b}cm예요. 이 평행사변형의 둘레는 몇 cm일까요?`, 2 * (a + b), [a + b, a * b, 2 * a + b, 3 * (a + b)], '점대칭도형에서 대응변의 길이는 같아. 마주 보는 변끼리 길이가 같다는 뜻이야!', 'cm'); }
        const b = R(3, 12) * 2; return numQ(`선대칭도형인 이등변삼각형의 대칭축이 밑변과 만나요. 밑변이 ${b}cm일 때 대칭축으로 나누어진 밑변 한쪽의 길이는 몇 cm일까요?`, b / 2, [b, b * 2, b / 2 + 2, b - 1], '대칭축은 밑변의 양 끝 점, 즉 대응점끼리 이은 선분을 똑같이 둘로 나눠!', 'cm');
      }),
    ],
    qs: [
      { q: '정사각형의 대칭축은 모두 몇 개일까요?', ch: ['4개', '2개', '1개', '8개'], a: '4개', h: '가로, 세로로 접는 방법과 대각선으로 접는 방법을 모두 세어 볼까?', tag: '5-math-2-3.axes' },
      { q: '다음 알파벳 중 선대칭도형이면서 점대칭도형인 것은 어느 것일까요?', ch: ['H', 'A', 'S', 'L'], a: 'H', h: '접어서도 겹치고 반 바퀴 돌려서도 겹치는 글자를 찾아봐!', tag: '5-math-2-3.find' },
      { p: '삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 합동이에요. 꼭짓점 ㄱ, ㄴ, ㄷ의 대응점은 차례로 꼭짓점 ㄹ, ㅁ, ㅂ이에요.\n변 ㄱㄴ은 6cm, 변 ㄴㄷ은 8cm, 변 ㄱㄷ은 10cm예요.', q: '변 ㅁㅂ의 길이는 몇 cm일까요?', ch: ['8cm', '6cm', '10cm', '24cm'], a: '8cm', h: '꼭짓점 ㅁ과 ㅂ이 각각 어느 꼭짓점의 대응점인지 찾아보자!', tag: '5-math-2-3.congruent' },
      { q: '점대칭도형에서 돌릴 때 중심이 되는 점을 무엇이라고 할까요?', ch: ['대칭의 중심', '대칭축', '꼭짓점', '대응점'], a: '대칭의 중심', h: '도형을 돌릴 때 움직이지 않고 가운데에 있는 점이야!', tag: '5-math-2-3.facts' },
    ],
    hunt: [
      ['점대칭도형인 알파벳을 든 몬스터를 찾아라!', 'S', ['A', 'T', 'V', 'E']],
      ['정육각형의 대칭축 수를 든 몬스터를 찾아라!', '6개', ['3개', '4개', '12개', '2개']],
      ['선대칭도형인 알파벳을 든 몬스터를 찾아라!', 'A', ['F', 'G', 'J', 'L']],
    ],
    pairs: [['포개면 완전히 겹치는 관계', '합동'], ['선대칭도형을 접는 직선', '대칭축'], ['180° 돌릴 때의 중심', '대칭의 중심'], ['겹치는 점', '대응점'], ['겹치는 변', '대응변'], ['겹치는 각', '대응각']],
    pairRel: '뜻과 이름이 짝꿍',
  });

  /* =====================================================================
     2학기 4단원 · 소수의 곱셈
     ===================================================================== */
  const DEC_H = '소수점은 잠시 잊고 자연수처럼 곱해 봐. 그다음 곱하는 두 수의 소수점 아래 자리 수를 더한 만큼 소수점을 찍으면 돼!';
  // 소수 하나 뽑기: [정수, 소수점 아래 자리 수] — 끝자리가 0이 아니게
  const decUnder1 = () => (Math.random() < 0.6 ? [R(1, 9), 1] : [pick(range(11, 99).filter((x) => x % 10)), 2]);
  const decOver1 = () => (Math.random() < 0.6 ? [pick(range(11, 99).filter((x) => x % 10)), 1] : [pick(range(101, 499).filter((x) => x % 10)), 2]);
  const shifts = (v, p) => [[v, p - 1], [v, p + 1], [v, p + 2]].filter(([, k]) => k >= 0);
  defineUnit('5-math-2-4', {
    title: '소수의 곱셈',
    sc: [
      ['오늘은 소수에 자연수를 곱하고, 소수끼리 곱하는 방법을 배워 볼 거야.', { t: 'title', text: '소수의 곱셈' }],
      ['0.3 곱하기 4는 0.1이 3개씩 4묶음이야. 0.1이 12개니까 1.2가 돼.', { t: 'groups', size: 3, count: 4, e: '⭐', label: '0.1이 12개 = 1.2' }],
      ['소수의 곱셈은 자연수처럼 곱한 다음, 곱하는 두 수의 소수점 아래 자리 수를 더한 만큼 소수점을 찍어. 1.2 곱하기 0.3은 12 곱하기 3인 36에서 소수점 아래 두 자리, 0.36이야.', { t: 'word', text: '1.2 × 0.3 = 0.36', sub: '소수점 아래 1자리 + 1자리 = 2자리' }],
      ['10, 100, 1000을 곱하면 곱하는 수의 0의 개수만큼 소수점이 오른쪽으로 옮겨 가.', { t: 'list', items: ['2.35 × 10 = 23.5', '2.35 × 100 = 235', '2.35 × 1000 = 2350'] }],
      ['0.1이나 0.01을 곱하면 소수점이 왼쪽으로 한 칸, 두 칸 옮겨 가.', { t: 'list', items: ['47 × 0.1 = 4.7', '47 × 0.01 = 0.47'] }],
    ],
    gens: [
      G('5-math-2-4.under1-nat', '(1보다 작은 소수) × (자연수)', () => {
        const [x, p] = decUnder1(), n = R(2, 9), v = x * n;
        return decQ(`${ds(x, p)} × ${n} = ?`, v, p, [...shifts(v, p), [v + n, p], [x + n, p]], DEC_H);
      }, { diff: 1 }),
      G('5-math-2-4.over1-nat', '(1보다 큰 소수) × (자연수)', () => {
        const [x, p] = decOver1(), n = R(2, 9), v = x * n;
        return decQ(`${ds(x, p)} × ${n} = ?`, v, p, [...shifts(v, p), [v + 10 ** p, p], [v - n, p]], DEC_H);
      }),
      G('5-math-2-4.nat-dec', '(자연수) × (소수)', () => {
        const [x, p] = Math.random() < 0.5 ? decUnder1() : decOver1(), n = R(2, 25), v = x * n;
        return decQ(`${n} × ${ds(x, p)} = ?`, v, p, [...shifts(v, p), [v + n, p], [x + n, p]], '자연수와 소수점을 뺀 수를 곱한 다음, 소수의 소수점 아래 자리 수만큼 소수점을 찍어 볼까?');
      }),
      G('5-math-2-4.dec-dec', '(소수) × (소수)', () => {
        const [x, p1] = Math.random() < 0.5 ? [R(2, 9), 1] : [pick(range(11, 49).filter((t) => t % 10)), 1];
        const [y, p2] = Math.random() < 0.6 ? [R(2, 9), 1] : [pick(range(11, 99).filter((t) => t % 10)), Math.random() < 0.5 ? 1 : 2];
        const v = x * y, p = p1 + p2;
        return decQ(`${ds(x, p1)} × ${ds(y, p2)} = ?`, v, p, [...shifts(v, p), [v, p1], [x + y, p], [v + 1, p]], DEC_H);
      }),
      G('5-math-2-4.point', '곱의 소수점 위치', () => {
        const r = Math.random();
        if (r < 0.35) { const x = pick(range(101, 999).filter((t) => t % 10)), k = R(1, 3), m = 10 ** k; return decQ(`${ds(x, 2)} × ${m} = ?`, x * m, 2, [1, 2, 3].filter((j) => j !== k).map((j) => [x * 10 ** j, 2]).concat([[x, 3], [x, 1]]), '곱하는 수에 0이 몇 개 있는지 세어 봐. 그만큼 소수점이 오른쪽으로 옮겨 가!'); }
        if (r < 0.6) { const n = pick(range(12, 999).filter((t) => t % 10)), k = R(1, 2); return decQ(`${n} × ${ds(1, k)} = ?`, n, k, [[n, k === 1 ? 2 : 1], [n, 3], [n * 10, 0]], '0.1을 곱하면 소수점이 왼쪽으로 한 칸, 0.01을 곱하면 두 칸 옮겨 가!'); }
        const A = pick(range(12, 99).filter((t) => t % 10)), B = pick(range(12, 99).filter((t) => t % 10)), C = A * B;
        let p1, p2; do { p1 = R(0, 2); p2 = R(0, 2); } while (p1 + p2 === 0);
        return decQ(`${A} × ${B} = ${C}일 때, ${ds(A, p1)} × ${ds(B, p2)}의 값은 얼마일까요?`, C, p1 + p2, [...shifts(C, p1 + p2), [C, p1], [C, p2]], '곱하는 두 수의 소수점 아래 자리 수를 더한 만큼 곱의 소수점 아래 자리가 생겨!');
      }),
      G('5-math-2-4.word', '소수의 곱셈 활용', () => {
        const r = Math.random();
        if (r < 0.25) { const H = R(120, 150), f = pick([11, 12, 13]), v = H * f; return decQ(`민수의 키는 ${H}cm이고, 아버지의 키는 민수 키의 ${ds(f, 1)}배예요. 아버지의 키는 몇 cm일까요?`, v, 1, [[v, 0], [v, 2], [H + f, 1], [v + 10, 1]], '몇 배라고 했으니 곱셈으로 구해 보자. 소수점 위치에 조심해!', 'cm'); }
        if (r < 0.5) { const x = pick(range(11, 199).filter((t) => t % 10)), n = R(3, 9), v = x * n; return decQ(`리본 한 개를 만드는 데 끈이 ${ds(x, 1)}cm 필요해요. 리본 ${n}개를 만들려면 끈은 모두 몇 cm 필요할까요?`, v, 1, [...shifts(v, 1), [x + n, 1]], '같은 길이가 여러 번 필요하니 곱셈으로 구해 볼까?', 'cm'); }
        if (r < 0.75) { const a = pick(range(11, 99).filter((t) => t % 10)), b = pick(range(11, 59).filter((t) => t % 10)), v = a * b; return decQ(`가로 ${ds(a, 1)}cm, 세로 ${ds(b, 1)}cm인 직사각형의 넓이는 몇 cm²일까요?`, v, 2, [...shifts(v, 2), [2 * (a + b), 1], [v + 1, 2]], '직사각형의 넓이는 가로 × 세로야. 소수점 아래 자리 수를 잘 세어 봐!', 'cm²'); }
        const x = pick(range(11, 99).filter((t) => t % 10)), v = x * 4; return decQ(`한 변의 길이가 ${ds(x, 1)}cm인 정사각형의 둘레는 몇 cm일까요?`, v, 1, [...shifts(v, 1), [x * x, 2], [x + 4, 1]], '정사각형은 네 변의 길이가 모두 같아. 한 변을 몇 번 더하면 될까?', 'cm');
      }),
    ],
    qs: [
      { q: '0.6 × 7 = ?', ch: ['4.2', '42', '0.42', '13'], a: '4.2', h: '6 × 7을 먼저 계산하고, 소수점 아래 자리 수만큼 소수점을 찍어 볼까?', tag: '5-math-2-4.under1-nat' },
      { q: '1.5 × 2.4 = ?', ch: ['3.6', '36', '0.36', '3.06'], a: '3.6', h: '15 × 24를 먼저 계산해 봐. 소수점 아래 자리 수를 모두 더하면 몇 자리일까?', tag: '5-math-2-4.dec-dec' },
      { q: '3.14 × 100 = ?', ch: ['314', '31.4', '3140', '0.0314'], a: '314', h: '100에는 0이 두 개 있어. 소수점을 오른쪽으로 몇 칸 옮기면 될까?', tag: '5-math-2-4.point' },
      { q: '25 × 0.4 = ?', ch: ['10', '1', '100', '0.1'], a: '10', h: '25 × 4를 먼저 계산하고, 소수점 아래 한 자리만큼 소수점을 찍어 볼까?', tag: '5-math-2-4.nat-dec' },
    ],
    hunt: [
      ['0.2 × 3의 값을 든 몬스터를 찾아라!', '0.6', ['6', '0.06', '5', '2.3']],
      ['0.5 × 0.5의 값을 든 몬스터를 찾아라!', '0.25', ['2.5', '0.025', '1', '25']],
      ['4.7 × 10의 값을 든 몬스터를 찾아라!', '47', ['470', '0.47', '4.7', '14.7']],
    ],
    pairs: [['0.3 × 2', '0.6'], ['1.2 × 3', '3.6'], ['0.4 × 0.5', '0.2'], ['2.5 × 4', '10'], ['0.7 × 10', '7'], ['5 × 0.01', '0.05']],
    pairRel: '식과 계산 결과가 짝꿍',
  });

  /* =====================================================================
     2학기 5단원 · 직육면체
     ===================================================================== */
  const CUBOID_COUNT = [
    ['직육면체의 면은 모두 몇 개일까요?', 6, '개', '상자를 들고 위, 아래, 앞, 뒤, 양옆을 하나씩 짚으며 세어 볼까?'],
    ['직육면체의 모서리는 모두 몇 개일까요?', 12, '개', '면과 면이 만나는 선분이야. 위쪽, 아래쪽, 옆쪽으로 나누어 세어 봐!'],
    ['직육면체의 꼭짓점은 모두 몇 개일까요?', 8, '개', '모서리와 모서리가 만나는 점이야. 위쪽과 아래쪽으로 나누어 세어 볼까?'],
    ['정육면체의 면은 모두 몇 개일까요?', 6, '개', '주사위를 떠올리며 위, 아래, 앞, 뒤, 양옆을 하나씩 세어 봐!'],
    ['정육면체의 모서리는 모두 몇 개일까요?', 12, '개', '정육면체도 직육면체야. 위쪽, 아래쪽, 옆쪽 모서리로 나누어 세어 봐!'],
    ['정육면체의 꼭짓점은 모두 몇 개일까요?', 8, '개', '주사위의 뾰족한 점을 위쪽과 아래쪽으로 나누어 세어 볼까?'],
    ['직육면체의 겨냥도에서 보이는 면은 몇 개일까요?', 3, '개', '상자를 비스듬히 위에서 내려다볼 때 보이는 면을 떠올려 봐!'],
    ['직육면체의 겨냥도에서 보이지 않는 면은 몇 개일까요?', 3, '개', '전체 면의 수에서 보이는 면의 수를 빼 볼까?'],
    ['직육면체의 겨냥도에서 보이는 모서리는 몇 개일까요?', 9, '개', '겨냥도에서 실선으로 그린 모서리를 세어 보자!'],
    ['직육면체의 겨냥도에서 보이지 않는 모서리는 몇 개일까요?', 3, '개', '겨냥도에서 점선으로 그린 모서리를 세어 보자!'],
    ['직육면체의 겨냥도에서 보이는 꼭짓점은 몇 개일까요?', 7, '개', '전체 꼭짓점 가운데 뒤쪽 아래에 숨은 꼭짓점을 빼고 세어 봐!'],
    ['직육면체의 겨냥도에서 보이지 않는 꼭짓점은 몇 개일까요?', 1, '개', '점선 세 개가 모이는 곳을 찾아봐!'],
    ['직육면체에서 서로 평행한 면은 모두 몇 쌍일까요?', 3, '쌍', '위와 아래, 앞과 뒤처럼 마주 보는 면끼리 짝을 지어 볼까?'],
    ['직육면체에서 한 면과 수직인 면은 몇 개일까요?', 4, '개', '한 면을 바닥에 놓고, 바닥과 맞닿아 서 있는 면을 세어 봐!'],
    ['직육면체에서 한 꼭짓점에서 만나는 면은 몇 개일까요?', 3, '개', '상자의 한 모퉁이를 손가락으로 짚고 그 둘레의 면을 세어 볼까?'],
    ['직육면체에서 한 꼭짓점에서 만나는 모서리는 몇 개일까요?', 3, '개', '상자의 한 모퉁이에서 뻗어 나가는 선분을 세어 볼까?'],
    ['직육면체에서 한 모서리에서 만나는 면은 몇 개일까요?', 2, '개', '책상 모서리를 떠올려 봐. 모서리 양쪽에 붙은 면을 세어 볼까?'],
    ['정육면체의 전개도는 정사각형 몇 개로 이루어져 있을까요?', 6, '개', '정육면체의 면의 수와 전개도의 조각 수는 어떤 관계일까?'],
  ];
  const CUBOID_FACTS = [
    ['직육면체의 면은 어떤 모양일까요?', '직사각형', ['원', '정삼각형', '사다리꼴'], '상자의 면 하나를 떠올려 봐. 네 각이 모두 직각이야!'],
    ['정육면체의 면은 어떤 모양일까요?', '정사각형', ['원', '정삼각형', '정오각형'], '주사위의 면을 떠올려 봐. 네 변의 길이가 모두 같아!'],
    ['직사각형 6개로 둘러싸인 도형을 무엇이라고 할까요?', '직육면체', ['직사각형', '정육각형', '원기둥'], '면이 6개이고 면의 모양이 직사각형인 입체도형의 이름을 떠올려 봐!'],
    ['정사각형 6개로 둘러싸인 도형을 무엇이라고 할까요?', '정육면체', ['정사각형', '정육각형', '원기둥'], '주사위처럼 모든 면이 똑같은 입체도형의 이름을 떠올려 봐!'],
    ['직육면체의 모양을 잘 알 수 있도록 나타낸 그림을 무엇이라고 할까요?', '겨냥도', ['전개도', '설계도', '평면도'], '보이는 모서리는 실선, 보이지 않는 모서리는 점선으로 그린 그림이야!'],
    ['직육면체의 모서리를 잘라서 펼친 그림을 무엇이라고 할까요?', '전개도', ['겨냥도', '설계도', '지도'], '상자를 잘라서 납작하게 펼쳐 놓은 모습을 떠올려 봐!'],
    ['겨냥도에서 보이지 않는 모서리는 어떤 선으로 그릴까요?', '점선', ['실선', '물결선', '굵은 선'], '숨어 있는 모서리는 끊어진 선으로 살짝 나타내!'],
    ['겨냥도에서 보이는 모서리는 어떤 선으로 그릴까요?', '실선', ['점선', '물결선', '굵은 점선'], '눈에 보이는 모서리는 끊김 없이 그려!'],
    ['전개도에서 잘린 모서리는 어떤 선으로 그릴까요?', '실선', ['점선', '물결선', '굵은 점선'], '가위로 자른 곳은 끊김 없는 선으로 나타내!'],
    ['전개도에서 잘리지 않은 모서리는 어떤 선으로 그릴까요?', '점선', ['실선', '물결선', '굵은 선'], '접는 곳은 끊어진 선으로 나타내!'],
    ['직육면체에서 서로 평행한 두 면을 무엇이라고 할까요?', '밑면', ['옆면', '꼭짓점', '모서리'], '직육면체를 놓았을 때 바닥이 되는 면과 그 맞은편 면의 이름을 떠올려 봐!'],
    ['직육면체에서 밑면과 수직인 면을 무엇이라고 할까요?', '옆면', ['밑면', '꼭짓점', '대각선'], '밑면을 바닥에 놓았을 때 둘레에 서 있는 면이야!'],
    ['정육면체는 직육면체라고 할 수 있을까요?', '할 수 있어요', ['할 수 없어요', '면의 수가 달라서 안 돼요', '모서리 수가 달라서 안 돼요'], '정사각형은 직사각형이라고 할 수 있었지? 그 관계를 떠올려 봐!'],
    ['직육면체는 항상 정육면체라고 할 수 있을까요?', '항상 그렇지는 않아요', ['항상 그래요', '면의 수가 같아서 그래요', '꼭짓점 수가 같아서 그래요'], '직사각형이 모두 정사각형인지 떠올려 봐!'],
  ];
  defineUnit('5-math-2-5', {
    title: '직육면체',
    sc: [
      ['오늘은 상자 모양인 직육면체와 주사위 모양인 정육면체를 알아볼 거야.', { t: 'title', text: '직육면체 📦' }],
      ['직사각형 6개로 둘러싸인 도형을 직육면체, 정사각형 6개로 둘러싸인 도형을 정육면체라고 해. 정육면체도 직육면체란다.', { t: 'list', items: ['직육면체: 직사각형 6개', '정육면체: 정사각형 6개', '정육면체는 직육면체예요'] }],
      ['면과 면이 만나는 선분은 모서리, 모서리와 모서리가 만나는 점은 꼭짓점이야. 직육면체는 면 6개, 모서리 12개, 꼭짓점 8개!', { t: 'list', items: ['면 6개', '모서리 12개', '꼭짓점 8개'] }],
      ['직육면체의 모양을 잘 알 수 있게 그린 그림이 겨냥도야. 보이는 모서리는 실선, 보이지 않는 모서리는 점선으로 그려.', { t: 'word', text: '겨냥도', sub: '보이는 모서리 실선 · 보이지 않는 모서리 점선' }],
      ['마주 보는 두 면은 서로 평행하고, 이 두 면을 밑면이라고 해. 밑면과 수직인 면은 옆면이야. 모서리를 잘라 펼친 그림은 전개도란다.', { t: 'list', items: ['평행한 면 3쌍', '한 면과 수직인 면 4개', '전개도: 모서리를 잘라 펼친 그림'] }],
    ],
    gens: [
      G('5-math-2-5.count', '면·모서리·꼭짓점의 수', () => {
        const [q, n, unit, h] = pick(CUBOID_COUNT);
        return numQ(q, n, [1, 2, 3, 4, 6, 8, 9, 12].filter((x) => x !== n), h, unit);
      }, { diff: 1 }),
      G('5-math-2-5.facts', '직육면체의 뜻과 겨냥도·전개도', () => { const [q, a, wr, h] = pick(CUBOID_FACTS); return mc(q, a, wr, h); }, { diff: 1 }),
      G('5-math-2-5.edges', '모서리의 길이', () => {
        const r = Math.random();
        if (r < 0.4) { let a, b, c; do { a = R(2, 15); b = R(2, 15); c = R(2, 15); } while (new Set([a, b, c]).size < 3); const s = a + b + c; return numQ(`가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체의 모든 모서리 길이의 합은 몇 cm일까요?`, 4 * s, [s, 2 * s, 3 * s, 4 * s + a], '직육면체에는 길이가 같은 모서리가 몇 개씩 있는지 떠올려 봐. 가로, 세로, 높이가 각각 몇 번씩 있을까?', 'cm'); }
        if (r < 0.65) { const a = R(2, 15); return numQ(`한 모서리의 길이가 ${a}cm인 정육면체의 모든 모서리 길이의 합은 몇 cm일까요?`, 12 * a, [6 * a, 8 * a, 4 * a, a * a], '정육면체는 모든 모서리의 길이가 같아. 모서리가 모두 몇 개인지 떠올려 봐!', 'cm'); }
        if (r < 0.85) { const a = R(2, 15); return numQ(`모든 모서리 길이의 합이 ${12 * a}cm인 정육면체의 한 모서리는 몇 cm일까요?`, a, [a * 2, a + 1, a - 1, a * 3], '정육면체의 모서리는 모두 길이가 같아. 모서리의 수로 똑같이 나누어 볼까?', 'cm'); }
        let a, b, c; do { a = R(2, 15); b = R(2, 15); c = R(2, 15); } while (new Set([a, b, c]).size < 3);
        return numQ(`가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체에서 길이가 ${pick([a, b, c])}cm인 모서리는 모두 몇 개일까요?`, 4, [2, 3, 6, 8, 12], '상자에서 가로 방향 모서리만 손가락으로 짚어 보면 몇 개일까? 세로, 높이도 마찬가지야!', '개');
      }),
      G('5-math-2-5.dice', '평행한 면과 수직인 면', () => {
        const n = R(1, 6), opp = 7 - n, perp = range(1, 6).filter((x) => x !== n && x !== opp), r = Math.random(), p = '주사위는 서로 평행한 두 면의 눈의 수를 더하면 7이 돼요.';
        if (r < 0.45) return Q(`주사위에서 ${n}의 눈이 그려진 면과 평행한 면의 눈의 수는 얼마일까요?`, [opp, ...pickN(perp, 3)].map(String), String(opp), '평행한 두 면은 서로 마주 보고 있어. 두 눈의 수를 더하면 얼마가 되는지 지문에서 찾아봐!', { p });
        if (r < 0.8) return Q(`다음 중 주사위에서 ${n}의 눈이 그려진 면과 수직인 면의 눈의 수가 아닌 것은 어느 것일까요?`, [opp, ...pickN(perp, 3)].map(String), String(opp), '한 면과 수직인 면은 그 면과 마주 보는 면을 뺀 나머지 면이야. 마주 보는 면부터 찾아볼까?', { p });
        return numQ(`주사위에서 ${n}의 눈이 그려진 면과 수직인 면의 눈의 수를 모두 더하면 얼마일까요?`, 14, [21 - n, 21, 15, 13], '수직인 면은 네 개야. 전체 눈의 합에서 그 면과 마주 보는 면을 빼고 생각해 볼까?', '', { p });
      }),
      G('5-math-2-5.faces', '직육면체의 면 알아보기', () => {
        let a, b, c; do { a = R(2, 12); b = R(2, 12); c = R(2, 12); } while (new Set([a, b, c]).size < 3);
        const p = `가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체가 있어요.`, rect = (x, y) => `가로 ${x}cm, 세로 ${y}cm`;
        if (Math.random() < 0.5) {
          const faces = [[a, b], [b, c], [a, c]], d = pick(range(2, 13).filter((x) => ![a, b, c].includes(x))), bad = pick([[a, d], [d, c], [a, a], [b, b], [c, c]]);
          return Q('다음 중 이 직육면체의 면이 될 수 없는 것은 어느 것일까요?', [rect(...bad), ...faces.map(([x, y]) => rect(x, y))], rect(...bad), '직육면체의 면은 가로와 세로, 세로와 높이, 가로와 높이로 만들어져. 두 길이가 모두 맞는지 확인해 봐!', { p });
        }
        const areas = [a * b, b * c, a * c], ans = Math.max(...areas);
        return numQ('이 직육면체에서 가장 넓은 면의 넓이는 몇 cm²일까요?', ans, [...areas, a * b * c, a + b + c], '직육면체의 면은 세 종류야. 세 가지 면의 넓이를 각각 구해서 견주어 볼까?', 'cm²', { p });
      }),
    ],
    qs: [
      { q: '직육면체의 모서리는 모두 몇 개일까요?', ch: ['12개', '8개', '6개', '9개'], a: '12개', h: '위쪽, 아래쪽, 옆쪽 모서리로 나누어 세어 볼까?', tag: '5-math-2-5.count' },
      { p: '주사위는 서로 평행한 두 면의 눈의 수를 더하면 7이 돼요.', q: '주사위에서 2의 눈이 그려진 면과 평행한 면의 눈의 수는 얼마일까요?', ch: ['5', '4', '6', '1'], a: '5', h: '평행한 두 면의 눈의 합이 얼마인지 지문에서 찾아 계산해 봐!', tag: '5-math-2-5.dice' },
      { q: '정육면체는 직육면체라고 할 수 있을까요?', ch: ['할 수 있어요', '할 수 없어요', '면의 수가 달라서 안 돼요', '모서리 수가 달라서 안 돼요'], a: '할 수 있어요', h: '정사각형은 직사각형이라고 할 수 있었지? 그 관계를 떠올려 봐!', tag: '5-math-2-5.facts' },
      { q: '가로 5cm, 세로 3cm, 높이 2cm인 직육면체의 모든 모서리 길이의 합은 몇 cm일까요?', ch: ['40cm', '10cm', '20cm', '30cm'], a: '40cm', h: '가로, 세로, 높이와 길이가 같은 모서리가 각각 몇 개씩 있는지 세어 볼까?', tag: '5-math-2-5.edges' },
    ],
    hunt: [
      ['직육면체의 꼭짓점 수를 든 몬스터를 찾아라!', '8개', ['6개', '12개', '4개', '9개']],
      ['겨냥도에서 보이지 않는 모서리를 그리는 선을 찾아라!', '점선', ['실선', '물결선', '굵은 선']],
      ['정육면체의 면 모양을 든 몬스터를 찾아라!', '정사각형', ['원', '정삼각형', '정오각형']],
    ],
    pairs: [['직육면체의 면', '6개'], ['직육면체의 모서리', '12개'], ['직육면체의 꼭짓점', '8개'], ['평행한 면', '3쌍'], ['한 면과 수직인 면', '4개'], ['겨냥도에서 보이는 모서리', '9개']],
    pairRel: '직육면체의 부분과 그 수가 짝꿍',
  });

  /* =====================================================================
     2학기 6단원 · 평균과 가능성
     ===================================================================== */
  const AVG_CTX = [['줄넘기 기록', '번', [10, 40]], ['읽은 책의 수', '권', [3, 15]], ['수학 점수', '점', [60, 95]], ['턱걸이 기록', '번', [3, 15]], ['하루 운동 시간', '분', [20, 60]]];
  const WHO = ['지호네 모둠 친구들', '서윤이네 모둠 친구들', '민준이네 모둠 친구들', '하린이네 모둠 친구들'];
  // 평균이 avg 인 자연수 cnt 개 만들기
  const avgList = (cnt, avg, spread, lo = 1) => { let nums; do { nums = Array.from({ length: cnt - 1 }, () => avg + R(-spread, spread)); nums.push(avg * cnt - nums.reduce((s, x) => s + x, 0)); } while (nums.some((x) => x < lo) || Math.abs(nums[cnt - 1] - avg) > spread * 2); return nums; };
  const CHANCE = ['불가능하다', '~아닐 것 같다', '반반이다', '~일 것 같다', '확실하다'];
  const chanceOf = (num, den) => (num === 0 ? CHANCE[0] : num === den ? CHANCE[4] : num * 2 === den ? CHANCE[2] : num * 2 < den ? CHANCE[1] : CHANCE[3]);
  const DICE_CONDS = () => { const k = R(1, 6); return pick([[`${k}보다 큰 눈`, 6 - k], [`${k}보다 작은 눈`, k - 1], ['짝수의 눈', 3], ['홀수의 눈', 3], [`${k} 이하의 눈`, k], ['7의 눈', 0], ['6 이하의 눈', 6], [`${k}의 눈`, 1]]); };
  const CARD_CONDS = [['짝수', 5], ['11', 0], ['10 이하의 수', 10], ['3의 배수', 3], ['2 이상의 수', 9], ['5보다 큰 수', 5], ['8보다 큰 수', 2], ['1보다 큰 수', 9]];
  const chanceEvent = () => {
    const r = Math.random();
    if (r < 0.4) { const [c, num] = DICE_CONDS(); return [`주사위를 한 번 굴릴 때 ${c}이 나올 가능성`, num, 6]; }
    if (r < 0.7) { const red = R(0, 5), blue = R(0, 5) + (red ? 0 : 1), col = pick(['빨간', '파란', '노란']), num = col === '빨간' ? red : col === '파란' ? blue : 0; return [`빨간 구슬 ${red}개와 파란 구슬 ${blue}개가 든 주머니에서 구슬 1개를 꺼낼 때 ${col} 구슬이 나올 가능성`, num, red + blue]; }
    if (r < 0.8) return ['동전 한 개를 던질 때 그림 면이 나올 가능성', 1, 2];
    const [c, num] = pick(CARD_CONDS); return [`1부터 10까지의 수 카드 10장 중 1장을 뽑을 때 ${c}${/^\d+$/.test(c) ? nj(c, '이', '가') : kj(c, '이', '가')} 나올 가능성`, num, 10];
  };
  const NUM_EVENTS = () => pick([
    ['주사위를 한 번 굴릴 때 7의 눈이 나올 가능성', '0'], ['주사위를 한 번 굴릴 때 6 이하의 눈이 나올 가능성', '1'], ['주사위를 한 번 굴릴 때 짝수의 눈이 나올 가능성', '1/2'],
    ['주사위를 한 번 굴릴 때 홀수의 눈이 나올 가능성', '1/2'], ['주사위를 한 번 굴릴 때 3보다 큰 눈이 나올 가능성', '1/2'], ['동전 한 개를 던질 때 숫자 면이 나올 가능성', '1/2'],
    ['흰 바둑돌만 4개 든 주머니에서 바둑돌 1개를 꺼낼 때 검은 바둑돌이 나올 가능성', '0'], ['흰 바둑돌만 4개 든 주머니에서 바둑돌 1개를 꺼낼 때 흰 바둑돌이 나올 가능성', '1'],
    ['흰 바둑돌 3개와 검은 바둑돌 3개가 든 주머니에서 1개를 꺼낼 때 흰 바둑돌이 나올 가능성', '1/2'], ['1부터 10까지의 수 카드 중 1장을 뽑을 때 11이 나올 가능성', '0'],
    ['1부터 10까지의 수 카드 중 1장을 뽑을 때 10 이하의 수가 나올 가능성', '1'], ['1부터 10까지의 수 카드 중 1장을 뽑을 때 짝수가 나올 가능성', '1/2'],
  ]);
  defineUnit('5-math-2-6', {
    title: '평균과 가능성',
    sc: [
      ['오늘은 자료를 대표하는 값인 평균과, 어떤 일이 일어날 가능성을 알아볼 거야.', { t: 'title', text: '평균과 가능성' }],
      ['자료의 값을 모두 더해 자료의 수로 나눈 값을 평균이라고 해. 평균은 자료 전체를 대표하는 값이야.', { t: 'word', text: '평균 = 자료 값의 합 ÷ 자료의 수', sub: '자료를 대표하는 값' }],
      ['4, 6, 8의 평균은 세 수를 더한 18을 3으로 나눈 6이야. 높은 곳을 덜어 낮은 곳을 채워 고르게 만든 값이라고 생각해도 좋아.', { t: 'list', items: ['4 + 6 + 8 = 18', '18 ÷ 3 = 6', '평균은 6'] }],
      ['가능성은 어떤 일이 일어나기를 기대할 수 있는 정도야. 불가능하다, 아닐 것 같다, 반반이다, 일 것 같다, 확실하다로 말할 수 있어.', { t: 'list', items: ['불가능하다', '~아닐 것 같다', '반반이다', '~일 것 같다', '확실하다'] }],
      ['가능성을 수로 나타내면 불가능하다는 0, 반반이다는 1/2, 확실하다는 1이야.', { t: 'list', items: ['불가능하다 0', '반반이다 1/2', '확실하다 1'] }],
    ],
    gens: [
      G('5-math-2-6.average', '평균 구하기', () => {
        const [ctx, unit, [lo, hi]] = pick(AVG_CTX), cnt = R(3, 5), avg = R(lo + 3, hi - 3), nums = avgList(cnt, avg, Math.max(2, Math.floor((hi - lo) / 4)), 1), sum = avg * cnt;
        return numQ(`${pick(WHO)}의 ${ctx}${kj(ctx, '은', '는')} ${nums.map((x) => `${x}${unit}`).join(', ')}${kj(unit, '이에요', '예요')}. 평균은 몇 ${unit}일까요?`, avg, [sum, avg + 1, avg - 1, avg + 2, Math.max(...nums)], '평균은 모두 더한 값을 자료의 수로 똑같이 나눈 거야. 먼저 모두 더하고, 몇 명인지 세어 볼까?', unit);
      }, { diff: 1 }),
      G('5-math-2-6.missing', '평균으로 모르는 값 구하기', () => {
        const [label, unit, verb, [lo, hi]] = pick([['줄넘기 기록', '번', '기록해야', [15, 40]], ['수학 시험 점수', '점', '받아야', [60, 95]], ['달리기 연습 시간', '분', '연습해야', [10, 40]]]);
        const n = R(3, 5), avg = R(lo + 4, hi - 4), nums = avgList(n, avg, 6, lo), ans = nums[n - 1], known = nums.slice(0, n - 1);
        const p = `${label}: ${known.map((x, i) => `${i + 1}회 ${x}${unit}`).join(', ')}`;
        return numQ(`${n}회까지의 평균이 ${avg}${unit}${kj(unit, '이', '가')} 되려면 ${n}회에는 몇 ${unit}${kj(unit, '을', '를')} ${verb} 할까요?`, ans, [avg, ans + 1, ans - 1, avg * n - ans, ans + 2], '평균에 횟수를 곱하면 모두 더한 값이 나와. 거기에서 지금까지의 기록을 빼 볼까?', unit, { p });
      }),
      G('5-math-2-6.compare', '평균 비교하기', () => {
        let A, B, a1, a2; do { a1 = R(5, 12); a2 = R(5, 12); A = avgList(3, a1, 3); B = avgList(4, a2, 3); } while (a1 === a2);
        const ans = a1 > a2 ? '해님 모둠' : '달님 모둠';
        const p = `모둠 친구들이 읽은 책의 수\n해님 모둠(3명): ${A.map((x) => `${x}권`).join(', ')}\n달님 모둠(4명): ${B.map((x) => `${x}권`).join(', ')}`;
        return Q('한 사람이 읽은 책의 수의 평균이 더 많은 모둠은 어느 모둠일까요?', ['해님 모둠', '달님 모둠', '두 모둠이 같아요', '알 수 없어요'], ans, '모둠 사람 수가 달라서 합계만으로는 견줄 수 없어. 모둠마다 평균을 구해서 견주어 볼까?', { p });
      }),
      G('5-math-2-6.chance-word', '가능성을 말로 나타내기', () => {
        const [ev, num, den] = chanceEvent(), ans = chanceOf(num, den);
        return mc(`${ev}을 말로 나타내면 어느 것일까요?`, ans, CHANCE, '일어날 수 있는 경우가 전체 경우 중 몇 가지인지 세어 봐. 하나도 없는지, 모두인지, 절반인지 견주어 볼까?');
      }),
      G('5-math-2-6.chance-num', '가능성을 수로 나타내기', () => {
        const [ev, ans] = NUM_EVENTS();
        return Q(`${ev}을 수로 나타내면 얼마일까요?`, ['0', '1/2', '1', '1/4'], ans, '반드시 일어나는 일, 절대 일어나지 않는 일, 일어날 가능성이 반반인 일을 수로 어떻게 나타냈는지 떠올려 봐!');
      }),
      G('5-math-2-6.apply', '평균 활용', () => {
        const r = Math.random();
        if (r < 0.35) { const a = R(8, 30), d = R(3, 9); return numQ(`하루에 평균 ${a}쪽씩 책을 읽으면 ${d}일 동안 모두 몇 쪽을 읽을까요?`, a * d, [a + d, a * (d + 1), a * (d - 1), a * d + 10], '평균은 날마다 똑같이 읽는다고 생각한 양이야. 며칠 동안 읽는지 곱해 볼까?', '쪽'); }
        if (r < 0.6) { const n = R(3, 6), avg = R(125, 150); return numQ(`어린이 ${n}명의 키의 평균이 ${avg}cm예요. ${n}명의 키를 모두 더하면 몇 cm일까요?`, avg * n, [avg + n, avg * (n + 1), avg * (n - 1)], '평균 = 합 ÷ 자료의 수야. 거꾸로 생각하면 합은 어떻게 구할까?', 'cm'); }
        const names = pickN(['지우', '도윤', '하은', '서준', '예린', '시우'], R(4, 5)), avg = R(15, 30), vals = avgList(names.length, avg, 6), k = vals.filter((v) => v > avg).length;
        const p = `줄넘기 기록\n${names.map((nm, i) => `${nm} ${vals[i]}번`).join(', ')}`;
        return numQ('줄넘기 기록이 평균보다 많은 학생은 몇 명일까요?', k, [k + 1, k - 1, names.length - k, names.length], '먼저 기록의 평균을 구해 봐. 그다음 평균보다 많은 학생을 하나씩 세어 볼까?', '명', { p });
      }),
    ],
    qs: [
      { q: '4, 6, 8, 10의 평균은 얼마일까요?', ch: ['7', '28', '6', '8'], a: '7', h: '네 수를 모두 더한 다음, 수가 몇 개인지 세어서 나누어 볼까?', tag: '5-math-2-6.average' },
      { q: '동전 한 개를 던질 때 숫자 면이 나올 가능성을 수로 나타내면 얼마일까요?', ch: ['1/2', '0', '1', '1/4'], a: '1/2', h: '동전에는 면이 두 개 있어. 둘 중 하나가 나올 가능성은 어느 정도일까?', tag: '5-math-2-6.chance-num' },
      { q: '주사위를 한 번 굴릴 때 7의 눈이 나올 가능성을 말로 나타내면 어느 것일까요?', ch: ['불가능하다', '반반이다', '확실하다', '~일 것 같다'], a: '불가능하다', h: '주사위의 눈에는 어떤 수들이 있는지 떠올려 봐!', tag: '5-math-2-6.chance-word' },
      { q: '평균을 구하는 방법으로 알맞은 것은 무엇일까요?', ch: ['자료 값의 합을 자료의 수로 나눠요', '가장 큰 값과 가장 작은 값을 더해요', '가장 많이 나온 값을 골라요', '자료의 수에 2를 곱해요'], a: '자료 값의 합을 자료의 수로 나눠요', h: '평균은 모두를 고르게 나눈 값이야. 모두 더한 다음 어떻게 할까?', tag: '5-math-2-6.average' },
    ],
    hunt: [
      ['2, 4, 6의 평균을 든 몬스터를 찾아라!', '4', ['12', '3', '6', '2']],
      ['확실한 일의 가능성을 수로 나타낸 것을 찾아라!', '1', ['0', '1/2', '1/4']],
      ['동전 그림 면이 나올 가능성을 찾아라!', '반반이다', ['확실하다', '불가능하다', '~일 것 같다']],
    ],
    pairs: [['불가능하다', '0'], ['반반이다', '1/2'], ['확실하다', '1'], ['1, 3, 5의 평균', '3'], ['10, 20의 평균', '15'], ['2, 3, 4, 7의 평균', '4']],
    pairRel: '가능성 · 평균과 그 값이 짝꿍',
  });
})();

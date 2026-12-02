// 명세서 읽기 테스트 (명세서 7장). 실제 명세서와 같은 '모양'으로 만든 가짜 숫자 예시만 쓴다.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const St = require('../js/statement.js');
const Calc = require('../js/calc.js');

// 현대카드 모양: HTML 표, 날짜 'YYYY년 MM월 DD일', 할부/회차 '10/3', 닫는 태그에 공백(</td >)
const HYUNDAI = `<html><body><table>
<tr><td colspan="10">2026년 11월 이용대금명세서</td></tr>
<tr><td>결제 상세내역</td></tr>
<tr><th>이용일</th><th>이용카드</th><th>이용가맹점</th><th>이용금액</th><th>할부/회차</th><th>적립/할인율(%)</th><th>예상적립/할인</th><th>결제원금</th><th>결제후잔액</th><th>수수료(이자)</th></tr>
<tr><td>2026년 10월 05일</td><td>본인 TEST 1</td><td>동네마트</td ><td>12,000</td><td> </td><td>1%</td><td>0</td><td>12,000</td><td>0</td><td>0</td></tr>
<tr><td>2026년 10월 06일</td><td>본인 TEST 1</td><td>(주)빵집</td ><td>5,000</td><td> </td><td>1%</td><td>0</td><td>4,500</td><td>0</td><td>0</td></tr>
<tr><td>2026년 10월 07일</td><td>본인 TEST 1</td><td>쿠폰사용</td ><td>3,000</td><td> </td><td>0%</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>2026년 08월 20일</td><td>본인 TEST 2</td><td>전자상가</td ><td>300,000</td><td>3/3</td><td>0%</td><td>0</td><td>100,000</td><td>0</td><td>1,200</td></tr>
<tr><td>-</td><td></td><td>총 합계 4 건</td><td></td><td></td><td></td><td></td><td>116,500</td><td>0</td><td>1,200</td></tr>
</table></body></html>`;

// 신한카드 모양: 머리글 두 줄(rowspan), 날짜 'YYYY.MM.DD', 연회비 줄은 날짜 없음
const SHINHAN = `<html><table><tr><td>2026년11월 이용대금명세서(신용카드)</td></tr></table>
<table><tr><td>4. 이용내역</td></tr>
<tr><th rowspan="2">이용일</th><th rowspan="2">이용카드</th><th rowspan="2">이용가맹점</th><th rowspan="2">이용금액</th><th rowspan="2">할부기간</th><th rowspan="2">회차</th><th colspan="2">이번달 납부금액</th><th rowspan="2">적용 구분</th><th rowspan="2">결제 후 잔액</th></tr>
<tr><th>원금</th><th>수수료(이자)</th></tr>
<tr><td>2026.10.03</td><td>본인123</td><td>약국</td><td>8,000</td><td></td><td></td><td>8,000</td><td>0</td><td></td><td>0</td></tr>
<tr><td>일시불 합계</td><td></td><td></td><td></td><td></td><td></td><td>8,000</td><td>0</td><td></td><td>0</td></tr>
<tr><td></td><td>본인123</td><td>연회비</td><td>10,000</td><td></td><td></td><td>10,000</td><td>0</td><td></td><td>0</td></tr>
<tr><td>총합계</td><td></td><td></td><td></td><td></td><td></td><td>18,000</td><td>0</td><td></td><td>0</td></tr></table>
<table><tr><th>이용일</th><th>이용가맹점</th><th>적용구분</th><th>이용금액</th></tr><tr><td>2026.10.03</td><td>할인표</td><td>할인</td><td>500</td></tr></table></html>`;

// 우리카드 모양(SheetJS로 읽은 행): 날짜 'MM.DD'(연도 없음), 청구 월 없음, 혜택 뺀 원금, 국외는 수수료 더함
const WOORI = [
  ['', '', '', '이용대금 명세서'],
  [],
  ['이용일', '', '', '', '카드구분', '이용카드', '매출구분', '', '이용가맹점(은행)명', '', '이용금액\n(해외현지/체크카드)', '할부개월', '당월 결제하실 금액', '', '', '', '', '결제후잔액'],
  ['', '', '', '', '', '', '', '', '', '', '', '', '회차', '원금', '혜택금액', '환율', '수수료', ''],
  ['10.02', '', '', '', '본인/신용', '1234', '국내일시불', '', '최고수학학원', '', '200000', '', '', '200000', '0', '', '0', '0'],
  ['10.09', '', '', '', '본인/신용', '1234', '국내일시불', '', '카페', '', '10000', '', '', '9000', '1000', '', '0', '0'],
  ['10.12', '', '', '', '본인/신용', '1234', '국외일시불', '', 'ONLINE SHOP', '', '20', '', '', '27000', '0', '1350.00', '300', '0'],
  ['09.15', '', '', '', '본인/신용', '1234', '국내할부', '', '가구점', '', '60000', '2', '2', '30000', '0', '', '0', '0']
];

// 삼성카드 모양: 날짜 'YYYYMMDD', 일시불합계 줄
const SAMSUNG = [
  ['청구요약'], [], ['이용자', '카드번호', '카드명', '원금', '이자/수수료'], ['본 인', '****-9999', '테스트카드', '15000', '0'], [],
  ['일시불'], [],
  ['이용일', '이용구분', '가맹점', '이용금액', '총할부금액', '이용혜택', '혜택금액', '개월', '회차', '원금', '이자/수수료', '포인트명', '적립금액', '입금후잔액'],
  ['20261003', '본 인 999', '편의점', '5,000', '', '', '', '', '', '5000', '0', '', '0', '0'],
  ['20261004', '본 인 999', '주유소', '10,000', '', '', '', '', '', '10000', '0', '', '0', '0'],
  ['', '', '일시불합계', '', '', '', '', '', '', '15000', '0', '', '0', '0']
];

test('현대카드: 칸 밀림 없이 읽고, 할인은 결제원금, 0원은 건너뛰고, 할부는 총액·회차', () => {
  const p = St.parse(St.htmlRows(HYUNDAI), 'hyundaicard_20261110.xls', '2026-11-11');
  assert.equal(p.company, 'hyundai');
  assert.equal(p.billMonth, '2026-11');
  assert.equal(p.items.length, 3);
  assert.equal(p.skippedZero, 1);
  assert.deepEqual(p.items.map(x => [x.date, x.merchant, x.amount]), [['2026-10-05', '동네마트', 12000], ['2026-10-06', '(주)빵집', 4500], ['2026-08-20', '전자상가', 300000]]);
  const inst = p.items[2];
  assert.equal(inst.months, 3); assert.equal(inst.k, 3); assert.equal(inst.firstBill, '2026-09'); assert.equal(inst.fee, 1200);
  assert.equal(p.check.expected, 116500);
  assert.equal(p.check.got, 116500);      // 명세서 합계와 같음
});

test('신한카드: 두 줄 머리글, 연회비(날짜 없음), 할인표는 읽지 않음', () => {
  const p = St.parse(St.htmlRows(SHINHAN), '2026년11월 이용대금명세서(신용카드).xls', '2026-11-11');
  assert.equal(p.company, 'shinhan');
  assert.equal(p.billMonth, '2026-11');
  assert.equal(p.items.length, 2);
  assert.equal(p.items[0].date, '2026-10-03');
  assert.ok(p.items[1].annualFee);
  assert.equal(p.items[1].date, '2026-10-01');
  assert.equal(p.check.expected, 18000);
  assert.equal(p.check.got, 18000);
});

test('우리카드: 연도·청구 월 짐작, 혜택 뺀 원금, 국외 수수료 더함, 할부 회차로 연도', () => {
  const p = St.parse(WOORI, 'report.xls', '2026-11-11');
  assert.equal(p.company, 'woori');
  assert.equal(p.billMonth, '2026-11');
  assert.equal(p.billFrom, 'guess');
  assert.deepEqual(p.items.map(x => x.amount), [200000, 9000, 27300, 60000]);
  assert.equal(p.items[3].date, '2026-09-15');
  assert.equal(p.items[3].firstBill, '2026-10');
  St.setBillMonth(p, '2027-01');          // 사용자가 청구 월을 바꾸면 날짜도 다시
  assert.equal(p.items[0].date, '2026-10-02');
});

test('삼성카드: YYYYMMDD 날짜, 일시불합계와 같음', () => {
  const p = St.parse(SAMSUNG, 'samsungcard_20261113.xlsx', '2026-11-11');
  assert.equal(p.company, 'samsung');
  assert.equal(p.billMonth, '2026-11');
  assert.equal(p.items.length, 2);
  assert.equal(p.items[0].date, '2026-10-03');
  assert.equal(p.check.expected, 15000);
  assert.equal(p.check.got, 15000);
});

const cards = [{ id: 'H1', name: '현대카드', cycleStart: 1, payDay: 15 }, { id: 'H2', name: '현대카드(기아)', cycleStart: 1, payDay: 15 }, { id: 'W', name: '우리카드', cycleStart: 1, payDay: 15 }];
const categories = ['장보기', '카페·간식', '아이·교육', '수수료·연회비', '기타'];

test('가계부와 맞추기: 같은 카드사 다른 카드에 있어도 이미 있음, 할부수수료는 따로, 늦은 매입은 청구 월 덮어쓰기', () => {
  const p = St.parse(St.htmlRows(HYUNDAI), 'hyundaicard_20261110.xls', '2026-11-11');
  const existing = [{ id: 'a', method: 'H2', date: '2026-10-05', amount: 12000, memo: '마트', months: 1 }];
  const rows = St.plan(p, () => 'H1', { cards, tx: existing, fixed: [], categories, rules: {}, companyCards: ['H1', 'H2'] });
  assert.equal(rows[0].status, 'dup');                         // 카드는 달라도 같은 카드사·날짜·금액
  assert.equal(rows.filter(r => r.status === 'new').length, 3); // 빵집, 전자상가, 할부수수료
  const fee = rows.find(r => /할부수수료/.test(r.t.memo));
  assert.equal(fee.t.amount, 1200); assert.equal(fee.t.category, '수수료·연회비'); assert.equal(fee.t.billOverride, '2026-11');
  const inst = rows.find(r => r.t.memo === '전자상가');
  assert.equal(inst.t.months, 3); assert.equal(inst.t.billOverride, undefined);   // 8/20 사용 → 9월 첫 청구는 규칙과 같음
});

test('가계부와 맞추기: 고정지출 이름으로 맞추고, 금액이 다르면 바꿀지 묻기', () => {
  const p = St.parse(WOORI, 'report.xls', '2026-11-11');
  const fixed = [{ id: 'f9', name: '수학학원', amount: 180000, method: 'W', day: 2, category: '아이·교육' }];
  const rows = St.plan(p, () => 'W', { cards, tx: [], fixed, categories, rules: {}, companyCards: ['W'] });
  const r = rows.find(x => x.t.memo === '최고수학학원');
  assert.equal(r.t.isFixed, true); assert.equal(r.t.fixedId, 'f9'); assert.equal(r.t.category, '아이·교육');
  assert.deepEqual(r.t.fixedChange, { id: 'f9', name: '수학학원', from: 180000, to: 200000 });
});

test('가계부와 맞추기: 같은 날 금액만 조금 다르면 확인 필요, 같은 파일 두 번이면 0건', () => {
  const p = St.parse(SAMSUNG, 'samsungcard_20261113.xlsx', '2026-11-11');
  const sc = [{ id: 'S', name: '삼성카드', cycleStart: 1, payDay: 13 }];
  const rows = St.plan(p, () => 'S', { cards: sc, tx: [{ method: 'S', date: '2026-10-03', amount: 5500, memo: '편의점' }], fixed: [], categories, rules: {}, companyCards: ['S'] });
  assert.equal(rows[0].status, 'similar');
  const first = St.plan(p, () => 'S', { cards: sc, tx: [], fixed: [], categories, rules: {}, companyCards: ['S'] });
  const again = St.plan(p, () => 'S', { cards: sc, tx: first.map(r => r.t), fixed: [], categories, rules: {}, companyCards: ['S'] });
  assert.equal(again.filter(r => r.status === 'new').length, 0);
});

test('확정 명세서 합계: 카드별 이번 달 청구(할부 회차 원금+수수료), 예정 명세서는 없음', () => {
  const p = St.parse(St.htmlRows(HYUNDAI), 'hyundaicard_20261110.xls', '2026-11-11');
  const tot = St.billTotals(p, label => /TEST2/.test(label) ? 'H2' : 'H1');
  assert.deepEqual(tot, { H1: 16500, H2: 101200 });
  assert.equal(St.billTotals({ ...p, predicted: true }, () => 'H1'), null);
});

test('가계부와 맞추기: 이름이 같아도 금액이 30% 넘게 다르면 고정지출과 맞추지 않음', () => {
  const p = St.parse(WOORI, 'report.xls', '2026-11-11');
  const fixed = [{ id: 'f8', name: '수학학원 (3명)', amount: 600000, method: 'W', day: 2 }];
  const rows = St.plan(p, () => 'W', { cards, tx: [], fixed, categories, rules: {}, companyCards: ['W'] });
  assert.equal(rows.find(x => x.t.memo === '최고수학학원').t.isFixed, false);
});

test('아직 오지 않은 달의 청구서는 예정으로 보고 확정 합계를 만들지 않음 (현대·삼성)', () => {
  const p = St.parse(St.htmlRows(HYUNDAI), 'hyundaicard_20261110.xls', '2026-10-20');   // 오늘이 10월이면 11월 청구서는 아직 예정
  assert.equal(p.billMonth, '2026-11');
  assert.equal(p.predicted, true);
  assert.equal(St.billTotals(p, () => 'H1'), null);
});

test('매달 달라요 표시한 고정지출은 금액이 달라도 묻지 않고, 60%까지 같은 것으로 봄', () => {
  const p = St.parse(WOORI, 'report.xls', '2026-11-11');
  const fixed = [{ id: 'f7', name: '수학학원', amount: 140000, method: 'W', day: 2, variable: true }];
  const r = St.plan(p, () => 'W', { cards, tx: [], fixed, categories, rules: {}, companyCards: ['W'] }).find(x => x.t.memo === '최고수학학원');
  assert.equal(r.t.fixedId, 'f7');
  assert.equal(r.t.fixedChange, undefined);
});

test('직접 적은 기록은 명세서로 바꿔 끼움: 같은 금액·3일 안, 같은 날 금액만 다름, 고정지출로 적은 것', () => {
  const p = St.parse(St.htmlRows(HYUNDAI), 'hyundaicard_20261110.xls', '2026-11-11');
  const existing = [
    { id: 'm1', source: 'manual', method: 'H1', date: '2026-10-07', amount: 12000, memo: '마트', months: 1 },   // 2일 차이, 같은 금액
    { id: 'm2', source: 'manual', method: 'H1', date: '2026-10-06', amount: 5500, memo: '빵', months: 1 }        // 같은 날, 할인 전 금액
  ];
  const rows = St.plan(p, () => 'H1', { cards, tx: existing, fixed: [], categories, rules: {}, companyCards: ['H1', 'H2'] });
  const mart = rows.find(r => r.t.memo === '동네마트'), bread = rows.find(r => r.t.memo === '(주)빵집');
  assert.equal(mart.status, 'replace'); assert.equal(mart.t.replaces, 'm1');
  assert.equal(bread.status, 'replace'); assert.equal(bread.t.replaces, 'm2');
  // 한 기록은 한 줄하고만 짝지음
  assert.equal(rows.filter(r => r.t.replaces === 'm1').length, 1);

  const w = St.parse(WOORI, 'report.xls', '2026-11-11');
  const fixed = [{ id: 'f9', name: '수학학원', amount: 200000, method: 'W', day: 2, category: '아이·교육' }];
  const mine = [{ id: 'm3', source: 'manual', method: 'W', date: w.items.find(x => /수학/.test(x.merchant)).date.slice(0, 8) + '28', amount: 180000, memo: '수학학원', months: 1, fixedId: 'f9' }];
  const wr = St.plan(w, () => 'W', { cards, tx: mine, fixed, categories, rules: {}, companyCards: ['W'] });
  const r = wr.find(x => x.t.memo === '최고수학학원');
  assert.equal(r.status, 'replace'); assert.equal(r.t.replaces, 'm3'); assert.equal(r.t.fixedId, 'f9');
});

// ---- 12월 검산 뒤 고친 것 (가짜 숫자) ----
const HYUNDAI_FEE = `<html><body><table>
<tr><td colspan="10">2026년 12월 이용대금명세서</td></tr>
<tr><th>이용일</th><th>이용카드</th><th>이용가맹점</th><th>이용금액</th><th>할부/회차</th><th>적립/할인율(%)</th><th>예상적립/할인</th><th>결제원금</th><th>결제후잔액</th><th>수수료(이자)</th></tr>
<tr><td>2026년 12월 01일</td><td>본인 TEST 1</td><td>연회비</td ><td>0</td><td> </td><td>0%</td><td>0</td><td>0</td><td>0</td><td>15,000</td></tr>
<tr><td>2026년 11월 05일</td><td>본인 TEST 1</td><td>동네마트</td ><td>10,000</td><td> </td><td>0%</td><td>0</td><td>10,000</td><td>0</td><td>0</td></tr>
<tr><td>2026년 11월 06일</td><td>본인 TEST 1</td><td>청구할인</td ><td>0</td><td> </td><td>0%</td><td>-2,000</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>-</td><td></td><td>총 합계 2 건</td><td></td><td></td><td></td><td></td><td>10,000</td><td>0</td><td>15,000</td></tr>
</table></body></html>`;

test('원금 0이어도 수수료(이자) 칸에 금액이 있으면 실제 결제로 넣음 (연회비), 0원 할인 줄은 건너뜀', () => {
  const p = St.parse(St.htmlRows(HYUNDAI_FEE), 'hyundaicard_20261210.xls', '2026-12-02');
  assert.equal(p.items.length, 2);
  assert.equal(p.skippedZero, 1);
  const fee = p.items.find(x => x.merchant === '연회비');
  assert.equal(fee.amount, 15000); assert.ok(fee.annualFee);
  assert.equal(p.check.got, p.check.expected);                       // 원금 합계 비교는 그대로
  const tot = St.billTotals(p, () => 'H1');
  assert.equal(tot.H1, 25000);                                       // 원금 10,000 + 연회비 15,000
  const rows = St.plan(p, () => 'H1', { cards, tx: [], fixed: [], categories, rules: {}, companyCards: ['H1'] });
  const r = rows.find(x => x.t.memo === '연회비');
  assert.equal(r.t.category, '수수료·연회비');
  assert.equal(r.t.billOverride || '2026-12', '2026-12');             // 12월 청구에 들어감
});

test('신한카드 예정 명세서도 확정처럼 합계를 씀, 나중에 같은 줄은 이미 있어요', () => {
  const pre = St.parse(St.htmlRows(SHINHAN), '2026년11월 예정 이용대금명세서(신용카드).xls', '2026-11-05');
  assert.equal(pre.predicted, true);
  assert.deepEqual(St.billTotals(pre, () => 'S'), { S: 18000 });
  // 예정으로 넣은 줄이 있으면 확정 명세서를 올려도 겹치지 않음
  const sc = [{ id: 'S', name: '신한카드', cycleStart: 1, payDay: 15 }];
  const firstRows = St.plan(pre, () => 'S', { cards: sc, tx: [], fixed: [], categories, rules: {}, companyCards: ['S'] });
  const saved = firstRows.map(r => ({ ...r.t, id: 'x' + Math.random() }));
  const fin = St.parse(St.htmlRows(SHINHAN), '2026년11월 이용대금명세서(신용카드).xls', '2026-11-12');
  const again = St.plan(fin, () => 'S', { cards: sc, tx: saved, fixed: [], categories, rules: {}, companyCards: ['S'] });
  assert.ok(again.every(r => r.status === 'dup'));
});

test('관리비·도시가스는 금액 차이와 상관없이 이름으로 고정지출에 연결, 금액 바꾸자고 묻지 않음', () => {
  const p = St.parse(WOORI, 'report.xls', '2026-11-11');
  p.items.push({ ...p.items[0], merchant: '아파트관리비-26년10월', amount: 90000, principal: 90000, fee: 0, foreign: false });
  p.items.push({ ...p.items[0], merchant: '삼천리도시가스자동이체', amount: 99000, principal: 99000, fee: 0, foreign: false });
  const fixed = [
    { id: 'g1', name: '아파트관리비', amount: 300000, method: 'W', day: 22 },         // 70% 차이
    { id: 'g2', name: '도시가스 (삼천리)', amount: 30000, method: 'W', day: 22, variable: true }   // 3배
  ];
  const rows = St.plan(p, () => 'W', { cards, tx: [], fixed, categories, rules: {}, companyCards: ['W'] });
  const a = rows.find(x => /관리비/.test(x.t.memo)), g = rows.find(x => /도시가스/.test(x.t.memo));
  assert.equal(a.t.fixedId, 'g1'); assert.equal(a.t.fixedChange, undefined);
  assert.equal(g.t.fixedId, 'g2'); assert.equal(g.t.fixedChange, undefined);
  // 명세서가 있는 달은 실제 금액만 (예상 300,000은 빠짐)
  const M = a.t.billOverride || Calc.billMonth(cards[2], a.t.date);
  const only = [fixed[0]];
  assert.equal(Calc.create({ settings: { cards, fixed: only }, tx: [] }).cardBill(cards[2], M).fx, 300000);   // 올리기 전: 예상분
  const bill = Calc.create({ settings: { cards, fixed: only }, tx: [{ ...a.t, id: 't1' }] }).cardBill(cards[2], M);
  assert.equal(bill.fx, 0);
  assert.equal(bill.total, 90000);
});

test('우리카드 결제예상 명세서도 확정처럼 합계를 씀, 확정본이 와도 내역은 겹치지 않음', () => {
  const rows0 = WOORI.map((r, i) => (i === 0 ? ['', '', '', ' 결제예상 상세내역'] : r));
  const pre = St.parse(rows0, 'report.xls', '2026-11-11');
  assert.equal(pre.predicted, true);                                   // '결제예상' 표시를 알아봄
  const tot = St.billTotals(pre, () => 'W');
  assert.ok(tot && tot.W > 0);
  assert.equal(tot.W, pre.items.reduce((s, x) => s + (x.months > 1 ? (x.principal || 0) + (x.fee || 0) : x.amount), 0));
  // 아직 오지 않은 달로 짐작돼도 확정처럼
  assert.ok(St.billTotals(St.parse(WOORI, 'report (1).xls', '2026-10-20'), () => 'W'));
  // 결제예상으로 넣은 줄이 있으면 확정본을 올려도 모두 '이미 있어요'
  const first = St.plan(pre, () => 'W', { cards, tx: [], fixed: [], categories, rules: {}, companyCards: ['W'] });
  const saved = first.map(r => ({ ...r.t, id: 'x' + Math.random() }));
  const fin = St.parse(WOORI, 'report.xls', '2026-11-20');
  const again = St.plan(fin, () => 'W', { cards, tx: saved, fixed: [], categories, rules: {}, companyCards: ['W'] });
  assert.ok(again.length > 0 && again.every(r => r.status === 'dup'));
});

// 삼성카드 '결제예정금액' 엑셀 모양 (가짜 숫자): 요약 표 + 세부이용내역, 카드번호·사용처/가맹점·결제예정금액 칸, 최신 날짜가 위
const SAMSUNG_DUE = [
  ['■ 결제예정금액'], [],
  ['조회구분', '건수 합계(건)', '금액 합계(원)', '입금기준일'],
  ['일시불(국내)', 4, 21000, '20261202'], [],
  ['■ 세부이용내역'], [],
  ['이용일자', '카드번호', '사용처/가맹점', '이용금액', '혜택금액', '입금금액(취소금액)', '결제예정금액'],
  ['20261128', '본인1111', '테스트보험', 12000, 0, 0, 12000],
  ['20261115', '본인1111', '모바일이즐_앱카드_후불_버스', 1500, 0, 0, 1500],
  ['20261110', '본인2222', '동네빵집', 9000, 1500, 0, 7500],
  ['20261105', '본인1111', '취소된가게', 3000, 0, 3000, 0]
];

test('삼성카드 결제예정금액 엑셀: 카드사·칸을 알아보고, 청구 월은 내려받은 날이 아니라 이용 월 다음 달, 요약 합계와 비교', () => {
  const p = St.parse(SAMSUNG_DUE, '결제예정금액_일시불(국내)_20261130.xlsx', '2026-11-30');
  assert.equal(p.company, 'samsung');
  assert.equal(p.billMonth, '2026-12');                               // 파일 이름 날짜(11/30)로 11월이 되면 안 됨
  assert.deepEqual(p.cards, ['본인1111', '본인2222']);
  assert.equal(p.items.length, 3);                                    // 취소된 0원 줄은 건너뜀
  assert.equal(p.skippedZero, 1);
  assert.equal(p.items.find(x => x.merchant === '동네빵집').amount, 7500);   // 혜택 뺀 결제예정금액
  assert.equal(p.check.expected, 21000);
  assert.equal(p.check.got, 21000);
  // 고정지출과 맞춤: 맞춤 단어로 여러 건이 한 고정지출에, 금액 같은 보험도 연결
  const sc = [{ id: 'SS', name: '삼성카드', cycleStart: 1, payDay: 13 }];
  const fixed = [
    { id: 'b1', name: '교통비', amount: 1000, method: 'SS', day: 15, matchKeyword: '이즐|버스' },
    { id: 'b2', name: '테스트보험', amount: 12000, method: 'SS', day: 28 }
  ];
  const rows = St.plan(p, () => 'SS', { cards: sc, tx: [], fixed, categories, rules: {}, companyCards: ['SS'] });
  assert.equal(rows.find(r => /이즐/.test(r.t.memo)).t.fixedId, 'b1');
  assert.equal(rows.find(r => r.t.memo === '테스트보험').t.fixedId, 'b2');
  // 올린 뒤 12월 청구는 실제 금액만 (고정 예상분 빠짐)
  const tx = rows.map((r, i) => ({ ...r.t, id: 'q' + i }));
  const bill = Calc.create({ settings: { cards: sc, fixed }, tx }).cardBill(sc[0], '2026-12');
  assert.equal(bill.fx, 0);
  assert.equal(bill.total, 21000);
});

test('명세서끼리는 날짜가 다르면 같은 금액이어도 다른 결제 (매일 같은 버스비), 옮겨 온 기록은 3일 여유 그대로', () => {
  const p = St.parse(SAMSUNG_DUE, '결제예정금액_일시불(국내)_20261130.xlsx', '2026-11-30');
  const sc = [{ id: 'SS', name: '삼성카드', cycleStart: 1, payDay: 13 }];
  const ctx = tx => ({ cards: sc, tx, fixed: [], categories, rules: {}, companyCards: ['SS'] });
  const bus = r => r.find(x => /버스/.test(x.t.memo));
  // 지난달 명세서에서 들어온 같은 금액 버스비(3일 전) → 새 줄로 넣음
  const prev = [{ id: 'o1', source: 'samsung', method: 'SS', date: '2026-11-12', amount: 1500, memo: '모바일이즐_앱카드_후불_버스', months: 1 }];
  assert.equal(bus(St.plan(p, () => 'SS', ctx(prev))).status, 'new');
  // 같은 날짜면 명세서끼리도 이미 있어요
  const same = [{ ...prev[0], date: '2026-11-15' }];
  assert.equal(bus(St.plan(p, () => 'SS', ctx(same))).status, 'dup');
  // 옮겨 온(import) 기록은 날짜가 조금 달라도 같은 것으로 봄
  const imp = [{ ...prev[0], source: 'import' }];
  assert.equal(bus(St.plan(p, () => 'SS', ctx(imp))).status, 'dup');
});

test('명세서 줄끼리는 같은 날 금액이 조금 달라도 비슷한 기록으로 묻지 않음', () => {
  const p = St.parse(SAMSUNG_DUE, '결제예정금액_일시불(국내)_20261130.xlsx', '2026-11-30');
  const sc = [{ id: 'SS', name: '삼성카드', cycleStart: 1, payDay: 13 }];
  const subway = { id: 's1', source: 'samsung', method: 'SS', date: '2026-11-15', amount: 1700, memo: '모바일이즐_앱카드_후불_지하철', months: 1 };
  const rows = St.plan(p, () => 'SS', { cards: sc, tx: [subway], fixed: [], categories, rules: {}, companyCards: ['SS'] });
  assert.equal(rows.find(x => /버스/.test(x.t.memo)).status, 'new');
  // 옮겨 온 기록이면 전처럼 '비슷한 기록'으로 확인
  const rows2 = St.plan(p, () => 'SS', { cards: sc, tx: [{ ...subway, source: 'import' }], fixed: [], categories, rules: {}, companyCards: ['SS'] });
  assert.equal(rows2.find(x => /버스/.test(x.t.memo)).status, 'similar');
});

// 삼성카드 '결제예정금액' 할부 엑셀 모양 (가짜 숫자): 개월수·회차·결제예정금액 원금·이자/수수료 칸
const SAMSUNG_INST = [
  ['■ 결제예정금액'], [],
  ['조회구분', '건수 합계(건)', '금액 합계(원)', '입금기준일'],
  ['할부(국내)', 1, 30400, '20261202'], [],
  ['■ 세부이용내역'], [],
  ['이용일자', '카드번호', '사용처/가맹점', '이용금액', '개월수', '회차', '혜택금액', '청구금액', '입금금액(취소금액)', '결제예정금액', '결제예정금액 원금', '결제예정금액 이자/수수료', '결제 후 잔여원금'],
  ['20261120', '본인1111', '가구점', 90800, 3, 1, 0, 30400, 0, 30400, 30400, 0, 60400]
];

test('삼성카드 할부 엑셀: 개월수·회차를 읽어 원래 금액으로 넣고, 다음 달부터 남은 회차가 잡힘', () => {
  const p = St.parse(SAMSUNG_INST, '결제예정금액_할부(국내)_20261202.xlsx', '2026-12-02');
  assert.equal(p.company, 'samsung');
  assert.equal(p.billMonth, '2026-12');
  const x = p.items[0];
  assert.equal(x.months, 3); assert.equal(x.k, 1); assert.equal(x.amount, 90800); assert.equal(x.principal, 30400);
  assert.equal(x.firstBill, '2026-12');
  assert.equal(p.check.expected, 30400); assert.equal(p.check.got, 30400);
  const sc = [{ id: 'SS', name: '삼성카드', cycleStart: 1, payDay: 13 }];
  const rows = St.plan(p, () => 'SS', { cards: sc, tx: [], fixed: [], categories, rules: {}, companyCards: ['SS'] });
  assert.equal(rows.length, 1); assert.equal(rows[0].status, 'new'); assert.equal(rows[0].t.months, 3);
  const C = Calc.create({ settings: { cards: sc }, tx: [{ ...rows[0].t, id: 'i1' }] });
  assert.equal(C.cardBill(sc[0], '2026-12').total, 30400);
  assert.equal(C.cardBill(sc[0], '2027-01').total, 30200);
  assert.equal(C.cardBill(sc[0], '2027-02').total, 30200);
  assert.equal(C.cardBill(sc[0], '2027-03').total, 0);
});

test('예전에 일시불로 잘못 들어간 할부 줄은 할부로 바꿔 끼움 (두 번 세지 않음), 다른 날·다른 곳 줄은 그대로', () => {
  const p = St.parse(SAMSUNG_INST, '결제예정금액_할부(국내)_20261202.xlsx', '2026-12-02');
  const sc = [{ id: 'SS', name: '삼성카드', cycleStart: 1, payDay: 13 }];
  const wrong = { id: 'w1', source: 'samsung', method: 'SS', date: '2026-11-20', amount: 30400, memo: '가구점', months: 1 };
  const other = { id: 'w2', source: 'samsung', method: 'SS', date: '2026-11-21', amount: 30400, memo: '가구점', months: 1 };
  const rows = St.plan(p, () => 'SS', { cards: sc, tx: [wrong, other], fixed: [], categories, rules: {}, companyCards: ['SS'] });
  assert.equal(rows[0].status, 'replace'); assert.equal(rows[0].t.replaces, 'w1');
  // 바꿔 끼운 뒤 다시 올리면 이미 있어요
  const after = [other, { ...rows[0].t, id: 'n1', replaces: undefined }];
  assert.equal(St.plan(p, () => 'SS', { cards: sc, tx: after, fixed: [], categories, rules: {}, companyCards: ['SS'] })[0].status, 'dup');
  // 직접 적은 기록(manual)은 이 규칙이 아니라 원래 규칙으로만 맞춤
  const man = St.plan(p, () => 'SS', { cards: sc, tx: [{ ...wrong, source: 'manual' }], fixed: [], categories, rules: {}, companyCards: ['SS'] });
  assert.notEqual(man[0].t.replaces, 'w1');
});

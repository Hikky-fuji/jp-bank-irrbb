const L = document.documentElement.lang;
const J = L === 'ja';
const Q = id => document.getElementById(id);
const C = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const I = {
  en: {
    title: 'Japanese Bank Interest Rate Risk Dashboard',
    lede: 'Compare public IRRBB disclosures across Japanese banks. ΔEVE is the decline in economic value; ΔNII is the decline in 12-month net interest income.',
    select: 'Highlight up to three banks',
    pickHelp: 'All banks remain visible. Selected banks receive persistent colors across every chart.',
    pickLimit: 'Three banks are already highlighted. Clear one before adding another.',
    rank: 'Supervisory-threshold utilization',
    ranks: 'Max ΔEVE divided by each bank’s applicable 15% or 20% threshold. 100% means the supervisory outlier threshold.',
    highestRatio: 'Highest disclosed ratio',
    closestLimit: 'Closest to threshold',
    biggestMove: 'Largest year-on-year move',
    commonScenario: 'Most common max scenario',
    ofLimit: 'of threshold',
    vs: 'vs',
    banks: 'banks',
    all: 'All banks',
    mega: 'Megabanks',
    regional: 'Regional banks',
    eve: 'ΔEVE by supervisory scenario',
    eves: 'Percent of the applicable capital basis. Missing disclosures remain blank.',
    shock: 'Parallel-up sensitivity (illustrative)',
    shocks: 'Linear scaling; the red marker is each bank’s 15% or 20% supervisory outlier threshold.',
    nii: 'ΔNII: 12-month income change',
    niis: 'Signs are reversed here, so positive means higher income (JPY 100m).',
    profile: 'Economic-value vs earnings sensitivity',
    profiles: 'Max ΔEVE and max disclosed ΔNII as percentages of capital. ΔNII normalization is for comparison, not a supervisory threshold.',
    profileEve: 'Highest economic-value sensitivity',
    profileNii: 'Highest earnings sensitivity',
    profileBoth: 'Above the peer median on both',
    peerMedian: 'Peer median',
    method: 'How to read the comparison',
    methodItems: [
      ['ΔEVE', 'The modeled decline in economic value under each supervisory shock. Max ΔEVE is divided by the bank’s applicable capital basis.'],
      ['ΔNII', 'The disclosure records a positive number as an income decline. Charts reverse that sign; the source-data table does not.'],
      ['15% or 20%', 'Internationally active banks use Tier 1 capital and a 15% outlier threshold. Domestic-standard banks use core capital and 20%.'],
      ['Missing data', 'A blank point means the scenario was not disclosed. It is not treated as zero. Cross-bank results also depend on behavioral assumptions.']
    ],
    notes: 'Comparison notes',
    notesPick: 'Bank shown',
    data: 'Source data',
    dataNote: 'Amounts are shown in JPY 100m. ΔNII keeps the disclosure sign in this table; the chart above reverses it so positive means higher income.',
    tableSummary: 'Summary',
    tableAll: 'All scenarios',
    disclaimer: 'Not investment advice. Compiled from public Pillar 3 disclosures.',
    source: 'Source', scope: 'Scope', agg: 'Currency aggregation', core: 'Core-deposit assumption',
    bank: 'Bank', date: 'Date', capital: 'Capital', basis: 'Capital basis', coverage: 'Scenario coverage',
    utilization: 'Threshold use', threshold: 'threshold', mult: 'Multiplier', csv: 'Download selected CSV',
    scenario: 'Scenario', error: 'Data could not be loaded. Please reload the page.',
    moves: 'Which rate moves hurt each bank',
    movesSub: 'Disclosed losses as a percentage of the applicable capital basis. Darker cells mean larger losses; the outlined cell is each bank’s worst scenario.',
    movesNote: 'Disclosures report losses only: 0 means no loss, not the size of any gain. “—” means the scenario is not disclosed (domestic-standard banks disclose three EVE scenarios). Shapes show the shock: the dashed line is today’s curve, short end on the left.',
    eveGroup: 'Economic value (ΔEVE)', niiGroup: 'Earnings, 12 months (ΔNII)', niiUp: 'Rates up', niiDown: 'Rates down',
    view: 'Positioning and the rate view it implies',
    viewSub: 'Reads which direction each balance sheet is exposed to by comparing losses in opposite scenarios.',
    viewPick: 'Bank',
    lossRank: 'Losses by scenario', tiltTitle: 'Which way the exposure leans',
    fact: (scenario, value) => `Disclosed fact: the largest economic-value loss is under <strong>${scenario}</strong> (${value} of capital).`,
    tiltNames: {level: 'Parallel', curve: 'Curve shape', short: 'Short end'},
    tiltEnds: {level: ['Hurt by falling rates', 'Hurt by rising rates'], curve: ['Hurt by flattening', 'Hurt by steepening'], short: ['Hurt by short-rate cuts', 'Hurt by short-rate hikes']},
    tiltState: {first: 'Leans one way', second: 'Leans one way', both: 'Losses on both sides', small: 'Small sensitivity', na: 'Not disclosed'},
    inference: 'Rate view implied by the position', inferenceChip: 'Site inference',
    viewText: {
      level_long: 'Losses are larger when rates rise: assets reprice later than liabilities (longer asset duration). The position reads as positioned for rates <strong>not rising much</strong>.',
      level_short: 'Losses are larger when rates fall: the balance sheet is short duration. The position reads as prepared for <strong>rising rates</strong>.',
      level_both: 'Losses in rising and falling parallel shocks are similar, so the position does not lean strongly in either parallel direction.',
      curve_long_end: 'Steepening hurts far more than flattening: exposure sits in the long end (fixed-rate bonds, mortgages). The position reads as positioned for <strong>long-term rates staying contained</strong>.',
      curve_short_end: 'Flattening hurts more than steepening: exposure sits in short-rate rises and long-rate falls.',
      short_up: 'Short-rate hikes hurt more than cuts in economic value.',
      short_down: 'Short-rate cuts hurt more than hikes: the position reads as prepared for <strong>short rates staying high or rising</strong>.',
      nii_rise: '12-month earnings lose when rates fall and do not lose when rates rise: <strong>higher rates help earnings</strong>.',
      nii_fall: '12-month earnings lose more when rates rise than when they fall.',
      offset: 'Economic value is hurt by rising rates while earnings benefit from them: the two measures offset each other.',
      none: 'The disclosed scenarios do not show a clear lean.'
    },
    inferenceNote: 'This is inferred from the disclosed position, not management’s stated outlook. Positions also reflect deposit structure, hedges, client flows and regulatory assumptions such as core-deposit modeling. Curve and short-end reads need all six scenarios.',
    shape: {up: 'All tenors up', down: 'All tenors down', steepener: 'Short down, long up', flattener: 'Short up, long down', short_up: 'Short end up', short_down: 'Short end down'}
  },
  ja: {
    title: '日本の銀行 金利リスク・ダッシュボード',
    lede: '日本の銀行が開示するIRRBBを比較します。ΔEVEは経済価値の減少、ΔNIIは今後12か月の金利収益の減少です。',
    select: '色を付ける銀行（最大3行）',
    pickHelp: '全行を表示したまま、選択した最大3行をすべてのグラフで同じ色に固定します。',
    pickLimit: 'すでに3行を選択しています。別の銀行を選ぶ前に1行解除してください。',
    rank: '重要性テスト基準の利用率',
    ranks: '各行の最大ΔEVEを、適用される15%または20%基準で正規化。100%で重要性テスト基準に到達します。',
    highestRatio: '開示比率が最大',
    closestLimit: '基準に最も近い',
    biggestMove: '前年差が最大',
    commonScenario: '最大値になりやすいシナリオ',
    ofLimit: '基準を利用',
    vs: '比',
    banks: '行',
    all: '全行',
    mega: 'メガ',
    regional: '地銀',
    eve: 'シナリオ別 ΔEVE ÷ 資本',
    eves: '各行に適用される資本分母に対する比率。未開示値は空欄です。',
    shock: '上方パラレル感応度（概算）',
    shocks: '線形近似。赤線は各行の15%または20%の重要性テスト基準です。',
    nii: 'ΔNII：12か月の金利収益の変化',
    niis: '開示符号を反転し、プラスを増益として表示します（億円）。',
    profile: '経済価値リスクと収益リスク',
    profiles: '最大ΔEVEと開示された最大ΔNIIを資本比で比較します。ΔNIIの資本比は比較用で、監督上の基準ではありません。',
    profileEve: '経済価値感応度が最大',
    profileNii: '収益感応度が最大',
    profileBoth: '両指標が同業中央値超',
    peerMedian: '同業中央値',
    method: '比較の読み方',
    methodItems: [
      ['ΔEVE', '監督上の金利ショックで経済価値が減少するモデル値です。最大ΔEVEを各行に適用される資本分母で割ります。'],
      ['ΔNII', '開示ではプラスが収益減少です。グラフだけ符号を反転し、データ一覧は開示符号を維持します。'],
      ['15%と20%', '国際統一基準行はTier 1資本と15%基準、国内基準行はコア資本と20%基準を使います。'],
      ['未開示値', '空欄はゼロではなく、そのシナリオが未開示という意味です。横比較は行動仮定の違いにも左右されます。']
    ],
    notes: '比較するときの注意点',
    notesPick: '表示する銀行',
    data: 'データ一覧',
    dataNote: '金額は億円表示です。この表のΔNIIは開示符号のまま、上のグラフは符号を反転してプラスを増益として表示します。',
    tableSummary: '要約',
    tableAll: '全シナリオ',
    disclaimer: '公開情報を整理したもので、投資助言ではありません。',
    source: '出典', scope: '計測対象', agg: '通貨の集計方法', core: 'コア預金の前提',
    bank: '銀行', date: '基準日', capital: '資本', basis: '資本基準', coverage: 'シナリオ開示',
    utilization: '基準利用率', threshold: '基準', mult: '倍率', csv: '選択中をCSV出力',
    scenario: 'シナリオ', error: 'データを読み込めませんでした。ページを再読み込みしてください。',
    moves: 'どの金利変化で損失が出るか',
    movesSub: '開示された損失額を、各行に適用される資本分母で割った比率。色が濃いほど損失が大きく、枠付きのセルが各行で最大の損失シナリオです。',
    movesNote: '開示は損失のみです。0は「損失なし」で、利益の大きさは分かりません。「—」は未開示（国内基準行はΔEVEを3シナリオのみ開示）。図形はショックの形で、点線が現在のカーブ、左が短期・右が長期です。',
    eveGroup: '経済価値（ΔEVE）', niiGroup: '12か月の収益（ΔNII）', niiUp: '金利上昇', niiDown: '金利低下',
    view: 'ポジションと、そこから読める金利観',
    viewSub: '逆向きのシナリオ同士で損失を比べ、各行のバランスシートがどちらの金利変化に弱いかを読み取ります。',
    viewPick: '銀行',
    lossRank: 'シナリオ別の損失', tiltTitle: 'どちら向きに弱いか',
    fact: (scenario, value) => `開示事実：経済価値の損失が最大になるのは<strong>${scenario}</strong>（資本比 ${value}）。`,
    tiltNames: {level: 'パラレル', curve: 'カーブの形', short: '短期金利'},
    tiltEnds: {level: ['金利低下に弱い', '金利上昇に弱い'], curve: ['フラット化に弱い', 'スティープ化に弱い'], short: ['短期金利低下に弱い', '短期金利上昇に弱い']},
    tiltState: {first: '片方向に偏り', second: '片方向に偏り', both: '両方向で損失', small: '感応度が小さい', na: '未開示'},
    inference: 'ポジションが示唆する金利観', inferenceChip: '当サイトの推論',
    viewText: {
      level_long: '金利上昇時の損失の方が大きい。資産の金利更改が負債より遅い（資産のデュレーションが長い）形で、<strong>金利が大きくは上がらない</strong>側に張ったポジションと読めます。',
      level_short: '金利低下時の損失の方が大きい。デュレーションが短い形で、<strong>金利上昇に備えた</strong>ポジションと読めます。',
      level_both: '上昇・低下どちらのパラレルでも損失が近く、パラレル方向への偏りは小さいです。',
      curve_long_end: 'フラット化よりスティープ化で損失が大きい。長期ゾーン（固定金利の債券・住宅ローンなど）にリスクがあり、<strong>長期金利が抑えられる</strong>側に張ったポジションと読めます。',
      curve_short_end: 'スティープ化よりフラット化で損失が大きい。短期金利の上昇と長期金利の低下に弱い形です。',
      short_up: '経済価値では、短期金利の低下より上昇に弱い形です。',
      short_down: '短期金利の低下時の損失の方が大きい。<strong>短期金利が高止まり・上昇する</strong>前提に備えたポジションと読めます。',
      nii_rise: '12か月の収益は金利低下で減益、金利上昇では減益にならない。<strong>利上げは収益面でプラス</strong>に働きます。',
      nii_fall: '12か月の収益は、金利低下より金利上昇の方が減益幅が大きいです。',
      offset: '経済価値は金利上昇に弱い一方、収益は金利上昇で有利。両者でリスクを相殺し合う構造です。',
      none: '開示シナリオからは、はっきりした偏りは読み取れません。'
    },
    inferenceNote: 'これは開示されたポジションからの推論で、経営陣が示した金利見通しではありません。ポジションは預貸構造、ヘッジ、顧客取引、コア預金などの規制上の前提でも決まります。カーブと短期金利の判定には6シナリオすべての開示が必要です。',
    shape: {up: '全年限が上昇', down: '全年限が低下', steepener: '短期↓ 長期↑', flattener: '短期↑ 長期↓', short_up: '短期が上昇', short_down: '短期が低下'}
  }
}[L];

const S = {
  up: J ? '上方パラレル' : 'Parallel up',
  down: J ? '下方パラレル' : 'Parallel down',
  steepener: J ? 'スティープ化' : 'Steepener',
  flattener: J ? 'フラット化' : 'Flattener',
  short_up: J ? '短期金利上昇' : 'Short rate up',
  short_down: J ? '短期金利低下' : 'Short rate down'
};

let D;
let P;
let G = 'all';
let T = 'summary';
let NB = 'mufg';
let VB = null;
let charts = {};
const selected = new Set(['mufg', 'smfg', 'mizuho']);
const DEFAULT_SELECTED = ['mufg', 'smfg', 'mizuho'];
const BRAND = {mufg: '--mufg', smfg: '--smfg', mizuho: '--mizuho'};

const N = (object, key) => J ? object[key] : (object[`${key}_en`] || object[key]);
const F = value => value == null ? '—' : (value / 100).toLocaleString(L, {maximumFractionDigits: 0});
const PC = (value, digits = 2) => `${value.toFixed(digits)}%`;
const PP = value => `${value > 0 ? '+' : ''}${value.toFixed(2)}pp`;
const median = values => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const PD = period => J ? period.replace(/^(\d{4})-(\d{2})$/, (_, y, m) => `${y}年${+m}月末`) : period;
const COLOR = bank => selected.has(bank.id)
  ? C(BRAND[bank.id] || `--s${[...selected].indexOf(bank.id) + 1}`)
  : C('--gray');
const ratio = (bank, period) => bank.data[period].eve.max / bank.data[period].capital * 100;
const utilization = (bank, period) => ratio(bank, period) / bank.outlier_threshold_pct * 100;
const otherPeriod = () => D.periods.find(period => period !== P);
const SHAPE = {up: [1, 1], down: [-1, -1], steepener: [-0.65, 0.9], flattener: [0.8, -0.6], short_up: [1, 0], short_down: [-1, 0]};
const HEAT_MAX = 8;
const heatBg = pct => pct ? `color-mix(in srgb, var(--heat) ${Math.round(Math.min(pct / HEAT_MAX, 1) * 62) + 8}%, var(--surface))` : 'transparent';
// 監督ショックの形（満期 t の変化 = 短期成分 e^(-t/4) と長期成分 1-e^(-t/4) の合成）
const glyph = key => {
  const [a, b] = SHAPE[key];
  const points = [...Array(11)].map((_, i) => {
    const decay = Math.exp(-i * 2 / 4);
    return `${2 + i * 3.6},${(10 - (a * decay + b * (1 - decay)) * 7).toFixed(1)}`;
  }).join(' ');
  return `<svg class="curve-glyph" viewBox="0 0 40 20" aria-hidden="true"><line class="base" x1="2" y1="10" x2="38" y2="10"/><polyline points="${points}"/></svg>`;
};
const icon = path => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

function readState(data) {
  const params = new URLSearchParams(location.search);
  const period = params.get('period');
  const group = params.get('group');
  const banks = (params.get('banks') || '').split(',').filter(id => data.banks.some(bank => bank.id === id)).slice(0, 3);
  P = data.periods.includes(period) ? period : data.periods.at(-1);
  G = ['all', 'mega', 'regional'].includes(group) ? group : 'all';
  if (banks.length) {
    selected.clear();
    banks.forEach(id => selected.add(id));
  }
}

function writeState() {
  const params = new URLSearchParams();
  if (P !== D.periods.at(-1)) params.set('period', P);
  if (G !== 'all') params.set('group', G);
  if ([...selected].join(',') !== DEFAULT_SELECTED.join(',')) params.set('banks', [...selected].join(','));
  const query = params.toString();
  history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}`);
  document.querySelector('.lang').href = `${J ? '/' : '/ja/'}${query ? `?${query}` : ''}`;
}

function labels() {
  Q('title').textContent = I.title;
  Q('lede').textContent = I.lede;
  Q('selectTitle').textContent = I.select;
  Q('pickHelp').textContent = I.pickHelp;
  Q('pickHelp').setAttribute('aria-live', 'polite');
  Q('multText').textContent = I.mult;
  Q('csvBtn').textContent = I.csv;
  Q('dataSub').textContent = I.dataNote;
  [
    ['rankTitle', I.rank, 'M3 3v18h18M7 16l4-4 3 3 5-7'],
    ['eveTitle', I.eve, 'M4 19V9m6 10V5m6 14v-7m4 7H2'],
    ['shockTitle', I.shock, 'M4 12h16m-4-4 4 4-4 4'],
    ['niiTitle', I.nii, 'M3 17l6-6 4 4 8-9M15 6h6v6'],
    ['profileTitle', I.profile, 'M4 19V5m0 14h16M8 15l3-4 3 2 5-7'],
    ['notesTitle', I.notes, 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-6v-4m0-4h.01'],
    ['dataTitle', I.data, 'M4 5h16M4 12h16M4 19h16']
  ].forEach(([id, text, path]) => Q(id).innerHTML = icon(path) + text);
  Q('movesTitle').innerHTML = icon('M3 12c3-6 6-6 9 0s6 6 9 0') + I.moves;
  Q('viewTitle').innerHTML = icon('M12 3v18M3 12h18M7 7l10 10') + I.view;
  Q('movesSub').textContent = I.movesSub;
  Q('movesNote').textContent = I.movesNote;
  Q('viewSub').textContent = I.viewSub;
  Q('viewPickLabel').textContent = I.viewPick;
  Q('rankSub').textContent = I.ranks;
  Q('eveSub').textContent = I.eves;
  Q('shockSub').textContent = I.shocks;
  Q('niiSub').textContent = I.niis;
  Q('profileSub').textContent = I.profiles;
  Q('methodTitle').innerHTML = icon('M9 18h6m-5 4h4m-7-9a5 5 0 1 1 10 0c0 2-2 3-2 5H9c0-2-2-3-2-5') + I.method;
  Q('methodGrid').innerHTML = I.methodItems.map(([term, description]) => `<article><strong>${term}</strong><p>${description}</p></article>`).join('');
  Q('footer').textContent = I.disclaimer;
  Q('eveChart').setAttribute('aria-label', I.eve);
  Q('niiChart').setAttribute('aria-label', I.nii);
  Q('profileChart').setAttribute('aria-label', I.profile);
}

function controls() {
  Q('asof').textContent = (J ? '基準日 ' : 'As of ') + PD(P);
  Q('periodSeg').innerHTML = [...D.periods].reverse().map(period =>
    `<button data-period="${period}" aria-pressed="${period === P}">${PD(period)}</button>`
  ).join('');
  Q('groupSeg').innerHTML = ['all', 'mega', 'regional'].map(group =>
    `<button data-group="${group}" aria-pressed="${group === G}">${I[group]}</button>`
  ).join('');
  Q('tableSeg').innerHTML = [['summary', I.tableSummary], ['all', I.tableAll]].map(([view, label]) =>
    `<button data-table-view="${view}" aria-pressed="${view === T}">${label}</button>`
  ).join('');
  Q('picker').innerHTML = D.banks.map(bank =>
    `<label class="${selected.has(bank.id) ? 'on' : ''}"><input type="checkbox" value="${bank.id}" ${selected.has(bank.id) ? 'checked' : ''}><span>${N(bank, 'short')}</span></label>`
  ).join('');
}

function analytics() {
  const banks = D.banks.filter(bank => G === 'all' || bank.group === G);
  const previous = otherPeriod();
  const rows = banks.map(bank => ({
    bank,
    ratio: ratio(bank, P),
    use: utilization(bank, P),
    delta: ratio(bank, P) - ratio(bank, previous),
    scenario: Object.keys(S).find(key => bank.data[P].eve[key] === bank.data[P].eve.max)
  })).sort((a, b) => b.use - a.use);
  const highestRatio = [...rows].sort((a, b) => b.ratio - a.ratio)[0];
  const biggestMove = [...rows].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))[0];
  const scenarioCounts = rows.reduce((counts, row) => ({...counts, [row.scenario]: (counts[row.scenario] || 0) + 1}), {});
  const common = Object.entries(scenarioCounts).sort((a, b) => b[1] - a[1])[0];
  const cards = [
    [I.highestRatio, N(highestRatio.bank, 'short'), PC(highestRatio.ratio)],
    [I.closestLimit, N(rows[0].bank, 'short'), `${PC(rows[0].use, 1)} ${I.ofLimit}`],
    [I.biggestMove, N(biggestMove.bank, 'short'), `${PP(biggestMove.delta)} ${I.vs} ${PD(previous)}`],
    [I.commonScenario, S[common[0]], `${common[1]} / ${rows.length} ${I.banks}`]
  ];
  Q('insights').innerHTML = cards.map(([label, value, detail]) =>
    `<article class="insight"><span>${label}</span><strong>${value}</strong><small>${detail}</small></article>`
  ).join('');
  Q('ranking').innerHTML = rows.map((row, index) =>
    `<div class="rank-row"><span class="rank-no">${index + 1}</span><span class="rank-bank"><i class="dot" style="background:${COLOR(row.bank)}"></i>${N(row.bank, 'short')}</span><div class="rank-track" title="${PC(row.use, 1)} ${I.ofLimit}"><i style="width:${Math.min(row.use, 100)}%;background:${COLOR(row.bank)}"></i></div><span class="rank-value"><strong>${PC(row.ratio)}</strong><small>${PC(row.use, 1)} ${I.ofLimit}</small></span><span class="rank-delta ${row.delta > 0 ? 'up' : row.delta < 0 ? 'down' : ''}">${PP(row.delta)}</span></div>`
  ).join('');
}

function tiles() {
  const previous = otherPeriod();
  Q('tiles').innerHTML = D.banks.map(bank => {
    const data = bank.data[P];
    const currentRatio = ratio(bank, P);
    const priorRatio = ratio(bank, previous);
    const scenario = Object.keys(S).find(key => data.eve[key] === data.eve.max);
    const limit = bank.outlier_threshold_pct;
    const scale = Math.max(25, limit + 5);
    return `<article class="tile"><div class="who"><i class="dot" style="background:${COLOR(bank)}"></i>${N(bank, 'name')}</div><div class="big">${PC(currentRatio)} <small>ΔEVE / ${N(bank, 'capital_label')}</small></div><div class="sub">${PD(previous)} ${PC(priorRatio)} · ${PP(currentRatio - priorRatio)}</div><div class="meter"><i style="width:${currentRatio / scale * 100}%;background:${COLOR(bank)}"></i><b style="left:${limit / scale * 100}%"></b></div><div class="meter-cap"><span>0%</span><span>${I.threshold} ${limit}%</span><span>${scale}%</span></div><dl><dt>ΔEVE max</dt><dd>${F(data.eve.max)}</dd><dt>${I.scenario}</dt><dd>${S[scenario]}</dd><dt>${N(bank, 'capital_label')}</dt><dd>${F(data.capital)}</dd></dl></article>`;
  }).join('');
}

const chartOptions = () => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: {mode: 'index', intersect: false},
  plugins: {legend: {display: false}, tooltip: {filter: item => item.raw != null}},
  scales: {
    x: {grid: {display: false}, ticks: {color: C('--text-2')}},
    y: {grid: {color: C('--grid')}, ticks: {color: C('--text-2'), callback: value => `${value}%`}}
  }
});

function legends() {
  const html = D.banks.map(bank => `<span><i class="dot" style="background:${COLOR(bank)}"></i>${N(bank, 'short')}</span>`).join('');
  Q('legend1').innerHTML = html;
  Q('legend2').innerHTML = html;
}

function eveChart() {
  const keys = Object.keys(S);
  charts.eve?.destroy();
  charts.eve = new Chart(Q('eveChart'), {
    type: 'bar',
    data: {
      labels: keys.map(key => S[key]),
      datasets: D.banks.map(bank => ({
        label: N(bank, 'short'), backgroundColor: COLOR(bank), borderRadius: 3, maxBarThickness: 15,
        data: keys.map(key => bank.data[P].eve[key] == null ? null : +(bank.data[P].eve[key] / bank.data[P].capital * 100).toFixed(2))
      }))
    },
    options: chartOptions()
  });
}

function niiChart() {
  const options = chartOptions();
  options.scales.y.ticks.callback = value => value.toLocaleString();
  charts.nii?.destroy();
  charts.nii = new Chart(Q('niiChart'), {
    type: 'bar',
    data: {
      labels: [S.up, S.down],
      datasets: D.banks.map(bank => ({
        label: N(bank, 'short'), backgroundColor: COLOR(bank), borderRadius: 3, maxBarThickness: 23,
        data: ['up', 'down'].map(key => bank.data[P].nii[key] == null ? null : -bank.data[P].nii[key] / 100)
      }))
    },
    options
  });
}

function profileChart() {
  const rows = D.banks.map(bank => ({
    bank,
    eve: ratio(bank, P),
    nii: bank.data[P].nii.max / bank.data[P].capital * 100
  }));
  const highEve = [...rows].sort((a, b) => b.eve - a.eve)[0];
  const highNii = [...rows].sort((a, b) => b.nii - a.nii)[0];
  const medianEve = median(rows.map(row => row.eve));
  const medianNii = median(rows.map(row => row.nii));
  const highBoth = rows.filter(row => row.eve > medianEve && row.nii > medianNii);
  Q('profileSummary').innerHTML = `<span><strong>${I.profileEve}:</strong> ${N(highEve.bank, 'short')} ${PC(highEve.eve)}</span><span><strong>${I.profileNii}:</strong> ${N(highNii.bank, 'short')} ${PC(highNii.nii)}</span><span><strong>${I.profileBoth}:</strong> ${highBoth.map(row => N(row.bank, 'short')).join(', ') || '—'}</span>`;
  const peerMedianPlugin = {
    id: 'peerMedian',
    beforeDatasetsDraw(chart) {
      const {ctx, chartArea, scales} = chart;
      const x = scales.x.getPixelForValue(medianEve);
      const y = scales.y.getPixelForValue(medianNii);
      ctx.save();
      ctx.strokeStyle = C('--text-2');
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x, chartArea.top); ctx.lineTo(x, chartArea.bottom);
      ctx.moveTo(chartArea.left, y); ctx.lineTo(chartArea.right, y);
      ctx.stroke();
      ctx.fillStyle = C('--text-2');
      ctx.font = '11px system-ui';
      ctx.fillText(I.peerMedian, x + 5, chartArea.top + 13);
      ctx.restore();
    }
  };
  charts.profile?.destroy();
  charts.profile = new Chart(Q('profileChart'), {
    type: 'scatter',
    data: {datasets: rows.map(row => ({
      label: N(row.bank, 'short'),
      data: [{x: +row.eve.toFixed(2), y: +row.nii.toFixed(2)}],
      backgroundColor: COLOR(row.bank),
      borderColor: C('--surface'),
      borderWidth: 2,
      pointRadius: selected.has(row.bank.id) ? 7 : 5,
      pointHoverRadius: 8
    }))},
    plugins: [peerMedianPlugin],
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {display: false},
        tooltip: {callbacks: {label: context => `${context.dataset.label}: ΔEVE ${PC(context.raw.x)}, ΔNII ${PC(context.raw.y)}`}}
      },
      scales: {
        x: {title: {display: true, text: 'max ΔEVE / capital', color: C('--text-2')}, grid: {color: C('--grid')}, ticks: {color: C('--text-2'), callback: value => `${value}%`}},
        y: {title: {display: true, text: 'max ΔNII / capital', color: C('--text-2')}, grid: {color: C('--grid')}, ticks: {color: C('--text-2'), callback: value => `${value}%`}}
      }
    }
  });
}

function shock() {
  const multiplier = +Q('mult').value;
  Q('multLabel').textContent = `×${multiplier}`;
  const scale = 35;
  Q('shock').innerHTML = D.banks.map(bank => {
    const value = bank.data[P].eve.up / bank.data[P].capital * 100 * multiplier;
    const limit = bank.outlier_threshold_pct;
    return `<div class="bar"><span>${N(bank, 'short')}</span><div class="track"><i style="width:${Math.min(value / scale * 100, 100)}%;background:${COLOR(bank)}"></i><b style="left:${limit / scale * 100}%"></b></div><span class="num">${PC(value, 1)}</span></div>`;
  }).join('');
}

function moves() {
  const keys = Object.keys(S);
  const cell = (pct, title, worst = false) => pct == null
    ? `<td class="cell na" title="${title}">—</td>`
    : `<td class="cell${pct === 0 ? ' zero' : ''}${worst ? ' worst' : ''}" title="${title}" style="background:${heatBg(pct)}">${pct === 0 ? '0' : PC(pct, 1)}</td>`;
  Q('movesTable').innerHTML = `<thead><tr><th rowspan="2">${I.bank}</th><th class="grp" colspan="6">${I.eveGroup}</th><th class="grp" colspan="2">${I.niiGroup}</th></tr><tr>${keys.map(key => `<th class="sc" title="${I.shape[key]}">${glyph(key)}${S[key]}</th>`).join('')}<th class="sc">${glyph('up')}${I.niiUp}</th><th class="sc">${glyph('down')}${I.niiDown}</th></tr></thead><tbody>${D.banks.map(bank => {
    const p = RateModel.profile(bank.data[P]);
    const who = N(bank, 'short');
    return `<tr><th class="bank-cell"><span><i class="dot" style="background:${COLOR(bank)}"></i>${who}</span></th>${keys.map(key => cell(p.loss[key], `${who} · ΔEVE ${S[key]}`, key === p.worst)).join('')}${cell(p.niiLoss.up, `${who} · ΔNII ${I.niiUp}`)}${cell(p.niiLoss.down, `${who} · ΔNII ${I.niiDown}`)}</tr>`;
  }).join('')}</tbody>`;
}

function view() {
  if (!D.banks.some(bank => bank.id === VB)) VB = [...selected][0] || D.banks[0].id;
  Q('viewBank').innerHTML = D.banks.map(bank => `<option value="${bank.id}" ${bank.id === VB ? 'selected' : ''}>${N(bank, 'name')}</option>`).join('');
  const bank = D.banks.find(item => item.id === VB);
  const p = RateModel.profile(bank.data[P]);
  const top = Math.max(1, ...p.ranked.map(key => p.loss[key]));
  const lossRows = p.ranked.map(key => `<div class="loss-row"><span>${S[key]}</span><div class="track" title="${I.shape[key]}"><i style="width:${p.loss[key] / top * 100}%"></i></div><span class="num">${PC(p.loss[key], 1)}</span></div>`).join('');
  const tilts = Object.entries(p.tilts).map(([name, tilt]) => {
    const [low, high] = I.tiltEnds[name];
    const state = tilt.state === 'first' ? high : tilt.state === 'second' ? low : I.tiltState[tilt.state];
    const marker = tilt.state === 'na' ? '' : `<b style="left:${((tilt.tilt + 1) / 2 * 100).toFixed(1)}%"></b>`;
    return `<div class="tilt${tilt.state === 'na' ? ' na' : ''}"><div class="tilt-head"><strong>${I.tiltNames[name]}</strong><span>${state}</span></div><div class="tilt-track" role="img" aria-label="${I.tiltNames[name]}: ${state}">${marker}</div><div class="tilt-ends"><span>← ${low}</span><span>${high} →</span></div></div>`;
  }).join('');
  const keys = RateModel.impliedView(p);
  if (keys.includes('level_long') && keys.includes('nii_rise')) keys.push('offset');
  if (!keys.some(key => !['level_both', 'nii_rise', 'nii_fall'].includes(key)) && !keys.includes('level_both')) keys.unshift('none');
  Q('viewDetail').innerHTML = `<div class="panel"><h3>${I.lossRank}</h3><p class="fact">${I.fact(S[p.worst], PC(p.loss[p.worst], 2))}</p><div class="loss-list">${lossRows}</div></div><div class="panel"><h3>${I.tiltTitle}</h3>${tilts}</div><div class="inference"><h3>${I.inference} <span class="chip">${I.inferenceChip}</span></h3><ul>${keys.map(key => `<li>${I.viewText[key]}</li>`).join('')}</ul><p class="sub">${I.inferenceNote}</p></div>`;
}

function notes() {
  const rows = [[I.scope, 'scope'], [I.agg, 'aggregation'], [I.core, 'core_deposit']];
  Q('notes').innerHTML = `<thead><tr><th></th>${D.banks.map(bank => `<th>${N(bank, 'short')}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, key]) => `<tr><th>${label}</th>${D.banks.map(bank => `<td>${N(bank, key)}</td>`).join('')}</tr>`).join('')}<tr><th>${I.source}</th>${D.banks.map(bank => `<td><a href="${bank.source.url}" target="_blank" rel="noopener">${N(bank.source, 'doc')}</a> (PDF ${bank.source.pdf_page})</td>`).join('')}</tr></tbody>`;
  Q('notesPickLabel').textContent = I.notesPick;
  Q('notesBank').innerHTML = D.banks.map(bank => `<option value="${bank.id}" ${bank.id === NB ? 'selected' : ''}>${N(bank, 'name')}</option>`).join('');
  const bank = D.banks.find(item => item.id === NB) || D.banks[0];
  Q('notesDetail').innerHTML = `${rows.map(([label, key]) => `<div><dt>${label}</dt><dd>${N(bank, key)}</dd></div>`).join('')}<div><dt>${I.basis}</dt><dd>${N(bank, 'capital_label')} · ${bank.outlier_threshold_pct}% ${I.threshold}</dd></div><div><dt>${I.source}</dt><dd><a href="${bank.source.url}" target="_blank" rel="noopener">${N(bank.source, 'doc')}</a> (PDF ${bank.source.pdf_page})</dd></div>`;
}

function dataTable() {
  const keys = Object.keys(S);
  const detailHead = T === 'all' ? `${keys.map(key => `<th>ΔEVE ${S[key]}</th>`).join('')}<th>ΔNII ↑</th><th>ΔNII ↓</th>` : '';
  Q('dataTable').innerHTML = `<thead><tr><th>${I.bank}</th><th>${I.date}</th>${detailHead}<th>ΔEVE max</th><th>${I.capital}</th><th>ratio</th><th>${I.utilization}</th><th>${I.coverage}</th></tr></thead><tbody>${D.banks.flatMap(bank => [...D.periods].reverse().map(period => {
    const data = bank.data[period];
    const coverage = keys.filter(key => data.eve[key] != null).length;
    const detailCells = T === 'all' ? `${keys.map(key => `<td class="num">${F(data.eve[key])}</td>`).join('')}<td class="num">${F(data.nii.up)}</td><td class="num">${F(data.nii.down)}</td>` : '';
    return `<tr><td>${N(bank, 'short')}</td><td>${PD(period)}</td>${detailCells}<td class="num">${F(data.eve.max)}</td><td class="num">${F(data.capital)}</td><td class="num">${PC(ratio(bank, period))}</td><td class="num">${PC(utilization(bank, period), 1)}</td><td class="num">${coverage}/6</td></tr>`;
  })).join('')}</tbody>`;
}

function csv() {
  const keys = Object.keys(S);
  const banks = D.banks.filter(bank => selected.size === 0 || selected.has(bank.id));
  const header = ['bank', 'date', ...keys.map(key => `eve_${key}`), 'eve_max', 'nii_up', 'nii_down', 'capital', 'capital_basis', 'outlier_threshold_pct', 'source_url', 'pdf_page'];
  const rows = banks.map(bank => {
    const data = bank.data[P];
    return [N(bank, 'name'), P, ...keys.map(key => data.eve[key]), data.eve.max, data.nii.up, data.nii.down, data.capital, bank.capital_basis, bank.outlier_threshold_pct, bank.source.url, bank.source.pdf_page];
  });
  const escape = value => value == null ? '' : `"${String(value).replaceAll('"', '""')}"`;
  const blob = new Blob(['\ufeff' + [header, ...rows].map(row => row.map(escape).join(',')).join('\n')], {type: 'text/csv;charset=utf-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `jp-bank-irrbb-${P}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function render() {
  controls();
  analytics();
  tiles();
  moves();
  view();
  legends();
  eveChart();
  niiChart();
  profileChart();
  shock();
  notes();
  dataTable();
}

fetch((J ? '../' : '') + 'data/irrbb.json')
  .then(response => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })
  .then(data => {
    D = data;
    readState(data);
    labels();
    render();
    writeState();
    Q('periodSeg').onclick = event => {
      if (!event.target.dataset.period) return;
      P = event.target.dataset.period;
      render();
      writeState();
    };
    Q('groupSeg').onclick = event => {
      if (!event.target.dataset.group) return;
      G = event.target.dataset.group;
      controls();
      analytics();
      writeState();
    };
    Q('picker').onchange = event => {
      const id = event.target.value;
      if (event.target.checked) {
        if (selected.size >= 3) {
          event.target.checked = false;
          Q('pickHelp').textContent = I.pickLimit;
          return;
        }
        selected.add(id);
      } else {
        selected.delete(id);
      }
      Q('pickHelp').textContent = I.pickHelp;
      render();
      writeState();
    };
    Q('mult').oninput = shock;
    Q('csvBtn').onclick = csv;
    Q('tableSeg').onclick = event => {
      if (!event.target.dataset.tableView) return;
      T = event.target.dataset.tableView;
      controls();
      dataTable();
    };
    Q('viewBank').onchange = event => {
      VB = event.target.value;
      view();
    };
    Q('notesBank').onchange = event => {
      NB = event.target.value;
      notes();
    };
    matchMedia('(prefers-color-scheme:dark)').onchange = render;
  })
  .catch(error => {
    console.error('IRRBB data load failed', error);
    Q('tiles').innerHTML = `<p class="load-error" role="alert">${I.error}</p>`;
  });

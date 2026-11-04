/*
 * IRRBB1 の損失額から「どの金利変化に弱いか」と、そのポジションが示唆する金利観を読み取る純関数。
 *
 * ΔEVE の開示値は経済価値の「減少額」（増加側は 0 として集計）なので、ここでは損失だけを扱う。
 * 逆向きのシナリオ対で損失を比べ、どちら向きに弱いか（傾き）を -1〜+1 で表す。
 *   level: 上方パラレル vs 下方パラレル   +1 = 金利上昇でのみ損失
 *   curve: スティープ化 vs フラット化     +1 = スティープ化（長期上昇・短期低下）でのみ損失
 *   short: 短期金利上昇 vs 短期金利低下   +1 = 短期上昇でのみ損失
 * 両方の損失が資本比 MIN_PCT 未満の対は「感応度が小さい」として傾きを判定しない。
 */
(function (root) {
  const KEYS = ['up', 'down', 'steepener', 'flattener', 'short_up', 'short_down'];
  const PAIRS = {level: ['up', 'down'], curve: ['steepener', 'flattener'], short: ['short_up', 'short_down']};
  const MIN_PCT = 0.5;   // 資本比 0.5% 未満の損失差は「小さい」とみなす
  const TILT = 0.33;     // |傾き| がこれ以上なら片方向に弱いと判定
  const has = value => value !== null && value !== undefined;

  function profile(period) {
    const {eve, nii, capital} = period;
    const pct = value => has(value) ? Math.max(value, 0) / capital * 100 : null;
    const loss = Object.fromEntries(KEYS.map(key => [key, pct(eve[key])]));
    const disclosed = KEYS.filter(key => has(loss[key]));
    const ranked = [...disclosed].sort((a, b) => loss[b] - loss[a]);
    const tilts = {};
    for (const [name, [a, b]] of Object.entries(PAIRS)) {
      if (!has(loss[a]) || !has(loss[b])) { tilts[name] = {state: 'na'}; continue; }
      const total = loss[a] + loss[b];
      const tilt = total ? (loss[a] - loss[b]) / total : 0;
      const state = Math.max(loss[a], loss[b]) < MIN_PCT ? 'small'
        : Math.abs(tilt) < TILT ? 'both' : tilt > 0 ? 'first' : 'second';
      tilts[name] = {state, tilt, a: loss[a], b: loss[b]};
    }
    // ΔNII も開示符号はプラス = 減益。損失だけを取り出す（減益にならない側は 0）
    const niiLoss = {up: pct(nii.up), down: pct(nii.down)};
    return {loss, ranked, worst: ranked[0] || null, tilts, niiLoss};
  }

  // ポジションが示唆する金利観（推論）。返すのはキーのみで、文言は画面側の辞書で持つ。
  function impliedView(p) {
    const views = [];
    const {level, curve, short} = p.tilts;
    if (level.state === 'first') views.push('level_long');      // 金利上昇で損失 → 金利が上がらない側
    if (level.state === 'second') views.push('level_short');    // 金利低下で損失 → 金利上昇に備えた形
    if (level.state === 'both') views.push('level_both');
    if (curve.state === 'first') views.push('curve_long_end');  // スティープ化で損失 → 長期金利上昇に弱い
    if (curve.state === 'second') views.push('curve_short_end');
    if (short.state === 'first') views.push('short_up');
    if (short.state === 'second') views.push('short_down');
    if (has(p.niiLoss.up) && has(p.niiLoss.down)) {
      if (p.niiLoss.down > p.niiLoss.up) views.push('nii_rise');   // 収益は金利上昇で有利
      else if (p.niiLoss.up > p.niiLoss.down) views.push('nii_fall');
    }
    return views;
  }

  const api = {KEYS, PAIRS, MIN_PCT, TILT, profile, impliedView};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RateModel = api;
})(this);

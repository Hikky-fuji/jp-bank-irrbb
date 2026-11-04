// 損失ベースの金利変化分析（docs/rates.js）の検証。実行: node scripts/validate_rates.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const M = require('../docs/rates.js');
const data = require('../docs/data/irrbb.json');
const app = fs.readFileSync(path.join(__dirname, '../docs/app.js'), 'utf8');

const allViews = ['level_long', 'level_short', 'level_both', 'curve_long_end', 'curve_short_end', 'short_up', 'short_down', 'nii_rise', 'nii_fall', 'offset', 'none'];
for (const key of allViews) {
  assert.ok((app.match(new RegExp(`\\b${key}: '`, 'g')) || []).length >= 2, `viewText.${key} must exist in en and ja`);
}

let count = 0;
for (const bank of data.banks) {
  for (const period of data.periods) {
    const d = bank.data[period];
    const p = M.profile(d);
    const label = `${bank.id} ${period}`;
    for (const key of M.KEYS) {
      if (d.eve[key] == null) assert.strictEqual(p.loss[key], null, `${label}: missing ${key} must stay null`);
      else assert.ok(p.loss[key] >= 0, `${label}: loss ${key} must be non-negative`);
    }
    assert.strictEqual(d.eve[p.worst], d.eve.max, `${label}: worst scenario must match disclosed max`);
    for (const tilt of Object.values(p.tilts)) {
      if (tilt.state !== 'na') assert.ok(tilt.tilt >= -1 && tilt.tilt <= 1, `${label}: tilt out of range`);
    }
    for (const view of M.impliedView(p)) assert.ok(allViews.includes(view), `${label}: unknown view ${view}`);
    count++;
  }
}

// 合成データ: 金利上昇・スティープ化でのみ損失 → 長期の金利上昇に弱いと判定する
const synthetic = {capital: 1000, eve: {up: 80, down: 0, steepener: 60, flattener: 0, short_up: 3, short_down: 2, max: 80}, nii: {up: -10, down: 20}};
const s = M.profile(synthetic);
assert.deepStrictEqual(M.impliedView(s), ['level_long', 'curve_long_end', 'nii_rise']);
assert.strictEqual(s.tilts.short.state, 'small');
// 国内基準行のように3シナリオのみ → カーブ・短期は判定しない
const domestic = M.profile({capital: 1000, eve: {up: 10, down: 50, steepener: 5, flattener: null, short_up: null, short_down: null, max: 50}, nii: {up: 3, down: null}});
assert.strictEqual(domestic.tilts.curve.state, 'na');
assert.deepStrictEqual(M.impliedView(domestic), ['level_short']);

console.log(`OK: rate-move profiles for ${count} bank-periods, ${allViews.length} view texts in en/ja`);

# 日本の銀行 金利リスク・ダッシュボード（プロトタイプ）

日本の銀行が開示している **IRRBB1（銀行勘定の金利リスク）** を並べて比較する、日英対応の静的ダッシュボードです。3メガバンクと地銀7行を収録しています。

- ΔEVE ÷ 適用資本をシナリオ別・前年比で表示（国際統一基準行はTier 1資本・15%、国内基準行は自己資本・20%）
- 15%・20%基準の違いを正規化した重要性テスト基準利用率ランキング
- 上方パラレルシフトの倍率を動かす、簡易的な金利ショック感応度（線形近似）
- ΔNII（今後12か月の金利収益の変化）
- どの金利変化（パラレル・スティープ化・フラット化・短期金利）で損失が出るかのヒートマップと、逆向きシナリオの損失比較から読む「ポジションが示唆する金利観」（当サイトの推論。`docs/rates.js`）
- 各行の計測前提の違い（集計方法、コア預金）と、出典PDFへのリンク
- 選択中の期間・銀行をCSVでダウンロード

## 構成

```
docs/                 GitHub Pages で公開する静的サイト
  index.html          ダッシュボード（Chart.js）
  ja/index.html       日本語版
  app.js              日英共通の表示・グラフ処理
  style.css           日英共通のスタイル
  data/irrbb.json     IRRBB1 の数値と出典（単位: 百万円）
scripts/
  extract_irrbb.py    開示PDFから IRRBB1 表を抽出する
  validate_rates.js   金利変化分析（docs/rates.js）の検証（node scripts/validate_rates.js）
  validate_data.py    最大値・資本基準・重要性基準を検証する
```

## ローカルで見る

```bash
python3 -m http.server -d docs 8000
# → http://localhost:8000
```

## データの更新

1. 各社のディスクロージャー誌（バーゼルⅢ関連データ）のPDFを `pdfs/` に保存する
   - MUFG: https://www.mufg.jp/ir/report/disclosure/index.html
   - SMFG: https://www.smfg.co.jp/investor/financial/disclosure.html
   - みずほ: https://www.mizuho-fg.co.jp/investors/disclosure/index.html （資料編）
2. 抽出する

   ```bash
   python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
   .venv/bin/python scripts/extract_irrbb.py pdfs/*.pdf > extracted.json
   ```

   1つのPDFに連結・単体・子銀行の表が複数入っているため、出力の `pdf_page` と `context` を見て、グループ連結の表を選びます。
3. `docs/data/irrbb.json` に転記し、`python3 scripts/validate_data.py` を実行します。ΔEVE÷資本の比率は開示本文とも照合します。

画面変更時は `python3 scripts/validate_site.py` と `node --check docs/app.js` も実行します。日英ページの要素ID、メタデータ、favicon、ローカル資産参照、JavaScript構文を検査できます。

## 注意

- ΔEVEは各行の内部前提（コア預金の満期、通貨間の相関、期限前返済のモデル）に大きく依存します。横比較は目安です。
- 感応度スライダーは線形近似です。コンベクシティや行動オプションは反映されず、米ドルのショック幅（+200bp）も区別していません。
- 公開情報を整理した分析用プロトタイプであり、投資助言ではありません。

今後の候補は `BACKLOG.md` で優先順位を管理します。

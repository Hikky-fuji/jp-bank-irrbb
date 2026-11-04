"""バーゼルⅢ開示PDFから IRRBB1（銀行勘定の金利リスク）表を抽出する。

使い方:
    python scripts/extract_irrbb.py path/to/disclosure.pdf [more.pdf ...]

PDF内で "IRRBB1" を含むページをすべて探し、6シナリオの ΔEVE / ΔNII と
Tier1（または自己資本）の額を当期・前期の2列ずつ JSON で出力する。
1つのPDFに連結・単体・子銀行の表が複数あることが多いので、出力された
各ヒットのページ番号と前後の文脈を見て、使う表を選ぶこと。
"""
from __future__ import annotations

import json
import re
import sys

from pypdf import PdfReader

ROWS = [
    ("up", "上方パラレルシフト"),
    ("down", "下方パラレルシフト"),
    ("steepener", "スティープ化"),
    ("flattener", "フラット化"),
    ("short_up", "短期金利上昇"),
    ("short_down", "短期金利低下"),
    ("max", "最大値"),
]

# "1,214,544" / "△ 244,287" / "▲1,234" / "―" / "／" / "0"
NUM = r"(?:[△▲]\s?)?\d{1,3}(?:,\d{3})*|―|－|-|／"


def to_int(tok: str) -> int | None:
    tok = tok.replace(" ", "")
    if tok in ("―", "－", "-", "／"):
        return None
    neg = tok[0] in "△▲"
    v = int(tok.lstrip("△▲").replace(",", ""))
    return -v if neg else v


def parse_table(text: str) -> dict:
    """IRRBB1 以降のテキストから行ごとの数値を取り出す。

    行の列順は開示様式どおり [ΔEVE当期, ΔEVE前期, ΔNII当期, ΔNII前期]。
    スティープ化以下の行は ΔEVE のみ。
    """
    # 説明文中の "表IRRBB1は…" ではなく、表見出し "IRRBB1：金利リスク" から読む
    k = text.find("IRRBB1：")
    body = text[k if k >= 0 else text.find("IRRBB1"):]
    out: dict = {"eve": {"current": {}, "prior": {}}, "nii": {"current": {}, "prior": {}}}
    for key, label in ROWS:
        # 行末までに限定（空欄行が次行の項番を拾わないように）
        m = re.search(re.escape(label) + r"((?:[ \t]+(?:" + NUM + r"))+)[ \t]*(?:\n|$)", body)
        if not m:
            continue
        vals = [to_int(t) for t in re.findall(NUM, m.group(1))]
        if len(vals) >= 1:
            out["eve"]["current"][key] = vals[0]
        if len(vals) >= 2:
            out["eve"]["prior"][key] = vals[1]
        if key in ("up", "down", "max") and len(vals) >= 4:
            out["nii"]["current"][key] = vals[2]
            out["nii"]["prior"][key] = vals[3]
    cap = re.search(r"(Tier\s?1\s?資本の額|自己資本の額)((?:[ \t]+(?:" + NUM + r")){1,2})", body)
    if cap:
        vals = [to_int(t) for t in re.findall(NUM, cap.group(2))]
        out["capital_label"] = cap.group(1).replace(" ", "")
        out["capital"] = {"current": vals[0], "prior": vals[1] if len(vals) > 1 else None}
    period = re.findall(r"(20\d\d年\d{1,2}月末|20\d\d年度末?)", body[:400])
    if period:
        out["period_labels"] = period[:2]
    return out


def extract(path: str) -> list[dict]:
    hits = []
    reader = PdfReader(path)
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        if "IRRBB1" not in text:
            continue
        table = parse_table(text)
        if not table["eve"]["current"]:
            continue  # 説明文だけのページ
        k = text.find("IRRBB1")
        table.update(
            file=path,
            pdf_page=i + 1,
            context=re.sub(r"\s+", " ", text[max(0, k - 160):k])[-160:],
        )
        if table.get("capital", {}).get("current"):
            eve_max = table["eve"]["current"].get("max")
            if eve_max is not None:
                table["eve_max_to_capital_pct"] = round(eve_max / table["capital"]["current"] * 100, 2)
        hits.append(table)
    return hits


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    results = [h for p in sys.argv[1:] for h in extract(p)]
    json.dump(results, sys.stdout, ensure_ascii=False, indent=2)
    print()


if __name__ == "__main__":
    main()

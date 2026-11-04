import json
import re
import struct
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).parents[1]
DOCS = ROOT / "docs"
APP = (DOCS / "app.js").read_text()
REQUIRED_IDS = set(re.findall(r"Q\(['\"]([\w-]+)['\"]\)", APP))
errors = []


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.lang = None
        self.title = False
        self.og = set()
        self.icon = False
        self.assets = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        if tag == "title":
            self.title = True
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag == "meta" and attrs.get("property", "").startswith("og:"):
            self.og.add(attrs["property"])
        if tag == "link" and "icon" in attrs.get("rel", "").split():
            self.icon = True
        for key in ("href", "src"):
            value = attrs.get(key)
            if value:
                self.assets.append(value)


def validate_page(path, expected_lang):
    parser = PageParser()
    parser.feed(path.read_text())
    label = path.relative_to(ROOT)
    if parser.lang != expected_lang:
        errors.append(f"{label}: html lang must be {expected_lang}")
    if not parser.title:
        errors.append(f"{label}: missing title")
    required_og = {"og:title", "og:description", "og:type", "og:url"}
    if not required_og <= parser.og:
        errors.append(f"{label}: missing OGP tags {sorted(required_og - parser.og)}")
    if not parser.icon:
        errors.append(f"{label}: missing favicon")
    duplicates = sorted({item for item in parser.ids if parser.ids.count(item) > 1})
    if duplicates:
        errors.append(f"{label}: duplicate ids {duplicates}")
    missing = sorted(REQUIRED_IDS - set(parser.ids))
    if missing:
        errors.append(f"{label}: ids used by app.js are missing {missing}")
    for reference in parser.assets:
        parsed = urlparse(reference)
        if parsed.scheme or reference.startswith("#"):
            continue
        target = (DOCS / parsed.path.lstrip("/")).resolve() if reference.startswith("/") else (path.parent / parsed.path).resolve()
        if parsed.path.endswith("/"):
            target /= "index.html"
        if not target.is_file():
            errors.append(f"{label}: missing local asset {reference}")


validate_page(DOCS / "index.html", "en")
validate_page(DOCS / "ja/index.html", "ja")

manifest = json.loads((DOCS / "site.webmanifest").read_text())
for item in manifest.get("icons", []):
    target = DOCS / item.get("src", "").lstrip("/")
    if not target.is_file():
        errors.append(f"site.webmanifest: missing icon {item.get('src')}")
        continue
    declared = item.get("sizes", "").split("x")
    if len(declared) == 2 and target.read_bytes()[:8] == b"\x89PNG\r\n\x1a\n":
        width, height = struct.unpack(">II", target.read_bytes()[16:24])
        if [str(width), str(height)] != declared:
            errors.append(f"site.webmanifest: {target.name} dimensions do not match {item.get('sizes')}")

if errors:
    raise SystemExit("\n".join(errors))

print(f"OK: 2 language pages, {len(REQUIRED_IDS)} app element ids, local assets present")

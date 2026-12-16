#!/usr/bin/env python3
"""Fetch freely licensed portraits from Wikimedia Commons for real historical figures.

Saves 600px thumbnails into public/portraits/<id>.jpg and writes a manifest JSON with
the licence, author/credit and source URL. Images whose licence is not free are skipped.
Run manually: python3 scripts/fetch_portraits.py
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "portraits")
OUT_JSON = os.path.join(ROOT, "research", "sources", "portraits-manifest.json")
UA = "GuerraColonialGame/0.1 (educational game research; contact: studio@local)"

PEOPLE = {
    "salazar": "António de Oliveira Salazar",
    "tomas": "Américo Tomás",
    "botelho": "Júlio Botelho Moniz",
    "moreira": "Adriano Moreira",
    "nogueira": "Alberto Franco Nogueira",
    "caetano": "Marcelo Caetano",
    "galvao": "Henrique Galvão",
    "delgado": "Humberto Delgado",
    "vassalo": "Manuel Vassalo e Silva",
    "roberto": "Holden Roberto",
    "cabral": "Amílcar Cabral",
    "neto": "Agostinho Neto",
}

FREE_HINTS = ("public domain", "pd", "cc0", "cc by", "cc-by", "cc by-sa", "cc-by-sa", "cc by 4.0", "cc by-sa 4.0", "cc by-sa 3.0", "cc by 3.0")
BAD_HINTS = ("fair use", "non-free", "nonfree", "copyright")


def get_json(url, tries=4):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(2.5 * (i + 1))
    raise last


def download(url, path):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as r, open(path, "wb") as f:
        f.write(r.read())


def strip_html(s):
    return re.sub(r"<[^>]+>", "", s or "").strip()


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    manifest = {}
    if os.path.exists(OUT_JSON):
        manifest = json.load(open(OUT_JSON, encoding="utf-8"))
    for pid, title in PEOPLE.items():
        if pid in manifest and os.path.exists(os.path.join(OUT_DIR, pid + ".jpg")):
            continue
        try:
            summ = get_json("https://pt.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(title, safe=""))
            orig = (summ.get("originalimage") or {}).get("source") or (summ.get("thumbnail") or {}).get("source")
            if not orig:
                print(f"{pid}: no image on page '{title}'")
                continue
            orig = orig.split("?")[0]
            filename = urllib.parse.unquote(orig.rsplit("/", 1)[-1])
            api = (
                "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo"
                "&iiprop=url|extmetadata&iiurlwidth=600&titles=" + urllib.parse.quote("File:" + filename)
            )
            data = get_json(api)
            pages = data.get("query", {}).get("pages", {})
            page = next(iter(pages.values()))
            info = (page.get("imageinfo") or [{}])[0]
            meta = info.get("extmetadata", {})
            if not meta:
                local = get_json(
                    "https://pt.wikipedia.org/w/api.php?action=query&format=json&prop=imageinfo"
                    "&iiprop=url|extmetadata&iiurlwidth=600&titles=" + urllib.parse.quote("File:" + filename)
                )
                lpage = next(iter(local.get("query", {}).get("pages", {}).values()), {})
                linfo = (lpage.get("imageinfo") or [{}])[0]
                if linfo:
                    info = linfo
                    meta = linfo.get("extmetadata", {})
            lic = strip_html((meta.get("LicenseShortName") or {}).get("value", ""))
            artist = strip_html((meta.get("Artist") or {}).get("value", ""))
            credit = strip_html((meta.get("Credit") or {}).get("value", ""))
            low = lic.lower()
            if any(b in low for b in BAD_HINTS) or not any(h in low for h in FREE_HINTS):
                print(f"{pid}: SKIP licence '{lic}' ({filename})")
                continue
            thumb = info.get("thumburl") or info.get("url")
            dest = os.path.join(OUT_DIR, f"{pid}.jpg")
            download(thumb, dest)
            manifest[pid] = {
                "id": pid,
                "person": title,
                "file": f"/portraits/{pid}.jpg",
                "sourcePage": info.get("descriptionurl", ""),
                "sourceFile": filename,
                "license": lic,
                "author": artist or credit or "Wikimedia Commons",
            }
            print(f"{pid}: OK '{lic}' author='{(artist or credit)[:60]}' size={os.path.getsize(dest)}")
            time.sleep(2.5)
        except Exception as e:  # noqa: BLE001
            print(f"{pid}: ERROR {e}")
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"wrote {len(manifest)} portraits -> {OUT_JSON}")


if __name__ == "__main__":
    sys.exit(main())

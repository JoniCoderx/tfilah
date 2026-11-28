"""A small picture of the first page of every PDF in tools/pdf-list.json, and its page count, for the downloads page.
Run after tools/build-pdfs.js: python3 tools/pdf-thumbs.py   (needs pdftoppm and pdfinfo, from poppler-utils)
Output: pdf/thumbs/<file>.webp (240px wide) and pdf/meta.json {file: {"pages": n, "kb": size}}."""
import json, os, re, subprocess, tempfile
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
PDF = os.path.join(ROOT, "pdf")
os.makedirs(os.path.join(PDF, "thumbs"), exist_ok=True)
meta = {}
for it in json.load(open(os.path.join(ROOT, "tools", "pdf-list.json"), encoding="utf-8")):
    for v in it["versions"]:
        f = os.path.join(PDF, v["file"] + ".pdf")
        if not os.path.exists(f):
            continue
        info = subprocess.run(["pdfinfo", f], capture_output=True, text=True).stdout
        pages = int(re.search(r"Pages:\s+(\d+)", info).group(1))
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(["pdftoppm", "-r", "60", "-png", "-f", "1", "-l", "1", "-singlefile", f, os.path.join(d, "p")], check=True)
            im = Image.open(os.path.join(d, "p.png")).convert("RGB")
        # the top of the first page is what shows the prayer: the mark, the title and the first lines
        w, h = im.size
        im = im.crop((0, 0, w, int(w * 0.75))).resize((240, 180), Image.LANCZOS)
        im.save(os.path.join(PDF, "thumbs", v["file"] + ".webp"), "WEBP", quality=72, method=6)
        meta[v["file"]] = {"pages": pages, "kb": round(os.path.getsize(f) / 1024)}
json.dump(meta, open(os.path.join(PDF, "meta.json"), "w"), indent=0, sort_keys=True)
print(len(meta), "thumbnails")

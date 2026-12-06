"""Looks inside every PDF in pdf/ (the files people download), not only at whether it opens.
Run after tools/build-pdfs.js: python3 tools/check-pdfs.py   (needs pdftoppm and pdftotext, from poppler-utils)
Reports a file when: a page that is not the last stops above three quarters of the page (in December 2026 a design
element printed on every page and took a quarter of it); the closing line is missing or appears more than once;
the closing line sits alone on the last page; a page ends on a short line that ends in a colon (a heading or an
instruction parted from its text). The last check reads extracted text and can raise a false alarm: look at the page."""
import glob, os, re, subprocess, sys, tempfile
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
bad = 0
files = sorted(glob.glob(os.path.join(ROOT, "pdf", "*.pdf")))
for f in files:
    notes = []
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["pdftoppm", "-r", "30", "-gray", "-png", f, os.path.join(d, "p")], check=True, stderr=subprocess.DEVNULL)
        pages = sorted(glob.glob(os.path.join(d, "p-*.png")), key=lambda x: int(x.rsplit("-", 1)[1][:-4]))
        fill = []
        for p in pages:
            im = Image.open(p).convert("L"); w, h = im.size; px = im.load()
            rows = [y for y in range(int(h * 0.925)) if any(px[x, y] < 140 for x in range(0, w, 2))]   # above the page number
            fill.append(round(max(rows) / h, 2) if rows else 0)
    short = [i + 1 for i, v in enumerate(fill[:-1]) if v < 0.75]
    if short: notes.append(f"pages that end early: {short} (fill {fill})")
    text = subprocess.run(["pdftotext", f, "-"], capture_output=True, text=True).stdout
    if text.count("הודפס מתוך תפילה") != 1: notes.append("the closing line is missing or repeated")
    pp = [x for x in text.split("\f") if x.strip()]
    if len(pp) > 1 and len(re.sub(r"\s", "", pp[-1])) < 90: notes.append("the closing line is alone on the last page")
    for i, pg in enumerate(pp[:-1]):
        lines = [re.sub("[‪-‮]", "", l).strip() for l in pg.strip().split("\n") if l.strip()]
        lines = [l for l in lines if not re.match(r"^tfilah\.com · \d+ / \d+$", l)]
        if lines and len(lines[-1]) < 60 and lines[-1].endswith(":") and not re.search("[ְ-ׇ]", lines[-1]):
            notes.append(f"page {i + 1} ends on: {lines[-1]}")
    if notes:
        bad += 1; print(os.path.basename(f)); [print("   ", n) for n in notes]
print(f"{len(files)} PDF files, {bad} to look at")
sys.exit(0)

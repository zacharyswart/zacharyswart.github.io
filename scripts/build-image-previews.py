"""Generate lightweight WebP previews without changing full-size JPEGs."""

from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent.parent
html = (ROOT / "index.html").read_text()
sources = set()
for path in re.findall(r'(?:src|data-fullsrc|data-full-src)="(/images/[^"]+)"', html):
    path = urlsplit(path).path
    if path.startswith("/images/previews/"):
        path = path.replace("/images/previews/", "/images/", 1)
        path = str(Path(path).with_suffix(".jpg"))
    if path.endswith(".jpg"):
        sources.add(path)

original_bytes = 0
preview_bytes = 0
for path in sorted(sources):
    source = ROOT / path.lstrip("/")
    properties = subprocess.run(
        ["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(source)],
        check=True, capture_output=True, text=True,
    ).stdout
    width = int(re.search(r"pixelWidth: (\d+)", properties).group(1))
    height = int(re.search(r"pixelHeight: (\d+)", properties).group(1))
    if path.startswith("/images/resume/"):
        scale = min(1, 1280 / width)
        quality = 82
    else:
        if path.startswith(("/images/logos/", "/images/recommendations/")):
            limit, quality = 96, 65
        elif path.startswith("/images/projects/"):
            limit, quality = 640, 65
        else:
            limit, quality = 560, 55
        scale = min(1, limit / max(width, height))
    target = ROOT / "images/previews" / Path(path).relative_to("/images").with_suffix(".webp")
    target.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["cwebp", "-quiet", "-q", str(quality), "-m", "6", "-metadata", "none",
         "-resize", str(round(width * scale)), str(round(height * scale)),
         str(source), "-o", str(target)],
        check=True,
    )
    original_bytes += source.stat().st_size
    preview_bytes += target.stat().st_size

print(f"{len(sources)} previews: {original_bytes:,} -> {preview_bytes:,} bytes "
      f"({100 * (1 - preview_bytes / original_bytes):.1f}% smaller)")

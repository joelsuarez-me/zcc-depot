"""Render the vector report layouts without decoding oversized raster decorations."""
from pathlib import Path
import pymupdf

source = Path("attached_assets/Realtime_dashboard_(1)_1794938200527.pdf")
out = Path("generated-artifacts/realtime-review")
out.mkdir(parents=True, exist_ok=True)
doc = pymupdf.open(source)
page = doc[0]
images = page.get_images(full=True)
for image in images:
    xref, _, width, height = image[:4]
    if width > 1000 or height > 1000:
        doc.update_object(xref, "<< /Type /XObject /Subtype /Form /BBox [0 0 1 1] /Resources << >> >>")
        doc.update_stream(xref, b"")
print("Removed oversized raster decorations for layout inspection", flush=True)
page = doc.reload_page(page)
page.get_pixmap(matrix=pymupdf.Matrix(.1, .1), alpha=False).save(out / "board-layout.png")
print("Rendered board layout", flush=True)

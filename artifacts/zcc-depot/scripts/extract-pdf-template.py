"""Prepare small, local PDF assets; no runtime font/CDN requests.

Usage: python scripts/extract-pdf-template.py TEMPLATE.pdf DM-Sans-variable.ttf
Fonts are instantiated at the template's 9pt optical size and Latin-subsetted.
"""
import base64
import io
import json
import sys
from pathlib import Path

import pymupdf
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = Path(__file__).resolve().parents[1]
pdf = pymupdf.open(sys.argv[1])
result = {}
for name, weight in [("regular", 400), ("bold", 700), ("display", 800)]:
    font = instantiateVariableFont(TTFont(sys.argv[2]), {"opsz": 9, "wght": weight}, inplace=True)
    options = subset.Options()
    options.name_IDs = ["*"]
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=list(range(32, 384)) + [0x2022, 0x2713, 0x2019, 0x2014, 0x2192])
    sub.subset(font)
    buffer = io.BytesIO()
    font.save(buffer)
    result[name] = base64.b64encode(buffer.getvalue()).decode()

# Crop the original illustration, without its report-specific captions/claims.
art = pdf[0].get_pixmap(matrix=pymupdf.Matrix(1.7, 1.7), clip=pymupdf.Rect(155, 130, 600, 542))
result["cover"] = "data:image/jpeg;base64," + base64.b64encode(art.tobytes("jpeg", jpg_quality=90)).decode()
out = root / "src/assets/pdf-template"
out.mkdir(parents=True, exist_ok=True)
(out / "assets.json").write_text(json.dumps(result, separators=(",", ":")))
print(f"Wrote {out / 'assets.json'}")

"""Our own pictures for emoji, as a small colour font (COLR v0, works in every browser of the game).

  pip install fonttools brotli && python3 scripts/icon-font.py

The system emoji for a mushroom is a poisonous fly agaric. The font draws an edible boletus for the same
character instead, so every text, list and button shows it with no change to the strings. src/index.css loads it
for these characters only; without it the browser falls back to its own emoji.
Each picture is a list of [colour, SVG path] in a 100 x 100 box, back to front.
"""
import json

from fontTools.colorLib.builder import buildCOLR, buildCPAL
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path

OUT = "src/assets/fonts/aquaterra-icons.woff2"
MUSHROOM = json.load(open("src/game/forage/mushroom.json"))  # the forest and the kitchen draw the same picture
ICONS = {0x1F344: ("mushroom", MUSHROOM)}
UPM, WIDTH, SCALE, LEFT, BASE = 1000, 1250, 11.4, 55, 940  # as wide as a system emoji, a little below the baseline

glyphs, order, cmap, layers, palette = {}, [".notdef"], {}, {}, []
glyphs[".notdef"] = TTGlyphPen(None).glyph()
for code, (name, shapes) in ICONS.items():
    order.append(name)
    cmap[code] = name
    base = TTGlyphPen(None)
    layers[name] = []
    for i, (colour, path) in enumerate(shapes):
        if colour not in palette:
            palette.append(colour)
        pen = TTGlyphPen(None)
        for p in (pen, base):  # the base glyph: a plain silhouette
            parse_path(path, TransformPen(Cu2QuPen(p, 1.0), (SCALE, 0, 0, -SCALE, LEFT, BASE)))
        order.append(f"{name}.{i}")
        glyphs[f"{name}.{i}"] = pen.glyph()
        layers[name].append((f"{name}.{i}", palette.index(colour)))
    glyphs[name] = base.glyph()

fb = FontBuilder(UPM, isTTF=True)
fb.setupGlyphOrder(order)
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({g: (WIDTH, getattr(glyphs[g], "xMin", 0) or 0) for g in order})
fb.setupHorizontalHeader(ascent=950, descent=-250)
fb.setupNameTable({"familyName": "AquaTerra Icons", "styleName": "Regular"})
fb.setupOS2(sTypoAscender=950, sTypoDescender=-250, usWinAscent=950, usWinDescent=250)
fb.setupPost()
rgba = lambda c: tuple(int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)) + (1.0,)
fb.font["COLR"] = buildCOLR(layers, version=0)
fb.font["CPAL"] = buildCPAL([[rgba(c) for c in palette]])
fb.font.flavor = "woff2"
fb.save(OUT)
print(OUT, "ok")

"""Rebuild the two Latin WOFF2 files using fonttools[woff] from the repo root."""
from pathlib import Path
from shutil import copyfile
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

web = Path(__file__).resolve().parent
source = web.parents[1] / "node_modules/@fontsource-variable/newsreader"
dest = web / "app/type"
dest.mkdir(exist_ok=True)
copyfile(source / "LICENSE", dest / "Newsreader-LICENSE.txt")

css = []
for style in ("normal", "italic"):
    font = TTFont(source / f"files/newsreader-latin-wght-{style}.woff2")
    # Preserve the whole Latin character map and the variable weights used in Atlas.
    chars = set(font.getBestCmap())
    instantiateVariableFont(font, {"wght": (400, 550)}, inplace=True)
    options = subset.Options()
    options.layout_features = ["kern", "liga", "clig", "calt", "mark", "mkmk", "ccmp", "locl"]
    options.name_IDs += [13, 14]
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=chars)
    sub.subset(font)
    out = dest / f"newsreader-{style}.woff2"
    font.save(out)
    assert set(TTFont(out).getBestCmap()) == chars
    print(out.name, len(chars), out.stat().st_size)
    stylesheet = "wght.css" if style == "normal" else "wght-italic.css"
    blocks = (source / stylesheet).read_text().split("/*")
    for block in blocks[1:]:
        # Keep the same descriptor across all ranges so Chromium groups
        # the faces together before matching each glyph.
        block = block.replace("200 800", "400 550")
        if "newsreader-latin-wght-" in block:
            block = block.replace(
                f"./files/newsreader-latin-wght-{style}.woff2", f"./{out.name}"
            )
        else:
            filename = block.split("./files/")[1].split(")")[0]
            copyfile(source / "files" / filename, dest / filename)
            block = block.replace("./files/", "./")
        css.append("/*" + block)
(dest / "newsreader.css").write_text("".join(css))

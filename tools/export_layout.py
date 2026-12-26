"""Export the portfolio PNGs directly with KLayout 0.30.14 (pip install klayout).

Run from any directory. All distances are in micrometres unless stated.
The view settings and ruler annotations are local to the view. The source
GDS is opened for display only.
"""
from pathlib import Path

import klayout.db as db
import klayout.lay as lay


OUT = Path(__file__).resolve().parents[1] / "assets" / "photonics"
view = lay.LayoutView()
cv = view.cellview(view.load_layout(str(OUT / "chip.gds"), True))
layout = cv.layout()
assert layout.dbu == 0.001
silicon = layout.layer(1, 0)

for key, value in {
    "background-color": "#091929",
    "grid-grid-color": "#1a364b",
    "grid-axis-color": "#355168",
    "grid-ruler-color": "#d1e5f4",
    "grid-style1": "dotted-lines",
    "grid-density": "1",
    "ruler-color": "#ffd078",
}.items():
    view.set_config(key, value)

for layer in view.each_layer():
    layer.visible = layer.source.startswith("1/")
    if layer.visible:
        layer.frame_color = 0x78F4DC
        layer.fill_color = 0x39D7CB
        layer.dither_pattern = 9


def ruler(x1, y1, x2, y2):
    marker = lay.Annotation()
    marker.p1, marker.p2 = db.DPoint(x1, y1), db.DPoint(x2, y2)
    marker.style = lay.Annotation.StyleArrowBoth
    marker.outline = lay.Annotation.OutlineDiag
    marker.main_position = lay.Annotation.PositionCenter
    if y1 == y2:
        marker.main_xalign = lay.Annotation.AlignCenter
        marker.main_yalign = lay.Annotation.AlignBottom
        marker.fmt = f"{x2 - x1:g} µm"
    else:
        marker.main_xalign = lay.Annotation.AlignRight
        marker.main_yalign = lay.Annotation.AlignCenter
        marker.fmt = f"{(y2 - y1) * 1000:.0f} nm"
    view.insert_annotation(marker)


def export(cell, name, width, height, x, y, span, resolution):
    cv.cell = layout.cell(cell)
    view.max_hier()
    dx, dy = span / 2, span / 2 * height / width
    box = db.DBox(x - dx, y - dy, x + dx, y + dy)
    view.save_image_with_options(
        str(OUT / f"klayout-{name}.png"), width, height, 0, 1, resolution, box, False
    )
    view.clear_annotations()


for key in ("a", "b", "b0"):
    cell = "DC_" + key.upper()
    polygons = db.Region(layout.cell(cell).begin_shapes_rec(silicon))
    # Read the four rail edges at x = 22 µm from the 1 nm database grid.
    sample = polygons & db.Region(db.Box(22000, -3000, 22001, 3000))
    lower, upper = sorted((p.bbox() for p in sample.each()), key=lambda box: box.bottom)
    assert upper.height() == lower.height() == 450
    assert upper.bottom - lower.top == (200 if key == "a" else 140)
    ruler(22, lower.top * layout.dbu, 22, upper.bottom * layout.dbu)
    ruler(23, upper.bottom * layout.dbu, 23, upper.top * layout.dbu)
    export(cell, f"gap-{key}", 1680, 1050, 22.5, 0, 3, 0.25)

    # Keep original vertices. Grid rounding makes short bend segments collinear
    # with the coupler. Merging those edges would overstate its design length.
    edges = sorted((min(e.p1.x, e.p2.x) / 1000, max(e.p1.x, e.p2.x) / 1000)
                   for shape in layout.cell(cell).shapes(silicon).each()
                   for e in shape.polygon.each_edge()
                   if e.p1.y == e.p2.y == upper.bottom and e.length() >= 1000)
    assert edges == ([(20, 29.962)] if key == "a" else [(20, 24), (42, 52)])
    if key == "b":
        hero_edges = edges
    for start, end in edges:
        ruler(start, 3, end, 3)
    export(cell, key, 1600, 900, 24.981 if key == "a" else 36, 0,
           24 if key == "a" else 40, 0.25)

# Turn on the existing port text. Keep the separate metadata layer hidden.
for layer in view.each_layer():
    if layer.source.startswith("11/"):
        layer.visible = True
        layer.frame_color = layer.fill_color = 0x90C6FF

for start, end in hero_edges:
    ruler(start, 248, end, 248)
export("CHIP", "ports", 1920, 1140, 22, 252.35, 74, 0.25)
for start, end in hero_edges:
    ruler(start, 248, end, 248)
export("CHIP", "inputs", 1520, 1680, 21, 271.8, 76, 0.25)
export("CHIP", "chip", 2700, 2376, 123.5, 156, 375, 0.35)

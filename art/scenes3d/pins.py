"""Collects the places of all town pictures into scripts/bl/town-pins.js"""
import json, pathlib
H = pathlib.Path(__file__).resolve().parent
d = {f.name[:-10]: json.loads(f.read_text()) for f in sorted(H.glob("town-*.pins.json"))}
for k in list(d):
    for t in ("day", "night"): d.setdefault(k.rsplit("-", 1)[0] + "-" + t, d[k])
(H.parents[1] / "scripts/bl/town-pins.js").write_text("/* made by art/scenes3d/pins.py: where each place is on the picture, in percent */\nwindow.BL_TOWN.PINS = " + json.dumps(d, separators=(",", ":")) + ";\n")

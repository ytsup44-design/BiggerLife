"""Two updates must never use the same internal name: the later one would silently replace the earlier one."""
import re, pathlib, collections
ROOT = pathlib.Path(__file__).resolve().parents[2]
FILES = {f.name: f.read_text() for f in (ROOT / "scripts/bl").glob("*.js")}

def dup(rx, skip=()):
    seen = collections.defaultdict(set)
    for n, t in FILES.items():
        for m in re.findall(rx, t): seen[m].add(n)
        if rx.startswith("T"):
            for g in re.findall(r"\[([^\]]*)\]\.forEach\(\(k\) => \(T\.fx\[k\]", t):
                for m in re.findall(r'"(\w+)"', g): seen[m].add(n)
    return {k: v for k, v in seen.items() if len(v) > 1 and k not in skip}

def test_results_events_and_stories():
    assert dup(r"T\.fx\.(\w+) = ") == {}
    assert dup(r'T\.event\(\{ id: "([^"]+)"') == {}
    assert dup(r'T\.arc\("([^"]+)"') == {}

def test_styles():
    css = re.sub(r"/\*.*?\*/", "", (ROOT / "style/bl.css").read_text(), flags=re.S)
    n = collections.Counter(re.findall(r"(?:^|[}\s])(\.bl-(?:card|beat|hold|pcard|ringpad|swatches|photo))\s*\{[^}]*(?:width|height): \d+px", css))
    assert all(v == 1 for v in n.values()), n

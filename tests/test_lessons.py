"""Runs all Python code in the lessons and checks catalog links."""
import json, re, sys
from pathlib import Path
root = Path(__file__).parent.parent
bad = 0
for t in json.loads((root / "content/catalog.json").read_text("utf-8")):
    for l in t["lessons"]:
        if "file" not in l: continue
        f = root / "content" / t["id"] / f"{l['file']}.md"
        md = f.read_text("utf-8")
        for s in re.findall(r'data-sim="([\w-]+)"', md): assert (root / f"sims/{s}.js").exists(), s
        for code in re.findall(r"```python\n(.*?)```", md, re.S):
            print(f"== {l['id']}")
            try: exec(compile(code, str(f), "exec"), {})
            except Exception as e: bad += 1; print("ERROR", type(e).__name__, e)
sys.exit(bad)

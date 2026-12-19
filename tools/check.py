#!/usr/bin/env python3
"""Project checks for Level Up. Run before every commit; CI runs it too.

  python3 tools/check.py

Checks:
  1. site/index.html exists.
  2. Every local file referenced from HTML/CSS (src=, href=, url()) and every literal
     "tex/", "music/", "fonts/", "vendor/" path in JS exists in site/.
  3. External URLs are on the allow-list (no new CDNs, see DECISIONS D-007).
  4. Version consistency: APPVER in the game code == latest vN in CHANGELOG.md == STATE.md
     == every ?v=<n> on local css/js links in index.html.
  5. JavaScript syntax of inline <script> blocks and site/**/*.js (needs Node; skipped otherwise).

Exit code 1 on errors. Warnings do not fail the check.
"""
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
ALLOWED_HOSTS = {"fonts.googleapis.com", "fonts.gstatic.com", "www.w3.org"}
# Files the code references that are known to be missing. Reported as warnings, not errors.
# Every entry must also be listed under "Known issues" in docs/STATE.md. Remove when fixed.
KNOWN_MISSING = {"voice/index2.json"}

errors, warnings = [], []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def read(p):
    return p.read_text(encoding="utf-8", errors="replace")


def site_files(*exts):
    return [p for p in SITE.rglob("*") if p.is_file() and p.suffix in exts and "vendor" not in p.parts]


def check_index():
    if not (SITE / "index.html").is_file():
        err("site/index.html is missing")
        return False
    return True


def is_local(ref):
    return not re.match(r"^(?:[a-z]+:|//|#|data:|blob:|\$\{|javascript:)", ref, re.I) and ref.strip() != ""


def check_local_refs():
    attr = re.compile(r"""\b(?:src|href)\s*=\s*["']?([^"'\s>]+)""", re.I)
    cssurl = re.compile(r"""url\(\s*["']?([^"')]+)["']?\s*\)""", re.I)
    jspath = re.compile(r"""["'`]((?:tex|music|fonts|vendor|voice|css|js|assets)/[A-Za-z0-9_./-]+\.[A-Za-z0-9]{2,5})["'`]""")
    checked = 0
    for f in site_files(".html", ".css", ".js"):
        text = read(f)
        refs = set(jspath.findall(text))
        if f.suffix == ".css":
            refs |= set(cssurl.findall(text))
        if f.suffix == ".html":
            # markup and CSS only: inline JS builds HTML strings that would give false hits
            markup = re.sub(r"<script\b[^>]*>.*?</script>", "", text, flags=re.S | re.I)
            refs |= set(attr.findall(markup)) | set(cssurl.findall(markup))
        for ref in refs:
            ref = ref.split("#")[0].split("?")[0]
            if not is_local(ref) or "+" in ref or "${" in ref:
                continue
            base = SITE if not ref.startswith("./") and f.suffix == ".js" else f.parent
            target = (base / ref).resolve()
            checked += 1
            if not target.exists() and not (SITE / ref).exists():
                if ref in KNOWN_MISSING:
                    warn(f"{f.relative_to(ROOT)}: known missing file '{ref}' (see docs/STATE.md)")
                    continue
                err(f"{f.relative_to(ROOT)}: missing local file '{ref}'")
    return checked


def check_external_urls():
    url = re.compile(r"""https?://([A-Za-z0-9.-]+)""")
    for f in site_files(".html", ".css", ".js"):
        for host in sorted(set(url.findall(read(f)))):
            if host not in ALLOWED_HOSTS:
                err(f"{f.relative_to(ROOT)}: external host '{host}' is not allowed (vendor it; see D-007)")


def check_versions():
    vers = set()
    for f in site_files(".html", ".js"):
        vers |= set(re.findall(r"\bAPPVER\s*=\s*(\d+)\b", read(f)))
    if not vers:
        warn("no APPVER=<n> found in site/ code")
        return
    if len(vers) > 1:
        err(f"several different APPVER values in site/: {sorted(vers)}")
    ver = max(int(v) for v in vers)

    cl = ROOT / "CHANGELOG.md"
    m = re.search(r"^## v(\d+)\b", read(cl), re.M) if cl.exists() else None
    if not m:
        err("CHANGELOG.md has no '## vN' entry")
    elif int(m.group(1)) != ver:
        err(f"APPVER={ver} in code but the latest CHANGELOG version is v{m.group(1)}")

    # cache-busting: every "?v=<n>" on local css/js links in index.html must be the game version
    for m in re.finditer(r'(?:src|href)="([^":]+\.(?:js|css))\?v=(\d+)"', read(SITE / "index.html")):
        if int(m.group(2)) != ver:
            err(f"site/index.html: {m.group(1)}?v={m.group(2)} but APPVER={ver} (update every ?v= when the version changes)")

    st = ROOT / "docs" / "STATE.md"
    m = re.search(r"\*\*Current version:\*\*\s*v(\d+)", read(st)) if st.exists() else None
    if not m:
        warn("docs/STATE.md has no '**Current version:** vN' line")
    elif int(m.group(1)) != ver:
        err(f"APPVER={ver} in code but docs/STATE.md says v{m.group(1)}")
    return ver


def check_js_syntax():
    node = shutil.which("node")
    if not node:
        warn("node not found: JavaScript syntax check skipped")
        return 0
    blocks = []
    script = re.compile(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", re.S | re.I)
    for f in site_files(".html"):
        for i, m in enumerate(script.finditer(read(f))):
            blocks.append((f"{f.relative_to(ROOT)} <script> #{i + 1}", m.group(1)))
    for f in site_files(".js"):
        blocks.append((str(f.relative_to(ROOT)), read(f)))
    with tempfile.TemporaryDirectory() as tmp:
        for i, (name, code) in enumerate(blocks):
            p = pathlib.Path(tmp) / f"b{i}.js"
            p.write_text(code, encoding="utf-8")
            r = subprocess.run([node, "--check", str(p)], capture_output=True, text=True)
            if r.returncode != 0:
                first = next((l for l in r.stderr.splitlines() if "Error" in l), r.stderr.strip()[:200])
                err(f"{name}: JavaScript syntax error: {first}")
    return len(blocks)


def main():
    if check_index():
        n_refs = check_local_refs()
        check_external_urls()
        ver = check_versions()
        n_js = check_js_syntax()
        print(f"checked {n_refs} local references, {n_js} script blocks/files, game version v{ver}")
    for w in warnings:
        print(f"WARN  {w}")
    for e in errors:
        print(f"ERROR {e}")
    print("check: FAILED" if errors else "check: OK")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Deterministic checks for every userscript in this repository."""
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
REQUIRED_KEYS = [
    "@name",
    "@namespace",
    "@version",
    "@description",
    "@author",
    "@license",
    "@match",
    "@run-at",
    "@grant",
    "@updateURL",
    "@downloadURL",
]
UNSAFE_SINKS = re.compile(r"\b(innerHTML|outerHTML|insertAdjacentHTML|eval)\b|new\s+Function\b")
MATCH_RE = re.compile(r"^https?://[^/\s]+/.*$")


def extract_meta(text: str) -> str | None:
    m = re.search(r"// ==UserScript==\n.*?// ==/UserScript==\n?", text, re.S)
    return m.group(0).strip() if m else None


def check_script(path: pathlib.Path) -> list[str]:
    errors: list[str] = []
    text = path.read_text(encoding="utf-8")
    meta = extract_meta(text)
    if not meta:
        return [f"{path}: missing ==UserScript== header"]

    meta_path = path.with_name(path.name.replace(".user.js", ".meta.js"))
    if not meta_path.exists():
        errors.append(f"{path}: missing companion {meta_path.name}")
    elif meta_path.read_text(encoding="utf-8").strip() != meta:
        errors.append(f"{path}: {meta_path.name} differs from .user.js header")

    keys = {}
    for line in meta.splitlines():
        m = re.match(r"^//\s+(@\S+)(?:\s+(.*))?$", line)
        if m:
            keys.setdefault(m.group(1), []).append((m.group(2) or "").strip())

    for k in REQUIRED_KEYS:
        if k not in keys:
            errors.append(f"{path}: missing metadata key {k}")

    for pattern in keys.get("@match", []):
        if not MATCH_RE.match(pattern):
            errors.append(f"{path}: invalid @match pattern {pattern!r}")

    for url_key, suffix in (("@updateURL", ".meta.js"), ("@downloadURL", ".user.js")):
        for u in keys.get(url_key, []):
            if "?" in u or "#" in u or not u.endswith(suffix):
                errors.append(f"{path}: {url_key} must end cleanly in {suffix}: {u}")

    if UNSAFE_SINKS.search(text):
        errors.append(f"{path}: contains Trusted-Types-unsafe sink")

    # Verify JS syntax via node --check
    res = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
    if res.returncode != 0:
        errors.append(f"{path}: node --check failed: {res.stderr.strip()}")

    # Verify CSS template literal brace balance
    m_css = re.search(r"const CSS = `([\s\S]*?)`;", text)
    if m_css:
        css = m_css.group(1)
        if css.count("{") != css.count("}"):
            errors.append(f"{path}: unbalanced CSS braces")
        if css.count("(") != css.count(")"):
            errors.append(f"{path}: unbalanced CSS parentheses")

    return errors


def main() -> int:
    scripts = sorted(ROOT.glob("*/*.user.js"))
    if not scripts:
        print("No userscripts found.", file=sys.stderr)
        return 1
    all_errors: list[str] = []
    for s in scripts:
        all_errors.extend(check_script(s))
    if all_errors:
        for e in all_errors:
            print("FAIL:", e, file=sys.stderr)
        return 1
    print(f"OK: {len(scripts)} userscripts verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

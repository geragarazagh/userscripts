# AGENTS.md

Repository of public userscripts by Herman Harazha (`geragarazagh/userscripts`).

## Structure

Each site lives in its own top-level folder (`youtube/`, `youtube-music/`, future sites follow the same pattern) with two files:
- `<slug>.user.js` — readable, unminified source with standard `==UserScript==` metadata.
- `<slug>.meta.js` — exact copy of the `==UserScript==` header for `@updateURL`.

## Invariants

- Cross-manager compatibility: must run cleanly in wBlock, Userscripts (Safari), Tampermonkey, Violentmonkey, and ScriptCat across desktop and mobile Safari, Chrome, Firefox, and Edge.
- No settings UI: strict minimalism matching the owner's own setup.
- Trusted Types & CSP safe: `@inject-into content`, `@grant none`, zero `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, or `new Function`. Create elements with `document.createElement` and `textContent`.
- Greasy Fork compliant: no minification, no obfuscation, no external main code loading; `@license MIT` required; `@updateURL` / `@downloadURL` point to raw GitHub URLs ending strictly in `.meta.js` / `.user.js` without query strings or fragments (Greasy Fork strips them automatically on sync).
- One function in one place (YouTube): subscribe only on channel pages, upload only in Studio, share keeps only link + copy.

## Verification

Run before committing or pushing:

```sh
python3 scripts/verify.py
```

Checks metadata headers, `.meta.js` parity, valid `@match` patterns, JavaScript syntax (`node --check`), CSS brace balance, and absence of unsafe DOM sinks.

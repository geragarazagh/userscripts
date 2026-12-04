// ==UserScript==
// @name         Clean Duolingo
// @namespace    https://github.com/geragarazagh/userscripts
// @version      1.0.1
// @description  Keeps only the Duolingo learning path and removes sidebars, leagues, quests, Super promos, and clutter on desktop and mobile.
// @author       Herman Harazha
// @license      MIT
// @match        https://www.duolingo.com/*
// @run-at       document-start
// @inject-into  content
// @grant        none
// @noframes
// @compatible   safari
// @compatible   chrome
// @compatible   firefox
// @compatible   edge
// @homepageURL  https://github.com/geragarazagh/userscripts
// @supportURL   https://github.com/geragarazagh/userscripts/issues
// @updateURL    https://raw.githubusercontent.com/geragarazagh/userscripts/main/duolingo/clean-duolingo.meta.js
// @downloadURL  https://raw.githubusercontent.com/geragarazagh/userscripts/main/duolingo/clean-duolingo.user.js
// ==/UserScript==

(() => {
    'use strict';

    const STYLE_ID = 'gh-clean-duolingo-style';

    const CSS = `
/* ── Left navigation rail (desktop) & bottom tab bar (mobile) ────────────── */
#root > div > div > div:has([data-test="home-nav"]):not(:has([data-test="home"])):not(:has([data-test="skill-path"])),
#root div:has(> [data-test="home-nav"]):not(:has([data-test="home"])):not(:has([data-test="skill-path"])) {
    display: none !important;
}

/* ── Right sidebar (stats, Super promo, leagues, quests, footer) & mobile top stats bar ─ */
[data-test="home"] > div:not(:has([data-test="skill-path"])),
#root div:has(> [data-test="streak-menu"]):not(:has([data-test="skill-path"])),
[data-test="footer-links"] {
    display: none !important;
}

/* ── Center the learning path once both sidebars are gone ────────────────── */
#root > div > div:has([data-test="home"]),
#root > div > div > div:has(> [data-test="home"]) {
    margin-left: 0 !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
    padding-bottom: 0 !important;
    width: 100% !important;
    max-width: none !important;
    display: flex !important;
    justify-content: center !important;
}

[data-test="home"] {
    width: 100% !important;
    max-width: 640px !important;
    margin-left: auto !important;
    margin-right: auto !important;
    padding-left: 16px !important;
    padding-right: 16px !important;
    justify-content: center !important;
}

[data-test="home"] > div:has([data-test="skill-path"]) {
    margin-left: auto !important;
    margin-right: auto !important;
    width: 100% !important;
    max-width: 592px !important;
}
`;

    function ensureStyle() {
        let style = document.getElementById(STYLE_ID);
        if (!style) {
            style = document.createElement('style');
            style.id = STYLE_ID;
            style.textContent = CSS;
        }
        const target = document.head || document.documentElement;
        if (target && style.parentNode !== target) {
            target.appendChild(style);
        }
    }

    ensureStyle();

    const observer = new MutationObserver(() => {
        if (document.head) {
            ensureStyle();
            observer.disconnect();
        }
    });
    if (document.documentElement) {
        observer.observe(document.documentElement, { childList: true });
    }
    document.addEventListener('DOMContentLoaded', ensureStyle, { once: true });
})();

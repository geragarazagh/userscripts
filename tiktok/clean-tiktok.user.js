// ==UserScript==
// @name         Clean TikTok
// @namespace    https://github.com/geragarazagh/userscripts
// @version      1.1.2
// @description  Cuts TikTok down to For You, Following, search and profiles: no Messages, Activity or LIVE tabs, badges or Open-in-App nags.
// @author       Herman Harazha
// @license      MIT
// @match        https://www.tiktok.com/*
// @match        https://m.tiktok.com/*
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
// @updateURL    https://raw.githubusercontent.com/geragarazagh/userscripts/main/tiktok/clean-tiktok.meta.js
// @downloadURL  https://raw.githubusercontent.com/geragarazagh/userscripts/main/tiktok/clean-tiktok.user.js
// ==/UserScript==

(() => {
    'use strict';

    const STYLE_ID = 'gh-clean-tiktok-style';

    const CSS = `
/* ── Desktop left sidebar: keep Search, For You, Following, Upload, Profile, More, Following accounts ── */
[data-gh-tt-hide="1"],
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-explore"]):not(:has([data-e2e="nav-foryou"])),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-friends"]):not(:has([data-e2e="nav-foryou"])),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-short-drama"]):not(:has([data-e2e="nav-foryou"])),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-live"]):not(:has([data-e2e="nav-foryou"])),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-messages"]):not(:has([data-e2e="nav-foryou"])),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-activity"]):not(:has([data-e2e="nav-foryou"])),
[data-e2e="nav-explore"],
[data-e2e="nav-friends"],
[data-e2e="nav-short-drama"],
[data-e2e="nav-live"],
[data-e2e="nav-messages"],
[data-e2e="nav-activity"],
[data-e2e="dm-total-unread-count"],
[class*="DivRedDotContainer"],
[class*="SupBadge"],
.TUXAlertBadgeDot,
[class*="SubMainNavFooterContainer"],
[class*="DivFooterContainer"]:has([data-e2e="copyright"]),
[data-e2e="side-nav-utilities"],
[data-e2e="side-nav-utilities-get-coin"],
[data-e2e="side-nav-utilities-get-app"],
.TUXTooltip-tooltip[role="tooltip"] {
    display: none !important;
}

/* ── Logo (no logos anywhere: his word 2026-12-14) and the More menu's creator / business / shop entries ──
   Matched by data-e2e and link targets, not by text, so any interface language works. */
[data-e2e="tiktok-logo"],
[class*="LiMoreButtonContainer"]:has(a[href*="effecthouse.tiktok.com"]),
[class*="LiMoreButtonContainer"]:has([data-e2e="live-tools"]),
[class*="LiMoreButtonContainer"]:has(a[href*="seller-"][href*="tiktok.com"]),
[class*="LiMoreButtonContainer"]:has([data-e2e="business-entrance"]),
[class*="LiMoreButtonContainer"]:has(a[href^="/promote/"]),
[class*="LiMoreButtonContainer"]:has([data-e2e="nav-more-menu_get-coins"]) {
    display: none !important;
}

/* ── CapCut ad pill under videos edited in CapCut (link to capcut.com) ───── */
a[href*="capcut.com"]:not([data-e2e="user-link"]) {
    display: none !important;
}

/* ── Cold load: TikTok paints a white shell before its dark theme loads (four white frames on a profile, 2026-12-14);
   in system dark mode the page starts dark instead. Desktop only: mobile web stays light by TikTok's design. ── */
@media (prefers-color-scheme: dark) and (min-width: 768px) {
    html:not([data-theme="light"]), html:not([data-theme="light"]) body {
        background-color: #000 !important; /* TikTok's own dark page colour, measured */
    }
}

/* ── Profile page: remove Promote post promo ─────────────────────────────── */
[data-e2e="promote-post-entrance"] {
    display: none !important;
}

/* ── Video page (desktop): remove "You may like" tab & related feed ──────── */
[class*="DivRelatedTabContainer"],
[data-e2e="video-detail-related-video"],
[class*="RightPanelHeader"] [class*="tux-tabbar__item-container"] > div:nth-child(2) {
    display: none !important;
}

/* ── Search page: remove LIVE section ────────────────────────────────────── */
[data-e2e="search_top-item-list"]:has([data-e2e="browse-live-player"]):not(:has(a[href*="/video/"])),
[data-e2e="browse-live-player"] {
    display: none !important;
}

/* ── Mobile Safari: kill "Open TikTok" / "Get the full app experience" nags ── */
#app-launch-skeleton,
div[class*="DivContainer"]:has([data-e2e="bottom-cta-container"]),
[data-e2e="bottom-cta-container"],
[class*="DivFloatButtonWrapper"],
[class*="DivCtaGuideWrapper"],
[data-e2e="discover-icon"],
[data-e2e="open-titok-icon"],
[data-e2e="dm-icon"],
[class*="DivOpenTikTokButtonWrapper"] {
    display: none !important;
}

footer[class*="FooterContainer"] {
    justify-content: space-around !important;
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

    let tried = { path: '', times: 0, at: 0 };
    function maybeSwitchToComments() {
        if (!/\/@[^/]+\/(video|photo)\/\d+/.test(location.pathname)) {
            tried.path = '';
            return;
        }
        const related = document.querySelector('[class*="DivRelatedTabContainer"]');
        if (!related) return;
        const tabs = document.querySelectorAll('[class*="RightPanelHeader"] button');
        if (tabs.length >= 2) {
            // Three times at most for each opening of a video, half a second apart: a press may come before TikTok listens.
            if (tried.path !== location.pathname) tried = { path: location.pathname, times: 0, at: 0 };
            if (tried.times >= 3 || Date.now() - tried.at < 500) return;
            tried.times += 1;
            tried.at = Date.now();
            tabs[0].click();
            setTimeout(tick, 600);
        }
    }

    const HIDE_NAV_E2E = '[data-e2e="nav-explore"],[data-e2e="nav-friends"],[data-e2e="nav-short-drama"],[data-e2e="nav-live"],[data-e2e="nav-messages"],[data-e2e="nav-activity"]';

    function hideSidebarItems() {
        const nav = document.querySelector('[class*="DivMainNavContainer"]');
        if (!nav) return;
        for (const child of nav.children) {
            // Judged anew each time: TikTok may put another item into the same node; one that holds For You is no item.
            const hide = child.querySelector(HIDE_NAV_E2E) && !child.querySelector('[data-e2e="nav-foryou"]');
            if (!!hide !== (child.getAttribute('data-gh-tt-hide') === '1')) {
                if (hide) child.setAttribute('data-gh-tt-hide', '1');
                else child.removeAttribute('data-gh-tt-hide');
            }
        }
    }

    function tick() {
        ensureStyle();
        hideSidebarItems();
        maybeSwitchToComments();
    }

    tick();

    // Once a frame at most, before it is painted: TikTok changes its page all the time.
    let queued = false;
    new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            tick();
        });
    }).observe(document, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', tick, { once: true });
    window.addEventListener('popstate', tick);
})();

// ==UserScript==
// @name         Clean TikTok
// @namespace    https://github.com/geragarazagh/userscripts
// @version      1.0.0
// @description  Removes TikTok sidebar clutter (Explore, Friends, Short dramas, LIVE, Messages, Activity, Get Coins/App, footer), Promote post, You may like recommendations, badges, and mobile Open-in-App nags.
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
/* ── Desktop left sidebar: keep Logo, Search, For You, Following, Upload, Profile, More ── */
[data-gh-tt-hide="1"],
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-explore"]),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-friends"]),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-short-drama"]),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-live"]),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-messages"]),
[class*="DivMainNavContainer"] > div:has([data-e2e="nav-activity"]),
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
[class*="DivUserContainer"]:has([data-e2e="following-accounts"]),
[class*="SubMainNavFooterContainer"],
[class*="DivFooterContainer"]:has([data-e2e="copyright"]),
[data-e2e="side-nav-utilities"],
[data-e2e="side-nav-utilities-get-coin"],
[data-e2e="side-nav-utilities-get-app"],
.TUXTooltip-tooltip[role="tooltip"] {
    display: none !important;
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
[data-e2e="search_top-item-list"]:has([data-e2e="browse-live-player"]),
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
[data-e2e="dm-icon"] {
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

    function maybeSwitchToComments() {
        if (!/\/@[^/]+\/(video|photo)\/\d+/.test(location.pathname)) return;
        const related = document.querySelector('[class*="DivRelatedTabContainer"]');
        if (!related) return;
        const tabs = document.querySelectorAll('[class*="RightPanelHeader"] button');
        if (tabs.length >= 2) {
            tabs[0].click();
        }
    }

    const HIDE_NAV_E2E = '[data-e2e="nav-explore"],[data-e2e="nav-friends"],[data-e2e="nav-short-drama"],[data-e2e="nav-live"],[data-e2e="nav-messages"],[data-e2e="nav-activity"]';

    function hideSidebarItems() {
        const nav = document.querySelector('[class*="DivMainNavContainer"]');
        if (!nav) return;
        for (const child of nav.children) {
            if (child.getAttribute('data-gh-tt-hide') === '1') continue;
            if (child.querySelector(HIDE_NAV_E2E)) {
                child.setAttribute('data-gh-tt-hide', '1');
            }
        }
    }

    function tick() {
        ensureStyle();
        hideSidebarItems();
        maybeSwitchToComments();
    }

    tick();

    const observer = new MutationObserver(() => {
        tick();
    });
    if (document.documentElement) {
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }
    document.addEventListener('DOMContentLoaded', tick, { once: true });
    window.addEventListener('popstate', tick);

    const origPush = history.pushState;
    history.pushState = function (...args) {
        const ret = origPush.apply(this, args);
        tick();
        return ret;
    };
    const origReplace = history.replaceState;
    history.replaceState = function (...args) {
        const ret = origReplace.apply(this, args);
        tick();
        return ret;
    };
})();

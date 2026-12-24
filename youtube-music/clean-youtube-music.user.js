// ==UserScript==
// @name         Clean YouTube Music
// @namespace    https://github.com/geragarazagh/userscripts
// @version      1.4.0
// @description  Opens YouTube Music on Library, without recommendations, mixes and downloads.
// @author       Herman Harazha
// @license      MIT
// @match        https://music.youtube.com/*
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
// @updateURL    https://raw.githubusercontent.com/geragarazagh/userscripts/main/youtube-music/clean-youtube-music.meta.js
// @downloadURL  https://raw.githubusercontent.com/geragarazagh/userscripts/main/youtube-music/clean-youtube-music.user.js
// ==/UserScript==

(() => {
    'use strict';

    const STYLE_ID = 'gh-clean-youtube-music-style';
    const LIBRARY_PATH = '/library';
    const LIBRARY_BROWSE_ID = 'FEmusic_library_landing';

    const isHomePath = (pathname) => pathname === '/' || pathname === '';

    // Cold-load redirect before any Home DOM or hero glow paints.
    // Sent back to / a fourth time within ten seconds (signed out, say): the page is left as YouTube Music gives it.
    let sentBack = false;
    function tooOften() {
        try {
            const KEY = 'gh-ytm-redirects';
            const recent = JSON.parse(sessionStorage.getItem(KEY) || '[]').filter((t) => Date.now() - t < 10000);
            sentBack = recent.length >= 3;
            sessionStorage.setItem(KEY, JSON.stringify([...recent, Date.now()]));
        } catch (_) {}
        return sentBack;
    }
    if (isHomePath(location.pathname) && !tooOften()) {
        if (document.documentElement) {
            document.documentElement.dataset.ghYtmHome = '1';
        }
        location.replace(LIBRARY_PATH + location.search + location.hash);
    }

    const CSS = `
/* ── Cold-load dark background & zero-flash Home suppression ─────────────── */
html,
body {
    background-color: #030303 !important;
    color-scheme: dark !important;
}

html[data-gh-ytm-home="1"] #browse-page,
html[data-gh-ytm-home="1"] .immersive-background,
#browse-page:not([hidden]) ytmusic-section-list-renderer:has(> #header > ytmusic-chip-cloud-renderer) > #contents,
#browse-page:not([hidden]) ytmusic-section-list-renderer:has(> #header > ytmusic-chip-cloud-renderer) > #continuations,
#browse-page:not([hidden]) ytmusic-section-list-renderer:has(> #header > ytmusic-chip-cloud-renderer) > #header > ytmusic-chip-cloud-renderer,
ytmusic-app-layout:has(#browse-page:not([hidden]) ytmusic-section-list-renderer > #header > ytmusic-chip-cloud-renderer) > #nav-bar-background,
ytmusic-browse-response:has(ytmusic-section-list-renderer > #header > ytmusic-chip-cloud-renderer) > #background.immersive-background {
    display: none !important;
}

/* ── Left guide & navigation layout ──────────────────────────────────────── */
ytmusic-app {
    --ytmusic-guide-width: 0px !important;
}

ytmusic-nav-bar .left-content {
    width: auto !important;
}

ytmusic-guide-renderer,
tp-yt-app-drawer#guide,
#mini-guide-background,
ytmusic-nav-bar #guide-button,
ytmusic-nav-bar #history-link,
a.app-install-link {
    display: none !important;
}

/* ── Library, search & artist shelves ────────────────────────────────────── */
ytmusic-browse-response ytmusic-tabs#tabs yt-formatted-string:nth-child(2),
ytmusic-carousel-shelf-basic-header-renderer:has(a[href="library"]) #more-content-button,
ytmusic-browse-response:has(ytmusic-immersive-header-renderer) ytmusic-carousel-shelf-renderer:has(a.image-wrapper[href^="channel/"]),
ytmusic-browse-response:has(ytmusic-immersive-header-renderer) ytmusic-carousel-shelf-renderer:has(a.image-wrapper[href^="playlist?list="]),
ytmusic-browse-response:has(ytmusic-immersive-header-renderer) ytmusic-carousel-shelf-renderer:has(a.image-wrapper[href^="watch?v="]),
ytmusic-card-shelf-renderer yt-button-renderer:has(path[d^="M18.364 4.222a1 1 0 011."]),
ytmusic-immersive-header-renderer yt-button-renderer:has(path[d^="M18.364 4.222a1 1 0 011."]),
ytmusic-immersive-header-renderer ytmusic-subscribe-button-renderer,
ytmusic-editable-playlist-detail-header-renderer ytmusic-responsive-header-renderer > div:not(#action-buttons) > yt-button-renderer,
ytmusic-responsive-header-renderer yt-avatar-stack-view-model,
ytmusic-responsive-header-renderer ytmusic-download-playlist-button-renderer,
ytmusic-two-column-browse-results-renderer #secondary ytmusic-carousel-shelf-renderer,
ytmusic-search-page iron-selector#chips > ytmusic-chip-cloud-chip-renderer:has(
    a[title*="подкаст" i],
    a[title*="podcast" i],
    a[title*="episode" i],
    a[title*="сері" i],
    a[title*="выпуск" i],
    a[title*="профіл" i],
    a[title*="профил" i],
    a[title*="profile" i],
    a[title*="від партнерів" i],
    a[title*="плейлистов YouTube Music" i],
    a[title*="featured playlist" i],
    a[title*="community playlist" i]
),
ytmusic-browse-response ytmusic-side-aligned-item-renderer {
    display: none !important;
}

/* ── Player, queue, likes & share ────────────────────────────────────────── */
ytmusic-like-button-renderer > yt-button-shape,
ytmusic-miniplayer dislike-button-view-model,
ytmusic-player-page tp-yt-paper-tabs tp-yt-paper-tab:nth-of-type(1n+3),
ytmusic-player-queue #steering-chips,
ytmusic-unified-share-panel-renderer yt-third-party-share-target-section-renderer {
    display: none !important;
}

/* ── Context menus (mixes, queue, library, downloads, pins, stats, delete) ─ */
ytmusic-menu-service-item-download-renderer,
ytmusic-menu-navigation-item-renderer:has(path[d^="M13.5 2.249a3 3 0 00-2.435"]),
ytmusic-menu-navigation-item-renderer:has(path[d^="M3.166 3.161a.75.75 0 011."]),
ytmusic-menu-service-item-renderer:has(path[d^="M6 2.86V5H3a1 1 0 00-1 1v12a1 1 0 102 0V"]),
ytmusic-menu-service-item-renderer:has(path[d^="M21 6.998a1 1 0 100-2H9a1 1 0 000 2h12ZM"]),
ytmusic-toggle-menu-service-item-renderer:has(path[d^="M14.25 1.5H3.75A1.5 1.5 0 002.25 3v12.66"]),
ytmusic-menu-popup-renderer #items:has(
    > ytmusic-menu-navigation-item-renderer path[d^="m11.47 2.47-7.75 7.75"],
    > ytmusic-menu-service-item-renderer path[d^="M8.25 1.5a6.75 6.75 0 104.232"]
) > :is(ytmusic-menu-navigation-item-renderer, ytmusic-menu-service-item-renderer):has(
    path[d^="M14.25 11.25A.75.75 0 0115"],
    path[d^="M14.25 2.25h-3V1.5a.75.75 0 00"],
    path[d^="M19 3h-4V2a1 1 0 00-1-1h-4a1"]
),
ytmusic-menu-service-item-renderer:has(path[d^="M15.153 1.508 15 1.5H3A1.5"]),
ytmusic-menu-service-item-renderer:has(path[d^="M9 .75a8.25 8.25 0 100 16.5A8.25 8.25 0 009 .75Zm0 1.5a6.75 6.75 0 016.185"]),
ytmusic-menu-service-item-renderer:has(path[d^="m3 2.25-.11.055c-.392.196-"]),
ytmusic-toggle-menu-service-item-renderer:has(path[d^="M15.755 4.724 8.775.694"]) {
    display: none !important;
}

/* ── Menus open without a flash: the rules above recognise items by their icons, which YouTube Music draws a few
   frames after the menu (measured 2026-12-14: three frames, ~50 ms, of all seven items). Any popup (item menus, the
   avatar menu) stays invisible while an icon holder in it is still empty (a nested :has(), the obvious way, is invalid CSS and was dropped); if an icon never comes, it shows anyway after 250 ms. ── */
ytmusic-popup-container tp-yt-iron-dropdown:has(yt-icon > span.yt-icon-shape:empty) {
    visibility: hidden;
    animation: gh-ytm-menu-reveal 0s linear 250ms forwards;
}

@keyframes gh-ytm-menu-reveal {
    to { visibility: visible; }
}

/* ── Avatar menu ─────────────────────────────────────────────────────────── */
ytmusic-multi-page-menu-renderer ytd-compact-link-renderer:has(a[href*="/t/terms"]),
ytmusic-multi-page-menu-renderer ytd-compact-link-renderer:has(a[href="/logout"]),
ytmusic-multi-page-menu-renderer ytd-compact-link-renderer:has(a[href="history"]),
ytmusic-multi-page-menu-renderer ytd-compact-link-renderer:has(a[href="paid_memberships"]),
ytmusic-multi-page-menu-renderer ytd-compact-link-renderer:has(a[href^="https://app.music.youtube.com"]),
ytmusic-multi-page-menu-renderer ytd-compact-link-renderer:has(path[d*="Zm.5 3h-.483a3.45"]),
ytmusic-multi-page-menu-renderer ytd-compact-link-renderer:has(path[d^="M12 4a7 7 0 016.941 6.089 5 5 0 01-.94 9.911"]),
ytmusic-multi-page-menu-renderer ytd-compact-link-renderer:has(path[d^="M19 2H5a4 4 0 00-4 4v10a4 4 0 004 4h2v1.604"]),
ytmusic-multi-page-menu-renderer ytd-compact-link-renderer:has(path[d^="M20 2H4a2 2 0 00-2 2v16a"]) {
    display: none !important;
}
`;

    function ensureStyle() {
        if (sentBack) return;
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

    let redirecting = false;
    function goLibrary(replace) {
        if (redirecting) return;
        // The logo: the app's own Library entry, hidden here but alive, so the page stays and the music with it. Told by
        // its icon. A script in Safari cannot call the page's own functions (below), and a reload would stop the song.
        // Not for Home itself: there the address must be replaced, or Back would lead into Home and out again.
        const icon = !replace && document.querySelector('ytmusic-guide-entry-renderer path[d^="M19 2H5a2 2 0 00-2 2v16.887"]');
        const entry = icon && icon.closest('tp-yt-paper-item');
        if (entry) {
            redirecting = true;
            setTimeout(() => { redirecting = false; }, 150);
            entry.click();
            return;
        }
        const app = document.querySelector('ytmusic-app');
        if (app && typeof app.navigate === 'function') {
            redirecting = true;
            try {
                app.navigate(LIBRARY_BROWSE_ID);
            } finally {
                setTimeout(() => { redirecting = false; }, 150);
            }
            return;
        }
        if (tooOften()) {
            const style = document.getElementById(STYLE_ID);
            if (style) style.remove();
            delete document.documentElement.dataset.ghYtmHome;
            return;
        }
        redirecting = true;
        if (replace) {
            location.replace(LIBRARY_PATH);
        } else {
            location.assign(LIBRARY_PATH);
        }
    }

    function syncHomeState() {
        if (sentBack) return;
        if (isHomePath(location.pathname)) {
            if (document.documentElement) {
                document.documentElement.dataset.ghYtmHome = '1';
            }
            goLibrary(true);
        } else if (document.documentElement && document.documentElement.dataset.ghYtmHome) {
            delete document.documentElement.dataset.ghYtmHome;
        }
    }

    ensureStyle();

    const headObserver = new MutationObserver(() => {
        if (document.head) {
            ensureStyle();
            headObserver.disconnect();
        }
    });
    if (document.documentElement) {
        headObserver.observe(document.documentElement, { childList: true });
    }

    document.addEventListener('DOMContentLoaded', () => {
        ensureStyle();
        syncHomeState();
    }, { once: true });

    // SPA navigation listeners (cover both YouTube Polymer events and History/Navigation API).
    window.addEventListener('yt-navigate-start', syncHomeState, true);
    window.addEventListener('yt-navigate-finish', syncHomeState, true);
    window.addEventListener('popstate', syncHomeState, true);
    if (window.navigation && typeof window.navigation.addEventListener === 'function') {
        window.navigation.addEventListener('navigatesuccess', syncHomeState);
    }

    // Intercept clicks on the top-left Music logo so it opens Library directly.
    document.addEventListener('click', (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }
        const target = event.target;
        if (!(target instanceof Element)) return;
        const logo = target.closest('ytmusic-nav-bar ytmusic-logo, ytmusic-nav-bar a.ytmusic-logo, ytmusic-nav-bar .left-content a');
        if (!logo) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (location.pathname !== LIBRARY_PATH) {
            goLibrary(false);
        }
    }, true);

    // Fallback watcher for SPA transitions that bypass standard events (e.g. account switch).
    let lastHref = location.href;
    const urlObserver = new MutationObserver(() => {
        if (location.href !== lastHref) {
            lastHref = location.href;
            syncHomeState();
        }
    });
    if (document.documentElement) {
        urlObserver.observe(document.documentElement, { subtree: true, childList: true });
    }
})();

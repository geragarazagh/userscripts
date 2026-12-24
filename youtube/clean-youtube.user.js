// ==UserScript==
// @name         Clean YouTube
// @namespace    https://github.com/geragarazagh/userscripts
// @version      1.6.1
// @description  Strips recommendations, autoplay, Shorts, promos, notifications, Subscribe and Dislike from YouTube, desktop and mobile.
// @author       Herman Harazha
// @license      MIT
// @match        https://www.youtube.com/*
// @match        https://m.youtube.com/*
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
// @updateURL    https://raw.githubusercontent.com/geragarazagh/userscripts/main/youtube/clean-youtube.meta.js
// @downloadURL  https://raw.githubusercontent.com/geragarazagh/userscripts/main/youtube/clean-youtube.user.js
// ==/UserScript==

(() => {
    'use strict';

    const STYLE_ID = 'gh-clean-youtube-style';

    // A Shorts link opens as an ordinary video: the player, no endless feed.
    function leaveShorts() {
        const m = location.pathname.match(/^\/shorts\/([\w-]{11})/);
        const t = new URLSearchParams(location.search).get('t');
        if (m) location.replace('/watch?v=' + m[1] + (t ? '&t=' + encodeURIComponent(t) : ''));
        return !!m;
    }
    if (leaveShorts()) return;
    window.addEventListener('yt-navigate-finish', leaveShorts, true);
    window.addEventListener('popstate', leaveShorts, true);

    const CSS = `
/* ── Cold-load dark background, skeletons & avatar loading flash ─────────── */
@media (prefers-color-scheme: dark) {
    html,
    body,
    ytd-app,
    ytd-masthead.shell,
    ytm-app {
        background-color: #0f0f0f !important;
        color-scheme: dark !important;
    }
}

html[dark],
html[dark] body,
html[dark] ytd-masthead.shell {
    background-color: #0f0f0f !important;
    color-scheme: dark !important;
}

#guide-skeleton,
#home-page-skeleton,
#home-container-skeleton,
#masthead-skeleton-icons,
#watch-page-skeleton,
.masthead-skeleton-icon {
    display: none !important;
}

/* Hide the tall empty grey avatar dropdown while YouTube fetches menu items */
ytd-popup-container tp-yt-iron-dropdown:has(ytd-multi-page-menu-renderer #spinner:not([hidden])) {
    visibility: hidden !important;
    opacity: 0 !important;
}

/* Menus open without a flash: several rules recognise menu items by their icons, which YouTube draws a frame after the
   menu (measured 2026-12-14 on the avatar menu: 12 of 15 icon holders still empty in the first frame, so 3 items showed,
   then 4). Any popup stays invisible while an icon holder in it is empty; if one never fills, it shows after 250 ms.
   (A nested :has() would be the direct way, but it is invalid CSS and the rule would be dropped.) */
ytd-popup-container tp-yt-iron-dropdown:has(yt-icon > span.yt-icon-shape:empty) {
    visibility: hidden;
    animation: gh-yt-menu-reveal 0s linear 250ms forwards;
}

@keyframes gh-yt-menu-reveal {
    to { visibility: visible; }
}

/* ── Layout adjustments ──────────────────────────────────────────────────── */
ytd-app {
    --ytd-mini-guide-width: 0px !important;
}

/* Remove hardcoded 72px mini-guide offset on fixed playlist headers once the mini-guide is hidden */
ytd-browse[page-subtype="playlist"][mini-guide-visible] ytd-playlist-header-renderer {
    left: 0 !important;
}

/* Clip Ambient Mode (#cinematics, scaled 1.5x) at the viewport edge once #secondary is hidden and #primary widens */
ytd-watch-flexy #columns,
ytd-watch-grid #columns {
    overflow-x: clip !important;
}

/* YouTube keeps #columns at least as wide as player + right column. The right column is hidden here, so at 150 % zoom
   the page scrolled sideways for an empty place (2026-12-20). */
ytd-watch-flexy #columns,
ytd-watch-flexy #primary {
    min-width: 0 !important;
}

/* Give the playlist panel breathing room when moved under the player into #below */
ytd-watch-flexy #below > ytd-playlist-panel-renderer:not([hidden]) {
    margin-top: 12px !important;
    margin-bottom: 12px !important;
}

ytd-popup-container ytd-multi-page-menu-renderer {
    max-height: none !important;
}

/* Prevent mobile YouTube from shifting video title 48px under the player when chips are hidden */
.related-chips-slot-wrapper,
.related-chips-slot-wrapper.slot-open {
    transform: none !important;
    transition: none !important;
}

/* Make standalone Like button a complete rounded pill once Dislike is hidden */
ytd-watch-metadata segmented-like-dislike-button-view-model like-button-view-model button,
ytd-watch-metadata segmented-like-dislike-button-view-model like-button-view-model yt-light-shape,
ytd-watch-metadata segmented-like-dislike-button-view-model like-button-view-model yt-light-touch-feedback-shape,
ytd-watch-metadata segmented-like-dislike-button-view-model like-button-view-model yt-touch-feedback-shape,
ytd-watch-metadata segmented-like-dislike-button-view-model like-button-view-model .yt-spec-touch-feedback-shape__stroke,
ytd-watch-metadata segmented-like-dislike-button-view-model like-button-view-model .yt-spec-touch-feedback-shape__fill,
ytm-slim-video-action-bar-renderer segmented-like-dislike-button-view-model like-button-view-model button,
ytm-slim-video-action-bar-renderer segmented-like-dislike-button-view-model like-button-view-model yt-touch-feedback-shape,
ytm-slim-video-action-bar-renderer segmented-like-dislike-button-view-model like-button-view-model .yt-spec-touch-feedback-shape__stroke,
ytm-slim-video-action-bar-renderer segmented-like-dislike-button-view-model like-button-view-model .yt-spec-touch-feedback-shape__fill {
    border-radius: 9999px !important;
}

ytd-watch-metadata segmented-like-dislike-button-view-model like-button-view-model button::after,
ytm-slim-video-action-bar-renderer segmented-like-dislike-button-view-model like-button-view-model button::after {
    display: none !important;
}

/* Single rounded search pill on desktop (drop duplicate right magnifier button) */
yt-searchbox.ytSearchboxComponentDesktop .ytSearchboxComponentSearchButton {
    display: none !important;
}

yt-searchbox.ytSearchboxComponentDesktop .ytSearchboxComponentInputBox {
    border-radius: 40px !important;
    border-right-width: 1px !important;
    border-right-style: solid !important;
    padding-right: 12px !important;
}

yt-searchbox.ytSearchboxComponentDesktop .ytSearchboxComponentInputBox:not(.ytSearchboxComponentInputBoxDark):not(.ytSearchboxComponentInputBoxHasFocus) {
    border-right-color: rgb(198, 198, 198) !important;
}

/* Stretch mobile search pill to the right edge with 12px margin matching the left back-arrow inset */
yt-searchbox.ytSearchboxComponentMweb .ytSearchboxComponentSearchButton {
    margin-right: 12px !important;
}

/* Mobile search (2026-12-16): on the home page YouTube's own search field, which it draws under a large logo in the middle of
   the page, stands in the top bar instead, edge to edge, without the logo, «What's new» and microphone. It has the place and
   height of the field YouTube opens on a tap, so nothing jumps. The bar's magnifier is hidden there (attribute set by the
   script below) and stays on every other page. */
ytm-search-bar-entry-point-view-model .search-bar-entry-point-top-image,
ytm-search-bar-entry-point-view-model .search-bar-entry-point-more-drawer-button,
ytm-search-bar-entry-point-view-model .search-bar-entry-point-voice-search-button,
html[data-gh-yt-home-search] .mobile-topbar-header:not([data-mode="searching"]) .topbar-button-search-button,
html:has(.mobile-topbar-header[data-mode="searching"]) ytm-search-bar-entry-point-view-model {
    display: none !important;
}
ytm-search-bar-entry-point-view-model .search-bar-entry-point-buttons {
    position: fixed !important;
    z-index: 4;
    top: 8px;
    left: 136px;
    right: 12px;
    width: auto !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
}
ytm-search-bar-entry-point-view-model .search-bar-entry-point-primary-button {
    box-sizing: border-box !important;
    flex: 1 1 auto !important;
    height: 32px !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 12px !important;
}
ytm-search-bar-entry-point-view-model .search-bar-entry-point-text {
    margin: 0 !important;
    padding: 0 !important;
    font-size: 15px !important;
}
.mobile-topbar-header[data-mode="search"] .search-bar,
.mobile-topbar-header .mobile-topbar-title {
    margin-left: 12px !important;
}

/* Mobile loading placeholders. A cold load draws div.ghost-…; a move inside the site (a tap on Home) draws video cards
   with empty titles, and other pages have GhostCard / GhostGrid components. The later ones are only made invisible:
   some of them are what YouTube watches to load the next page of a list. */
div[class^="ghost-"],
div[class*=" ghost-"] {
    display: none !important;
}
ytm-media-item:has(.media-item-headline-placeholder),
ytm-ghost-grid-view-model,
[class*="GhostGridViewModelHost"],
[class*="GhostCardHost"] {
    visibility: hidden !important;
}

/* ── Home feed & recommendations (desktop + mobile) ──────────────────────── */
ytd-browse[page-subtype="home"] ytd-rich-grid-renderer,
.tab-content[tab-identifier="FEwhat_to_watch"] .rich-grid-renderer-contents > :not(:has(ytm-search-bar-entry-point-view-model)),
.tab-content[tab-identifier="FEwhat_to_watch"] ytm-feed-filter-chip-bar-renderer,
ytd-rich-section-renderer:has(ytd-feed-nudge-renderer),
ytm-rich-item-renderer:has(> .feed-nudge-wrapper),
#below #related,
ytd-watch-flexy #related,
ytd-watch-grid #related,
ytd-watch-flexy #secondary:not(:has(ytd-live-chat-frame)):not(:has(ytd-playlist-panel-renderer:not([hidden]))):not(:has(ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"]:not([target-id="engagement-panel-ads"]))),
ytm-item-section-renderer[section-identifier="related-items"],
ytm-single-column-watch-next-results-renderer ytm-item-section-renderer:has(ytm-video-with-context-renderer),
ytm-single-column-watch-next-results-renderer ytm-item-section-renderer:has(yt-lockup-view-model),
ytm-single-column-watch-next-results-renderer ytm-video-with-context-renderer,
ytm-related-chip-cloud-renderer,
#player-endscreen-container,
ytm-fullscreen-related-videos-entry-point,
ytm-related-videos-carousel,
player-fullscreen-controls ytm-video-with-context-renderer,
player-fullscreen-controls yt-lockup-view-model,
player-fullscreen-controls [class*="related" i],
player-fullscreen-controls [class*="more-videos" i],
.fullscreen-more-videos-endpoint {
    display: none !important;
}

/* ── Player overlays, endscreen & extra gear items ───────────────────────── */
#movie_player :is(.html5-endscreen, .ytp-fullscreen-grid),
.html5-endscreen,
.ytp-endscreen-content,
.ytp-fullscreen-grid-stills-container,
.ytp-autonav-endscreen-countdown-overlay,
.ytp-pause-overlay,
.ytp-cards-button,
.ytp-cards-teaser,
.ytp-ce-element,
.ytp-ce-hide-button-container,
.ytp-suggested-action,
ytd-watch-flexy:has(ytd-playlist-panel-renderer[hidden]) .ytp-next-button,
.ytp-autonav-toggle,
.ytp-autonav-toggle-button-container,
.ytm-autonav-toggle-button-container,
.ytp-size-button,
.ytp-airplay-button,
.ytp-speedmaster-overlay,
.player-speedmaster-overlay,
[class*="speedmaster"],
.ytp-settings-menu .ytp-menuitem.ytp-drc-menu-item,
.ytp-settings-menu .ytp-menuitem:has(path[d^="M11.48 2.14 3.91 6.68"]),
.ytp-settings-menu .ytp-menuitem:has(path[d^="M12 .5C11.73 .5 11.48 .60"]),
.ytp-settings-menu .ytp-menuitem:has(path[d^="M9.65 6.00L9.5 6H2.5"]),
.ytp-settings-menu .ytp-menuitem:has(path[d^="M12.33 1.00C12.22 1.00"]),
.ytp-settings-menu .ytp-menuitem:has(path[d^="M16.67,4.31C19.3,5.92"]),
player-settings-menu yt-list-item-view-model:has(path[d^="M12.33 1.00C12.22 1.00"]),
player-settings-menu yt-list-item-view-model:has(path[d^="M16.67,4.31C19.3,5.92"]),
cinematic-setting-component,
stable-volume-toggle,
player-settings-menu > yt-list-item-view-model:nth-last-child(-1n+2) {
    display: none !important;
}

/* ── Shorts (desktop + mobile) ───────────────────────────────────────────── */
ytd-reel-shelf-renderer,
ytd-rich-shelf-renderer[is-shorts],
ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]),
ytd-rich-item-renderer:has(a[href^="/shorts/"]),
ytd-video-renderer:has(a[href^="/shorts/"]),
ytd-guide-entry-renderer:has(a[title="Shorts"]),
ytd-mini-guide-entry-renderer:has(a[href="/shorts/"]),
ytd-structured-description-content-renderer ytd-reel-shelf-renderer,
grid-shelf-view-model:has(a[href^="/shorts/"], ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2),
ytm-reel-shelf-renderer,
ytm-item-section-renderer:has(ytm-reel-shelf-renderer),
ytm-rich-section-renderer:has(ytm-reel-shelf-renderer),
ytm-rich-section-renderer:has(ytm-shorts-lockup-view-model),
ytm-shorts-lockup-view-model,
ytm-shorts-lockup-view-model-v2,
ytm-search ytm-video-with-context-renderer:has(a[href^="/shorts"]),
ytm-pivot-bar-item-renderer:has(> div.pivot-shorts),
[class*="ytReelChannelBarViewModel"] .ytSubscribeButtonViewModelContainer {
    display: none !important;
}

/* ── Ads, promos, playables, merch, courses & AI clutter ─────────────────── */
ytd-ad-slot-renderer,
ytd-banner-promo-renderer,
ytd-mealbar-promo-renderer,
ytd-statement-banner-renderer,
ytd-search-pyv-renderer,
ytd-merch-shelf-renderer,
#offer-module,
#ticket-shelf,
ytd-mini-game-card-view-model,
ytd-rich-section-renderer:has(ytd-mini-game-card-view-model),
ytd-video-description-course-section-renderer,
ytd-item-section-renderer ytd-post-renderer,
ytd-item-section-renderer:has(ytd-post-renderer):not(:has(ytd-video-renderer, ytd-channel-renderer, ytd-playlist-renderer, yt-lockup-view-model)),
ytm-mealbar-promo-renderer,
ytm-compact-link-renderer:has(> a[href="/premium"]),
#video-summary,
#expandable-metadata:has(path[d^="M480-80q0-83-31.5-156T363-363"]),
yt-button-view-model:has(path[d^="M480-80q0-83-31.5-156T363-363"]),
button-view-model:has(path[d^="M480-80q0-83-31.5-156T363-363"]),
.you-chat-entrypoint-button,
yt-video-description-youchat-section-view-model,
.ytSearchboxComponentAiSuggestionsContainer,
button-view-model:has(path[d^="M1 12c6.075 0 11 4.925 11 11"]),
yt-carousel-item-view-model:has(path[d^="M1 12c6.075 0"]),
ytm-expandable-metadata-renderer:has(path[d^="M1 12c6.075 0 11 4.925 11 11"]),
ytm-engagement-panel-section-list-renderer.video-description-ep-identifier .engagement-panel-section-list-footer-wrapper:has(yt-input-composer-button-view-model),
yt-input-composer-button-view-model {
    display: none !important;
}
/* Mobile action bar (yt-compactify-video-action-bar-view-model, seen 2026-12-14) measures every button and stays
   transparent (class ...Unmeasured, opacity 0) while one has no box: so «Ask» and Dislike there are taken out of the
   flow and made invisible, never display:none, or Like, Share and the rest vanish with them. Dislike's host kept its
   48 px slot while only its inner toggle was hidden, so Like stood apart from Share (his screenshot 2026-12-15). */
yt-compactify-video-action-bar-view-model dislike-button-view-model,
yt-compactify-video-action-bar-view-model button-view-model:has(path[d^="M480-80q0-83-31.5-156T363-363"]),
yt-compactify-video-action-bar-view-model button-view-model:has(path[d^="M1 12c6.075 0 11 4.925 11 11"]) {
    display: flex !important;
    position: absolute !important;
    visibility: hidden !important;
    pointer-events: none !important;
}

/* Mobile: a silent autoplay is stopped (script below), so «Turn on sound» would only cover the first frame */
body:has(> ytm-app) #movie_player .ytp-unmute {
    display: none !important;
}

/* ── «You» page: hide History shelf, header promo/channel actions, and library filter chips (desktop + mobile) ── */
ytd-browse[page-subtype="you"] ytd-rich-section-renderer:has(a[href="/feed/history"]),
ytd-browse[page-subtype="you"] yt-flexible-actions-view-model,
ytd-browse[page-subtype="you"] chip-bar-view-model,
yt-page-header-view-model:has(a[href="/premium_benefits"]) yt-flexible-actions-view-model,
.tab-content[tab-identifier="FElibrary"] yt-flexible-actions-view-model,
.tab-content[tab-identifier="FElibrary"] chip-bar-view-model,
[data-gh-yt-hide] {
    display: none !important;
}

/* ── Live chat: the frame showed one white frame while its document loaded (2026-12-14 load-frame test) ── */
@media (prefers-color-scheme: dark) {
    ytd-live-chat-frame iframe {
        color-scheme: dark;
        background: #0f0f0f;
    }
}

/* ── Mobile logo: a real link laid over YouTube's button, so a long press offers a new tab ── */
ytm-home-logo {
    position: relative;
}
ytm-home-logo > a[data-gh-yt-logo] {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: auto; /* the bar turns them off for its direct children */
}

/* ── Header, search & top bar ────────────────────────────────────────────── */
#voice-search-button,
.gsst_b,
.ytSearchboxComponentYtdTextInputAssistantWrapper,
ytd-notification-topbar-button-renderer,
ytd-masthead #end #buttons > ytd-button-renderer:not(:has(a[href*="accounts.google.com"])), /* Sign in stays */
yt-searchbox [client-ve-type="307188"],
yt-searchbox:has(input[name="search_query"]:placeholder-shown) .ytSearchboxComponentSuggestionsContainer,
.ytSearchboxComponentVoiceSearchWrapper,
.searchbox-voice-search-wrapper,
ytm-button-renderer:has(path[d^="M18.063 14.5a1"]),
a[href*="mweb_to_native"] {
    display: none !important;
}

/* ── Desktop sidebar: Watch later, Liked videos, YouTube Music, flat. Signed out there is no Watch later: «You» stays ── */
ytd-mini-guide-renderer,
ytd-guide-renderer #footer,
ytd-guide-section-renderer:not(:has(a[href="/feed/you"], a[href="/playlist?list=WL"], a[href^="https://music.youtube.com"])),
ytd-guide-section-renderer > #items > ytd-guide-entry-renderer:not(:has(a[href="/feed/you"], a[href^="https://music.youtube.com"])),
ytd-guide-collapsible-section-entry-renderer:not(:has(a[href="/feed/you"], a[href^="https://music.youtube.com"])),
ytd-guide-collapsible-section-entry-renderer #expander-collapser-button,
ytd-guide-collapsible-section-entry-renderer:has(a[href="/playlist?list=WL"], a[href^="https://music.youtube.com"]) > #header,
ytd-guide-collapsible-section-entry-renderer #section-items > ytd-guide-downloads-entry-renderer,
ytd-guide-collapsible-section-entry-renderer #section-items > ytd-guide-entry-renderer:not([data-gh-yt-liked]):not(:has(a[href="/playlist?list=WL"], a[href^="https://music.youtube.com"])) {
    display: none !important;
}

/* On home the sidebar is always shown (no menu button, no slide-in, no dimming) at every zoom.
   Below 1313px (e.g. 150% zoom on a 1728pt Mac), YouTube switches #guide to an overlay drawer (top:-120px, z-index:2030)
   with a duplicate logo in #header that painted over the masthead and clipped the left edge of the search box.
   Docking the overlay drawer below the 56px masthead (matching [persistent]) removes the overlap and duplicate logo. */
html[data-gh-yt-home] ytd-masthead #guide-button,
html[data-gh-yt-home] ytd-masthead.shell #menu-icon,
html[data-gh-yt-home] tp-yt-app-drawer#guide #header #guide-button {
    display: none !important;
}
/* Keep 1ms instead of transition:none so YouTube's transitionend handler still fires and stamps ytd-guide-renderer */
html[data-gh-yt-home] tp-yt-app-drawer#guide,
html[data-gh-yt-home] tp-yt-app-drawer#guide #contentContainer,
html[data-gh-yt-home-closing] tp-yt-app-drawer#guide:not([persistent]),
html[data-gh-yt-home-closing] tp-yt-app-drawer#guide:not([persistent]) #contentContainer {
    transition-duration: 1ms !important;
}
html[data-gh-yt-home] tp-yt-app-drawer#guide:not([persistent]) {
    top: 56px !important;
    width: var(--app-drawer-width, 240px) !important;
    z-index: 2019 !important;
    pointer-events: none !important;
}
html[data-gh-yt-home] tp-yt-app-drawer#guide:not([persistent]) #contentContainer {
    top: 0 !important;
    padding-top: 0 !important;
}
html[data-gh-yt-home] tp-yt-app-drawer#guide:not([persistent]) #header {
    display: none !important;
}
html[data-gh-yt-home] tp-yt-app-drawer#guide:not([persistent]) > * {
    pointer-events: auto;
}
html[data-gh-yt-home] tp-yt-app-drawer#guide:not([persistent]) > #scrim,
html[data-gh-yt-home-closing] tp-yt-app-drawer#guide:not([persistent]) > #scrim {
    display: none !important;
}
html[data-gh-yt-home-closing] tp-yt-app-drawer#guide:not([persistent]) #contentContainer {
    visibility: hidden !important;
}

/* Suppress mini-guide morph animation (naked icons flashing without labels) when collapsing the persistent sidebar.
   Keep a 1ms duration instead of transition:none so YouTube's transitionend handler still fires and removes [opened]. */
tp-yt-app-drawer#guide[mini-guide-transition-enabled][persistent] #guide-content.ytd-app {
    transition-duration: 1ms !important;
}
tp-yt-app-drawer#guide[mini-guide-transition="collapse"] #contentContainer {
    visibility: hidden !important;
}

/* Both groups stay open, whatever state YouTube remembers for them */
ytd-guide-collapsible-section-entry-renderer:has(a[href="/playlist?list=WL"], a[href^="https://music.youtube.com"]) #section-items-wrapper {
    display: block !important;
    height: auto !important;
    max-height: none !important;
    overflow: visible !important;
    opacity: 1 !important;
    visibility: visible !important;
}

ytd-guide-collapsible-section-entry-renderer:has(a[href="/playlist?list=WL"], a[href^="https://music.youtube.com"]) #section-items {
    display: flex !important;
    flex-direction: column !important;
    margin-left: 0 !important;
    padding-left: 0 !important;
    border-left: none !important;
}

ytd-guide-collapsible-section-entry-renderer #section-items > ytd-guide-entry-renderer {
    opacity: 1 !important;
    visibility: visible !important;
    pointer-events: auto !important;
}

ytd-guide-entry-renderer[data-gh-yt-liked] {
    order: 1;
}

ytd-guide-collapsible-section-entry-renderer #section-items::before,
ytd-guide-collapsible-section-entry-renderer #section-items > ytd-guide-entry-renderer::before {
    display: none !important;
}

/* ── Avatar menu (keep Google Account, Switch account, Studio, Settings; preserve Switch Account submenu) ─── */
ytd-multi-page-menu-renderer:has(ytd-active-account-header-renderer) > #container > #sections > yt-multi-page-menu-section-renderer:not(:has(a[href^="https://myaccount.google.com/"]:not([href*="yourdata"]), a[href^="https://studio.youtube.com"], a[href="/account"], path[d^="M20 2H8a2 2 0 00-2 2v12"])),
ytd-multi-page-menu-renderer:has(ytd-active-account-header-renderer) > #container > #sections ytd-compact-link-renderer:not(:has(a[href^="https://myaccount.google.com/"]:not([href*="yourdata"]), a[href^="https://studio.youtube.com"], a[href="/account"], path[d^="M20 2H8a2 2 0 00-2 2v12"])),
ytd-multi-page-menu-renderer:has(ytd-active-account-header-renderer) > #container > #sections ytd-toggle-theme-compact-link-renderer,
ytd-compact-link-renderer:has(a[href*="families.youtube.com"]),
ytd-compact-link-renderer:has(a[href^="/paid_memberships"]),
ytd-compact-link-renderer:has(a[href^="/premium_benefits"]) {
    display: none !important;
}

/* ── Watch page actions, share, comments & chapters ──────────────────────── */
ytd-watch-metadata #sponsor-button,
ytd-watch-metadata #subscribe-button,
ytd-watch-metadata dislike-button-view-model,
ytd-watch-metadata ytd-menu-renderer:has(#top-level-buttons-computed yt-button-view-model path[d^="M10 3.158V7.51"]):has(#flexible-item-buttons yt-button-view-model path[d^="M19 2H5a2"]) > yt-button-shape,
yt-share-panel-header-renderer #community-post,
yt-share-target-renderer:not(:has(path[d^="m21.41,23.29l"])),
yt-third-party-share-target-section-renderer :is(#scroll-button-back, #scroll-button-forward),
ytd-comment-view-model:not([data-gh-yt-own]) #action-menu,
ytd-comment-view-model #dislike-button,
ytd-macro-markers-info-item-renderer #menu,
ytd-macro-markers-list-item-renderer #share-button,
ytd-video-description-infocards-section-renderer :is(a#header, #social-links),
ytd-menu-service-item-renderer:has(path[d^="M20 2H4a2 2 0 00-2 2v16a2"]),
ytd-menu-service-item-renderer:has(path[d^="m4 2.999-.146.073A"]),
.ytwAnimatedSubscribeButtonFlexContainer,
button-view-model:has(path[d^="m4 2.999-.146."]),
toggle-button-view-model:has(path[d^="m11.31 2 .392."]),
c3-icon.YtmCommentRendererActionIcon:has(path[d^="m11.31 2 .392."]),
ytm-button-renderer:has(path[d^="m4 2.999-.146."]),
ytm-menu-item:has(path[d^="M10.68 1.844"]),
ytm-menu-item:has(path[d^="m11.31 2 .392."]),
ytm-playlist-panel-entry-point,
ytm-video-description-infocards-section-renderer {
    display: none !important;
}

/* ── Channels, search & playlists ────────────────────────────────────────── */
yt-subscribe-button-view-model,
.ytFlexibleActionsViewModelAction:has(yt-subscribe-button-view-model),
yt-flexible-actions-view-model:has(> .ytFlexibleActionsViewModelAction:only-child > yt-subscribe-button-view-model),
ytd-subscribe-button-renderer,
ytm-subscribe-button-renderer,
ytd-channel-renderer #subscribe-button,
ytd-grid-channel-renderer #subscribe,
ytd-about-channel-renderer #flagging-button,
yt-tab-shape:is([tab-title="YouTube Shorts"], [tab-title="Shorts"], [tab-title="Courses"], [tab-title="Курси"], [tab-title="Курсы"], [tab-title="Posts"], [tab-title="Community"], [tab-title="Дописи"], [tab-title="Записи"], [tab-title="Сообщество"]),
ytd-search ytd-horizontal-card-list-renderer,
ytd-search ytd-secondary-search-container-renderer,
ytd-search ytd-shelf-renderer,
ytd-browse[page-subtype="playlist"] chip-bar-view-model:not(#header > *),
ytd-playlist-header-renderer ytd-download-playlist-button-renderer,
ytd-playlist-header-renderer:has(a[href*="list=LL"], a[href*="list=WL"]) ytd-menu-renderer,
yt-section-list-renderer chip-bar-view-model,
yt-content-preview-image-view-model thumbnail-overlay-button-view-model {
    display: none !important;
}

/* ── Mobile bottom bar, menus & settings (keep only Switch account inside /select_site) ─── */
ytm-pivot-bar-item-renderer:has(> div.pivot-subs),
ytm-chip-cloud-chip-renderer[chip-style="STYLE_EXPLORE_LAUNCHER_CHIP"],
:not(ytm-multi-page-menu-section-renderer) > ytm-compact-link-renderer,
bottom-sheet-container ytm-menu-item:not(:has(path)):not(:has(a[href="/select_site"])),
yt-flexible-actions-view-model button-view-model:has(path[d^="M12 23c6.075 0 11-4.925"]),
yt-flexible-actions-view-model:has(path[d^="M15.293 3.293"]) button-view-model:has(path[d^="M12 3a1 1 0 00-1 1v7H4"]),
yt-list-item-view-model:has(a[href*="studio.youtube.com"]),
yt-list-item-view-model:has(a[href="/feed/history"]),
yt-list-item-view-model:has(a[href="/feed/playlists"]),
yt-list-item-view-model:has(path[d^="M12 2a1 1 0 00-1 1v11.586"]),
yt-list-item-view-model:has(path[d^="M9 2a5 5 0 100 10A5"]),
yt-list-item-view-model:has(path[d^="m4 2.999-.146."]),
yt-list-view-model:has(path[d^="M9 2a5 5 0 100 10A5"]) yt-list-item-view-model:has(path[d^="M19 2H5a2"]),
ytm-settings > :not(button.setting-generic-category:has(path[d^="M20 2H8a2 2 0 00-2 2v12"])) {
    display: none !important;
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

    // Keep the stylesheet mounted in <head> once it parses.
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

    // Disable YouTube hold-for-2x speed (mouse hold, Spacebar hold, and mobile touch hold)
    const PLAYER_CONTROL_SELECTOR = [
        '.ytp-chrome-top',
        '.ytp-chrome-bottom',
        '.ytp-popup',
        '.ytp-settings-menu',
        '.ytp-contextmenu',
        '.ytp-fullscreen-quick-actions',
        'yt-player-quick-action-buttons',
        '.ytp-cards-teaser',
        '.ytp-ce-element',
        '.ytp-paid-content-overlay',
        '.ytp-scrubber-container',
        '.ytp-progress-bar-container',
        '.ytp-volume-panel',
        '.caption-window', // subtitles are dragged out of the way
        'ytd-miniplayer', // and so is the small player
        'ytm-custom-control',
        'button',
        'a',
        'input',
        'select',
        'textarea',
        '[role="button"]',
        '[role="slider"]',
        '[role="menuitem"]',
    ].join(', ');

    function getDeepActiveElement() {
        let el = document.activeElement;
        while (el && el.shadowRoot && el.shadowRoot.activeElement) {
            el = el.shadowRoot.activeElement;
        }
        return el;
    }

    function isEditableOrControl(el) {
        if (!el) return false;
        if (el.isContentEditable) return true;
        const tag = el.tagName;
        if (
            tag === 'INPUT' ||
            tag === 'TEXTAREA' ||
            tag === 'SELECT' ||
            tag === 'BUTTON' ||
            tag === 'A' ||
            tag === 'SUMMARY'
        ) {
            return true;
        }
        const role = el.getAttribute && el.getAttribute('role');
        if (
            role === 'textbox' ||
            role === 'searchbox' ||
            role === 'combobox' ||
            role === 'button' ||
            role === 'slider' ||
            role === 'link' ||
            role === 'menuitem' ||
            role === 'menuitemradio' || // speed, quality and subtitles in the player's menu
            role === 'menuitemcheckbox' ||
            role === 'radio' ||
            role === 'checkbox' ||
            role === 'switch' ||
            role === 'tab' ||
            role === 'option'
        ) {
            return true;
        }
        return false;
    }

    function getActivePlayerVideo() {
        const video = document.querySelector('#movie_player video, .html5-video-player video');
        if (!video || video.readyState === 0 || video.offsetWidth === 0) return null;
        return video;
    }

    // Desktop mouse hold: stop mousedown on video surface before YouTube starts its 2x timer
    // (click and dblclick still fire natively for play/pause and fullscreen)
    window.addEventListener(
        'mousedown',
        (event) => {
            if (event.button !== 0) return;
            const target = event.target;
            if (!target || !target.closest) return;
            const player = target.closest('#movie_player, .html5-video-player');
            if (!player) return;
            if (target.closest(PLAYER_CONTROL_SELECTOR)) return;
            if (player.classList.contains('ytp-webgl-spherical')) return; // a 360° video is turned by dragging the picture

            const openPopup = player.querySelector('.ytp-settings-menu, .ytp-contextmenu');
            if (openPopup && openPopup.offsetWidth > 0) return;

            event.stopImmediatePropagation();
        },
        true
    );

    // Desktop Spacebar hold: handle play/pause on initial keydown and block repeat/keyup
    function shouldHandleSpace(event) {
        if (event.code !== 'Space' && event.key !== ' ') return false;
        if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return false;
        if (isEditableOrControl(getDeepActiveElement())) return false;
        // A channel's trailer: Space scrolls the page, unless a video plays in the miniplayer.
        if (/^\/(@|channel\/|c\/|user\/)/.test(location.pathname) && !/\/live\/?$/.test(location.pathname)
            && !document.querySelector('ytd-miniplayer[active]')) return false;
        return getActivePlayerVideo() !== null;
    }

    window.addEventListener(
        'keydown',
        (event) => {
            if (!shouldHandleSpace(event)) return;
            const video = getActivePlayerVideo();
            if (!video) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            if (!event.repeat) {
                if (video.paused) {
                    video.play().catch(() => {});
                } else {
                    video.pause();
                }
            }
        },
        true
    );

    window.addEventListener(
        'keyup',
        (event) => {
            if (!shouldHandleSpace(event)) return;
            event.preventDefault();
            event.stopImmediatePropagation();
        },
        true
    );

    // Mobile touch hold: preserve native tap/swipe gestures while reverting speedmaster rate changes
    let touchHoldActive = false;
    let touchHoldTimer = 0;
    let preHoldRate = 1;
    let restoringRate = false;

    window.addEventListener(
        'touchstart',
        (event) => {
            const target = event.target;
            if (!target || !target.closest) return;
            if (!target.closest('#movie_player, .html5-video-player, #player-container-id')) return;
            if (target.closest('player-settings-menu, bottom-sheet-container, .ytp-settings-menu')) return;
            const video = getActivePlayerVideo();
            if (!video) return;

            clearTimeout(touchHoldTimer);
            preHoldRate = video.playbackRate;
            touchHoldActive = true;
        },
        true
    );

    function endTouchHold() {
        if (!touchHoldActive) return;
        clearTimeout(touchHoldTimer);
        touchHoldTimer = setTimeout(() => {
            touchHoldActive = false;
        }, 250);
    }

    window.addEventListener('touchend', endTouchHold, true);
    window.addEventListener('touchcancel', endTouchHold, true);

    document.addEventListener(
        'ratechange',
        (event) => {
            if (!touchHoldActive || restoringRate) return;
            const video = event.target;
            if (!video || video.tagName !== 'VIDEO') return;
            if (Math.abs(video.playbackRate - preHoldRate) > 0.01) {
                restoringRate = true;
                try {
                    video.playbackRate = preHoldRate;
                } catch (_) {}
                restoringRate = false;
            }
        },
        true
    );

    // Mobile: no silent autoplay (his word 2026-12-15). Safari lets m.youtube.com start a video only muted when no tap
    // started it; YouTube then shows «Turn on sound» and its first tap anywhere on the picture turns the sound on, not
    // the controls. Such a start is stopped here, so the video waits on its first frame and the first tap plays it with
    // sound (measured: a paused muted-autoplay video starts unmuted on a tap). A tap in the player lifts the guard.
    if (location.hostname === 'm.youtube.com') {
        let playerTapped = false;
        window.addEventListener('pointerdown', (event) => {
            if (event.isTrusted && event.target instanceof Element && event.target.closest('#movie_player')) playerTapped = true;
        }, true);
        document.addEventListener('play', (event) => {
            const video = event.target;
            if (!(video instanceof HTMLVideoElement) || !video.closest('#movie_player')) return;
            if (!video.muted) {
                playerTapped = false; // sound is on: the next silent start (another video) is stopped again
                return;
            }
            if (!playerTapped) video.pause();
        }, true);
    }

    // Share links without the «si» tracking id (his word 2026-12-14: it only tells YouTube who shared with whom; playback
    // and the start time do not depend on it). Desktop: the Copy button copies the share panel's input, so the input is
    // cleaned in the capture phase, before YouTube's own click handler reads it. Mobile Safari: YouTube hands the link to
    // the iOS share sheet (navigator.share), which a content script cannot rewrite, so the Share tap is answered here
    // with the same Web Share call and a clean youtu.be link.
    function stripSi(url) {
        try {
            const u = new URL(url);
            u.searchParams.delete('si');
            return u.toString();
        } catch (e) {
            return url;
        }
    }

    function cleanShareInput() {
        for (const input of document.querySelectorAll('input#share-url')) {
            if (/[?&]si=/.test(input.value)) input.value = stripSi(input.value);
        }
    }

    // Search filter chips carry no attribute naming them; «Shorts» is the brand name in every interface language.
    function hideShortsChips() {
        // Every chip is re-judged: YouTube reuses chip elements with new text when the search changes.
        for (const chip of document.querySelectorAll('yt-chip-cloud-chip-renderer')) {
            chip.toggleAttribute('data-gh-yt-hide', /\bShorts\b/.test(chip.textContent));
        }
    }

    function currentVideoId() {
        const u = new URL(location.href);
        const v = u.searchParams.get('v');
        if (v) return v;
        const m = u.pathname.match(/^\/(?:live|shorts)\/([\w-]{11})/);
        return m ? m[1] : null;
    }

    document.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (target.closest('yt-copy-link-renderer, yt-share-panel-renderer, ytd-unified-share-panel-renderer')) {
            cleanShareInput();
            return;
        }
        if (location.hostname !== 'm.youtube.com' || typeof navigator.share !== 'function') return;
        const button = target.closest('yt-compactify-video-action-bar-view-model button-view-model button, ytm-slim-video-action-bar-renderer button');
        if (!button || !/share|поділ|подел/i.test(button.getAttribute('aria-label') || '')) return;
        const id = currentVideoId();
        if (!id) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const title = (document.querySelector('ytm-slim-video-metadata-section-renderer h2') || {}).textContent;
        navigator.share({ title: (title || '').trim() || undefined, url: 'https://youtu.be/' + id }).catch(() => {});
    }, true);

    // Desktop watch page: move the active playlist panel out of #secondary into #below (right under the player,
    // matching YouTube's own single-column layout at narrow widths) so #secondary collapses and #primary centers cleanly.
    function movePlaylistBelow() {
        if (location.hostname !== 'www.youtube.com') return;
        const pl = document.querySelector('ytd-watch-flexy #secondary #playlist');
        const below = document.querySelector('ytd-watch-flexy #below');
        if (!pl || !below || pl.parentNode === below) return;
        below.insertBefore(pl, below.firstChild);
        requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }

    // Mobile home: the search field stands in the bar itself, so the bar's magnifier goes; where YouTube draws no such field (it
    // does when watch history is off), the magnifier stays.
    function markHomeSearch() {
        const feed = document.querySelector('.tab-content[tab-identifier="FEwhat_to_watch"]');
        const field = document.querySelector('ytm-search-bar-entry-point-view-model');
        document.documentElement.toggleAttribute('data-gh-yt-home-search', location.pathname === '/' && (!feed || !!field));
    }
    if (location.hostname === 'm.youtube.com') markHomeSearch();
    window.addEventListener('yt-navigate-finish', movePlaylistBelow, true);

    // Desktop sidebar: YouTube no longer lists «Liked videos» there, so its «Playlists» row becomes that row: own label,
    // icon and address. YouTube's click handler would still open Playlists, so it is kept from seeing the click and the
    // browser follows the link itself (a Cmd-click opens a tab as usual).
    const LIKED_URL = '/playlist?list=LL';
    const LIKED_LABELS = { uk: 'Відео, які сподобалися', ru: 'Понравившиеся', en: 'Liked videos' };
    const LIKED_ICON = 'M9.221 1.795a1 1 0 011.109-.656l1.04.173a4 4 0 013.252 4.784L14 9h4.061a3.664 3.664 0 013.576 2.868A3.68 3.68 0 0121 14.85l.02.087A3.815 3.815 0 0120 18.5v.043l-.01.227a2.82 2.82 0 01-.135.663A3.749 3.749 0 0116.28 22H10l-.64-.041a9.02 9.02 0 01-2.9-.785l-.45-.209A1 1 0 005.59 21H3a1 1 0 01-1-1v-9a1 1 0 011-1h3.5a1 1 0 00.83-.44z';

    function makeLikedEntry() {
        if (location.hostname !== 'www.youtube.com') return;
        const onLiked = location.pathname + location.search === LIKED_URL;
        for (const link of document.querySelectorAll('ytd-guide-collapsible-section-entry-renderer #section-items a[href="/feed/playlists"], [data-gh-yt-liked] a')) {
            const entry = link.closest('ytd-guide-entry-renderer');
            const label = LIKED_LABELS[document.documentElement.lang.slice(0, 2)] || LIKED_LABELS.en;
            const text = link.querySelector('yt-formatted-string');
            const path = link.querySelector('yt-icon path');
            if (!entry || !text) continue;
            if (!entry.hasAttribute('data-gh-yt-liked')) entry.setAttribute('data-gh-yt-liked', '');
            if (link.getAttribute('href') !== LIKED_URL) link.setAttribute('href', LIKED_URL);
            if (link.title !== label) link.title = label;
            if (text.textContent !== label) text.textContent = label;
            if (path && path.getAttribute('d') !== LIKED_ICON) path.setAttribute('d', LIKED_ICON);
            if (entry.hasAttribute('active') !== onLiked) entry.toggleAttribute('active', onLiked);
        }
    }
    window.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('[data-gh-yt-liked] a')) event.stopImmediatePropagation();
    }, true);

    // Desktop home: always show the 3 sidebar links at every zoom (both persistent 100 % and overlay 150 %) with no menu
    // button and no slide-in animation (CSS above). Opening works via YouTube's own toggle so lazy-loaded guide items render.
    let homeGuideTimer = 0;
    let homeGuideCloseTimer = 0;
    function syncHomeGuide(retries = 0) {
        if (location.hostname !== 'www.youtube.com') return;
        clearTimeout(homeGuideCloseTimer);
        document.documentElement.removeAttribute('data-gh-yt-home-closing');
        const onHome = location.pathname === '/';
        document.documentElement.toggleAttribute('data-gh-yt-home', onHome);
        if (!onHome) return;
        const drawer = document.querySelector('ytd-app tp-yt-app-drawer#guide');
        const button = document.querySelector('ytd-masthead #guide-button button');
        if (drawer && button && !drawer.hasAttribute('opened')) {
            button.click();
        }
        // YouTube can close the drawer right after navigation/Back; re-check briefly until it stays open.
        if (retries > 0) {
            clearTimeout(homeGuideTimer);
            homeGuideTimer = setTimeout(() => syncHomeGuide(retries - 1), 200);
        }
    }
    if (location.hostname === 'www.youtube.com' && location.pathname === '/') {
        document.documentElement.setAttribute('data-gh-yt-home', '');
    }
    window.addEventListener('yt-navigate-start', (event) => {
        if (location.hostname !== 'www.youtube.com') return;
        clearTimeout(homeGuideTimer);
        const nextUrl = event && event.detail && event.detail.url;
        if (nextUrl === '/') return;
        const drawer = document.querySelector('ytd-app tp-yt-app-drawer#guide');
        const button = document.querySelector('ytd-masthead #guide-button button');
        const closingOverlay = drawer && button && !drawer.hasAttribute('persistent') && drawer.hasAttribute('opened');
        if (closingOverlay) {
            document.documentElement.setAttribute('data-gh-yt-home-closing', '');
            clearTimeout(homeGuideCloseTimer);
            homeGuideCloseTimer = setTimeout(() => {
                document.documentElement.removeAttribute('data-gh-yt-home-closing');
            }, 80); // > 1ms transition so YouTube clears [opened] while the drawer stays invisible
        }
        document.documentElement.removeAttribute('data-gh-yt-home');
        if (closingOverlay) {
            button.click();
        }
    }, true);
    window.addEventListener('yt-navigate-finish', () => syncHomeGuide(5), true);
    window.addEventListener('popstate', () => syncHomeGuide(5), true);
    // A zoom or a narrower window turns the sidebar into a drawer and shuts it, and its button is hidden here.
    let homeGuideResize = 0;
    window.addEventListener('resize', () => {
        if (location.pathname !== '/') return;
        clearTimeout(homeGuideResize);
        homeGuideResize = setTimeout(() => syncHomeGuide(3), 150);
    });

    // Autoplay is off: its switch and countdown are hidden above, so a next video could start with nothing to stop it.
    // YouTube's own switch is pressed, once per page; it keeps the choice itself.
    // Until the player knows the person's choice the switch is drawn as on, without a label (about a second, measured
    // 2026-12-22): so it is pressed only if it has its label and is still on a second and a half later.
    const AUTOPLAY_ON = '.ytp-autonav-toggle-button[aria-checked="true"], .ytm-autonav-toggle-button-container[aria-pressed="true"], .ytm-autonav-toggle-button-container [aria-pressed="true"]';
    let autoplayTurnedOff = '';
    let autoplayTimer = 0;
    function autoplaySwitchedOn() {
        const on = document.querySelector(AUTOPLAY_ON);
        const button = on && (on.closest('button') || on);
        return button && button.getAttribute('aria-label') ? button : null;
    }
    function turnAutoplayOff() {
        if (autoplayTimer || autoplayTurnedOff === location.href || !autoplaySwitchedOn()) return;
        autoplayTimer = setTimeout(() => {
            autoplayTimer = 0;
            const button = autoplaySwitchedOn();
            if (!button) return;
            autoplayTurnedOff = location.href;
            button.click();
        }, 1500);
    }

    // Mobile: YouTube's logo is a button, and Safari offers «Open in New Tab» only on links.
    function linkMobileLogo() {
        const logo = document.querySelector('ytm-home-logo');
        if (!logo || logo.querySelector('a[data-gh-yt-logo]')) return;
        const link = document.createElement('a');
        link.href = '/';
        link.setAttribute('data-gh-yt-logo', '');
        link.setAttribute('aria-label', 'YouTube');
        link.addEventListener('click', (event) => {
            const button = logo.querySelector('button');
            if (!button || event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            event.stopPropagation();
            button.click();
        });
        logo.appendChild(link);
    }

    // The panel's input is rewritten as soon as it shows the link too, so what he sees is what he copies; one check per
    // frame at most, since YouTube mutates its DOM constantly.
    // One's own comments keep their ⋮ (Edit, Delete). They are told by the avatar: the same picture as in the top bar.
    const avatarOf = (img) => {
        const m = /(?:ggpht|googleusercontent)\.com\/(.+?)=/.exec((img && img.src) || '');
        return m && !m[1].endsWith('default-user') ? m[1] : null;
    };
    function markOwnComments() {
        const mine = avatarOf(document.querySelector('ytd-masthead #avatar-btn img'));
        for (const comment of document.querySelectorAll('ytd-comment-view-model')) {
            const own = Boolean(mine) && avatarOf(comment.querySelector('#author-thumbnail img')) === mine;
            if (own !== comment.hasAttribute('data-gh-yt-own')) comment.toggleAttribute('data-gh-yt-own', own);
        }
    }
    // An avatar gets its address late, when it scrolls into view, and that is no change of the page's elements.
    document.addEventListener('load', (event) => {
        const at = event.target;
        if (at instanceof Element && at.closest('ytd-comment-view-model #author-thumbnail, ytd-masthead #avatar-btn')) markOwnComments();
    }, true);

    let cleanQueued = false;
    new MutationObserver(() => {
        if (cleanQueued) return;
        cleanQueued = true;
        requestAnimationFrame(() => {
            cleanQueued = false;
            if (leaveShorts()) return; // the mobile site sends no event of its own for a move inside it
            cleanShareInput();
            hideShortsChips();
            movePlaylistBelow();
            makeLikedEntry();
            turnAutoplayOff();
            markOwnComments();
            if (location.hostname === 'm.youtube.com') {
                markHomeSearch();
                linkMobileLogo();
            }
        });
    }).observe(document.documentElement, { childList: true, subtree: true });
})();

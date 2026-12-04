// ==UserScript==
// @name         Clean YouTube
// @namespace    https://github.com/geragarazagh/userscripts
// @version      1.3.1
// @description  Removes recommendations, Shorts, promos, AI clutter, and duplicate controls on desktop and mobile YouTube.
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

/* ── Layout adjustments ──────────────────────────────────────────────────── */
ytd-app {
    --ytd-mini-guide-width: 0px !important;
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

/* ── Home feed & recommendations (desktop + mobile) ──────────────────────── */
ytd-browse[page-subtype="home"] ytd-rich-grid-renderer,
.tab-content[tab-identifier="FEwhat_to_watch"],
ytd-rich-section-renderer:has(ytd-feed-nudge-renderer),
ytm-rich-item-renderer:has(> .feed-nudge-wrapper),
#below #related,
ytd-watch-flexy #related,
ytd-watch-grid #related,
ytd-watch-flexy #secondary:not(:has(ytd-live-chat-frame)):not(:has(ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"]:not([target-id="engagement-panel-ads"]))),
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

/* Tube Cleaner overlay: hide Audio, Theater and SB badge (SponsorBlock keeps skipping silently; Siri kept) */
.wblock-tc-audio-button,
.wblock-tc-theater-button,
.wblock-tc-sponsor-button {
    display: none !important;
}

/* Style Tube Cleaner quality selector to match native Safari translucent glass pills */
.wblock-tc-quality-button {
    background: rgba(28, 28, 30, 0.56) !important;
    -webkit-backdrop-filter: blur(20px) saturate(180%) !important;
    backdrop-filter: blur(20px) saturate(180%) !important;
    border: 1px solid rgba(255, 255, 255, 0.14) !important;
    border-radius: 9999px !important;
    color: rgba(255, 255, 255, 0.92) !important;
    font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;
    font-size: 12px !important;
    font-weight: 500 !important;
    line-height: 1.2 !important;
    padding: 5px 11px !important;
    transition: background 0.15s ease !important;
}

.wblock-tc-quality-button:hover {
    background: rgba(54, 54, 58, 0.72) !important;
}

.wblock-tc-quality-menu {
    background: rgba(28, 28, 30, 0.84) !important;
    -webkit-backdrop-filter: blur(24px) saturate(180%) !important;
    backdrop-filter: blur(24px) saturate(180%) !important;
    border: 1px solid rgba(255, 255, 255, 0.14) !important;
    border-radius: 12px !important;
    font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45) !important;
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
.ytp-suggested-action,
ytd-watch-flexy:has(ytd-playlist-panel-renderer[hidden]) .ytp-next-button,
.ytp-settings-menu .ytp-menuitem.ytp-drc-menu-item,
.ytp-settings-menu .ytp-menuitem:has(path[d^="M11.48 2.14 3.91 6.68"]),
.ytp-settings-menu .ytp-menuitem:has(path[d^="M12 .5C11.73 .5 11.48 .60"]),
.ytp-settings-menu .ytp-menuitem:has(path[d^="M9.65 6.00L9.5 6H2.5"]),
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
grid-shelf-view-model,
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
ytd-item-section-renderer:has(ytd-post-renderer),
ytm-mealbar-promo-renderer,
ytm-compact-link-renderer:has(> a[href="/premium"]),
#video-summary,
#expandable-metadata:has(path[d^="M480-80q0-83-31.5-156T363-363"]),
yt-button-view-model:has(path[d^="M480-80q0-83-31.5-156T363-363"]),
yt-video-description-youchat-section-view-model,
.ytSearchboxComponentAiSuggestionsContainer,
button-view-model:has(path[d^="M1 12c6.075 0 11 4.925 11 11"]),
yt-carousel-item-view-model:has(path[d^="M1 12c6.075 0"]),
ytm-expandable-metadata-renderer:has(path[d^="M1 12c6.075 0 11 4.925 11 11"]),
ytm-engagement-panel-section-list-renderer.video-description-ep-identifier .engagement-panel-section-list-footer-wrapper:has(yt-input-composer-button-view-model),
yt-input-composer-button-view-model {
    display: none !important;
}

/* ── Header, search & top bar ────────────────────────────────────────────── */
#voice-search-button,
.gsst_b,
.ytSearchboxComponentYtdTextInputAssistantWrapper,
ytd-notification-topbar-button-renderer,
ytd-masthead #end #buttons > ytd-button-renderer,
yt-searchbox [client-ve-type="307188"],
yt-searchbox:has(input[name="search_query"]:placeholder-shown) .ytSearchboxComponentSuggestionsContainer,
ytm-button-renderer:has(path[d^="M18.063 14.5a1"]),
a[href*="mweb_to_native"] {
    display: none !important;
}

/* ── Desktop sidebar & mini-guide (keep Watch later, Liked, Music) ───────── */
ytd-mini-guide-renderer,
ytd-mini-guide-entry-renderer:has(a[href="/feed/subscriptions"]),
ytd-guide-renderer #footer,
ytd-guide-section-renderer:has(a[href="/"]),
ytd-guide-section-renderer:has(a[href="/feed/subscriptions"]),
ytd-guide-section-renderer:has(a[href="/feed/you"]) ytd-guide-entry-renderer:not(:has(a[href="/playlist?list=WL"], a[href="/playlist?list=LL"])),
ytd-guide-section-renderer:has(a[href="/gaming"]),
ytd-guide-section-renderer:has(a[href="/reporthistory"]),
ytd-guide-section-renderer:has(a[href^="https://music.youtube.com"]) #guide-section-title,
ytd-guide-entry-renderer:has(a[href*="youtubekids.com"]),
ytd-guide-entry-renderer:has(a[href="/labs"]),
ytd-guide-entry-renderer:has(a[href="/premium"]) {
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
ytd-comment-view-model #action-menu,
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

/* ── Mobile bottom bar, menus & settings ─────────────────────────────────── */
ytm-pivot-bar-item-renderer:has(> div.pivot-subs),
ytm-chip-cloud-chip-renderer[chip-style="STYLE_EXPLORE_LAUNCHER_CHIP"],
ytm-compact-link-renderer,
ytm-button-renderer:has(a[href^="/select_site"]),
bottom-sheet-container ytm-menu-item:not(:has(path)):not(:has(a[href="/select_site"])),
yt-flexible-actions-view-model button-view-model:has(path[d^="M12 23c6.075 0 11-4.925"]),
yt-flexible-actions-view-model:has(a[href*="myaccount.google.com"]),
yt-flexible-actions-view-model:has(path[d^="M15.293 3.293"]) button-view-model:has(path[d^="M12 3a1 1 0 00-1 1v7H4"]),
yt-list-item-view-model:has(a[href*="studio.youtube.com"]),
yt-list-item-view-model:has(a[href="/feed/history"]),
yt-list-item-view-model:has(path[d^="M12 2a1 1 0 00-1 1v11.586"]),
yt-list-item-view-model:has(path[d^="M9 2a5 5 0 100 10A5"]),
yt-list-item-view-model:has(path[d^="m4 2.999-.146."]),
yt-list-view-model:has(path[d^="M9 2a5 5 0 100 10A5"]) yt-list-item-view-model:has(path[d^="M19 2H5a2"]),
ytm-settings > button.setting-generic-category:not(:has(path)),
ytm-settings a.setting-generic-category[href*="yourdata"],
ytm-subscription-products-setting-category-entry-renderer {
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
})();

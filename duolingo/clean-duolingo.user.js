// ==UserScript==
// @name         Clean Duolingo
// @namespace    https://github.com/geragarazagh/userscripts
// @version      1.3.3
// @description  Leaves Duolingo only the learning path and lessons: no sidebars, leagues, quests or promos; cheers and most end-of-lesson screens are pressed through.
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
    const SKIPPING_ATTR = 'data-gh-duo-skipping';

    const CSS = `
/* ── Left navigation rail (desktop) & bottom tab bar (mobile) ────────────── */
#root > div > div > div:has([data-test="home-nav"]):not(:has([data-test="home"])):not(:has([data-test="skill-path"])),
#root div:has(> [data-test="home-nav"]):not(:has([data-test="home"])):not(:has([data-test="skill-path"])) {
    display: none !important;
}

/* ── Right sidebar (stats, Super promo, leagues, quests, footer) & mobile top stats bar ─ */
[data-test="home"] > div:not(:has([data-test="skill-path"])),
#root div:has(> [data-test="streak-menu"]):not(:has([data-test="skill-path"])),
[data-test="footer-links"],
[data-test="intro-popover"] {
    display: none !important;
}

/* ── Mobile web: bottom tab bar and the «use the app» sheet (a portal outside #root, its link goes to adj.st) ─ */
nav:has(> div > a[href="/learn"]),
body > div:not(#root):has(a[href*="adj.st"]),
body:has(> div:not(#root) a[href*="adj.st"]) [data-test="drawer-backdrop"] {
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

/* ── Mask skipped post-lesson celebration slides during rapid auto-advance ─ */
html[${SKIPPING_ATTR}] #root,
html[${SKIPPING_ATTR}] #overlays {
    opacity: 0 !important;
    pointer-events: none !important;
}
`;

    // Unambiguous promo / nag dismiss buttons safe to close anywhere on Duolingo
    const DISMISS_SELECTORS = [
        '[data-test="plus-no-thanks"]',
        '[data-test="plus-close-x"]',
        '[data-test="practice-hub-ad-no-thanks-button"]',
        '[data-test="notification-drawer-no-thanks-button"]',
        '[data-test="avatars-intro-dismiss-button"]',
        '[data-test="hearts-intro-continue-button"]',
    ];

    // Post-lesson slides we intentionally keep visible for the user
    const KEEP_END_SLIDE_SELECTORS = [
        '[data-test="unit-test-results-slide"]',
        '[data-test="legendary-earned-slide"]',
        '[data-test="session-splash-title"]',
        '[data-test="register-button"]',
    ];

    const SESSION_PATH_RE = /^\/(lesson|practice|skill|alphabets|mistakes-review|placement|unit-review|checkpoint)(\/|$)/;
    const CLICK_COOLDOWN_MS = 75;
    const MAX_END_SKIPS_PER_SESSION = 20;
    const MASK_SAFETY_TIMEOUT_MS = 1500;

    let sawActiveLesson = false;
    let endSkipCount = 0;
    let lastClickAt = 0;
    let maskTimer = null;
    let recheckTimer = null;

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

    function setSkippingMask(active) {
        const root = document.documentElement;
        if (!root) return;
        if (maskTimer) {
            clearTimeout(maskTimer);
            maskTimer = null;
        }
        if (active) {
            if (!root.hasAttribute(SKIPPING_ATTR)) {
                root.setAttribute(SKIPPING_ATTR, '');
            }
            maskTimer = setTimeout(() => {
                root.removeAttribute(SKIPPING_ATTR);
                maskTimer = null;
            }, MASK_SAFETY_TIMEOUT_MS);
        } else if (root.hasAttribute(SKIPPING_ATTR)) {
            root.removeAttribute(SKIPPING_ATTR);
        }
    }

    function isClickableButton(el) {
        if (!el || el.disabled) return false;
        if (el.getAttribute('aria-disabled') === 'true') return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
    }

    function safeClick(el) {
        const now = Date.now();
        if (now - lastClickAt < CLICK_COOLDOWN_MS) {
            scheduleRecheck(CLICK_COOLDOWN_MS);
            return false;
        }
        lastClickAt = now;
        el.setAttribute('data-gh-duo-pressed', '');
        el.click();
        scheduleRecheck(CLICK_COOLDOWN_MS + 15);
        return true;
    }

    function scheduleRecheck(delay) {
        if (recheckTimer) clearTimeout(recheckTimer);
        recheckTimer = setTimeout(() => {
            recheckTimer = null;
            tick();
        }, delay);
    }

    // A button that stays (offline, a slow answer) is pressed three times at once, then every two seconds, ten times in all.
    const presses = new WeakMap();
    const pressesOf = (btn) => presses.get(btn) || { times: 0, at: 0 };
    function findDismissButton() {
        for (const sel of DISMISS_SELECTORS) {
            const btn = document.querySelector(sel);
            if (isClickableButton(btn) && pressesOf(btn).times < 10) return btn;
        }
        // Mobile web «use the app» sheet: press its «continue in the browser» button (the button beside the app link),
        // so the site records the choice; CSS already keeps the sheet out of sight.
        const appLink = document.querySelector('body > div:not(#root) a[href*="adj.st"]');
        const stay = appLink && appLink.parentElement && appLink.parentElement.querySelector('button');
        if (stay && !stay.hasAttribute('data-gh-duo-pressed')) {
            return stay; // pressed once per sheet (safeClick marks it): it is hidden, so «clickable» cannot tell
        }
        return null;
    }

    function isKeepEndSlide() {
        // An offer to buy is never accepted: its main button may be the purchase
        if (document.querySelector('[data-test="plus-offer-button"], [data-test="plus-plans"]')) return true;
        for (const sel of KEEP_END_SLIDE_SELECTORS) {
            if (document.querySelector(sel)) return true;
        }
        // Never skip a registration / login form
        if (document.querySelector('input[type="password"], input[type="email"]')) {
            return true;
        }
        return false;
    }

    function findEndOverlayContinueButton() {
        const overlays = document.getElementById('overlays');
        if (!overlays || overlays.childElementCount === 0) return null;

        // Guard against purchase / Super subscription / registration portals
        if (
            overlays.querySelector(
                '[data-test="plus-offer-button"], [data-test="plus-plans"], input, img[src*="/super/"]'
            )
        ) {
            return null;
        }

        const buttons = Array.from(overlays.querySelectorAll('button')).filter(isClickableButton);
        if (buttons.length === 1) {
            // Single-button end-of-lesson portals (e.g. scoreProgressTouchPoint, streakSociety, monthlyChallengeComplete)
            return buttons[0];
        }
        return null;
    }

    // «Prove you're a legend»: the offer after a lesson to take the same one again, harder. The lesson's own footer is
    // hidden on it, and its «No thanks» and «Continue» carry no data-test, so they are found from the Start button, which has one.
    // Both only close the slide; the first in the page is «No thanks», the only one on a phone.
    function findLegendaryOfferRefusal() {
        const start = document.querySelector('[data-test="legendary-start-button"]');
        for (let box = start && start.parentElement; box && box !== document.body; box = box.parentElement) {
            const btn = Array.from(box.querySelectorAll('button')).find((b) => b !== start && isClickableButton(b));
            if (btn) return btn;
        }
        return null;
    }

    function isMidLessonCheerleading() {
        // Only during an active lesson when no challenge, answer feedback, or skip control is shown
        if (document.querySelector('[data-test^="challenge"], [data-test^="blame"], [data-test="player-skip"]')) {
            return false;
        }
        // Matches CoachDuo / HardModeDuo / PartialXpDuo / LegendaryDuo (static Hl or dialogue Pr)
        return Boolean(
            document.querySelector('[data-test="session-duo"], div[style*="--lottie-height"]')
        );
    }

    function tick() {
        ensureStyle();

        // 1. Always dismiss unambiguous promo / nag buttons (Super, Practice Hub, Notifications, Avatars)
        const dismissBtn = findDismissButton();
        if (dismissBtn) {
            const was = pressesOf(dismissBtn);
            if (was.times >= 3 && Date.now() - was.at < 2000) {
                scheduleRecheck(2000);
            } else if (safeClick(dismissBtn)) {
                presses.set(dismissBtn, { times: was.times + 1, at: Date.now() });
            }
            return;
        }

        const onSession = SESSION_PATH_RE.test(location.pathname);
        if (!onSession) {
            sawActiveLesson = false;
            endSkipCount = 0;
            setSkippingMask(false);
            return;
        }

        const hasQuitButton = Boolean(document.querySelector('[data-test="quit-button"]'));
        if (hasQuitButton) {
            sawActiveLesson = true;
            endSkipCount = 0;
            setSkippingMask(false);

            // 2. Skip mid-lesson cheerleading ("5 in a row!", "Let's make it harder!")
            if (isMidLessonCheerleading()) {
                const nextBtn = document.querySelector('button[data-test="player-next"]');
                if (isClickableButton(nextBtn)) {
                    safeClick(nextBtn);
                }
            }
            return;
        }

        // 3. Post-lesson EndCarousel (only after we observed an active lesson, so pre-lesson splashes stay untouched)
        if (!sawActiveLesson || endSkipCount >= MAX_END_SKIPS_PER_SESSION) {
            setSkippingMask(false);
            return;
        }

        // Keep unit completion ("Раздел X завершён!"), legendary completion, and forms
        if (isKeepEndSlide()) {
            setSkippingMask(false);
            return;
        }

        const legendaryRefusal = findLegendaryOfferRefusal();
        if (legendaryRefusal) {
            setSkippingMask(true);
            if (safeClick(legendaryRefusal)) {
                endSkipCount += 1;
            }
            return;
        }

        const nextBtn = document.querySelector('button[data-test="player-next"]');
        if (nextBtn) {
            // Where a slide can be refused, it is refused: its main button may accept an offer nobody has read.
            // Not with a task on the screen: there the same buttons skip or hand in the task.
            if (document.querySelector('[data-test^="challenge "], [data-test^="blame"]')) {
                setSkippingMask(false);
                return;
            }
            const refuse = document.querySelector('[data-test="player-skip"]');
            if (isClickableButton(refuse)) {
                setSkippingMask(true);
                if (safeClick(refuse)) {
                    endSkipCount += 1;
                }
            } else if (isClickableButton(nextBtn)) {
                setSkippingMask(true);
                if (safeClick(nextBtn)) {
                    endSkipCount += 1;
                }
            } else if (document.querySelector('[data-test="streak-goal-option"]')) {
                setSkippingMask(false);
            }
            return;
        }

        // Portal EndCarousel slides (e.g. course score progress 26 -> 27, streak society, monthly challenge)
        const overlayBtn = findEndOverlayContinueButton();
        if (overlayBtn) {
            setSkippingMask(true);
            if (safeClick(overlayBtn)) {
                endSkipCount += 1;
            }
            return;
        }

        // Fallback: if neither player-next nor a known overlay is mounted (e.g. a portal with 2 buttons)
        const overlays = document.getElementById('overlays');
        if (!overlays || overlays.childElementCount === 0) {
            // Transient loading state between lesson end and first slide or redirect to /learn
            return;
        }
        setSkippingMask(false);
    }

    ensureStyle();

    const observer = new MutationObserver(() => {
        tick();
    });

    function startObserver() {
        const root = document.documentElement;
        if (!root) return;
        observer.observe(root, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['aria-disabled', 'disabled'],
        });
        tick();
    }

    if (document.documentElement) {
        startObserver();
    } else {
        document.addEventListener('DOMContentLoaded', startObserver, { once: true });
    }
    window.addEventListener('popstate', tick);
})();

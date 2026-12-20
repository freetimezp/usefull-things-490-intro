/* =========================================
   DIFFERENCE STUDIO
   MAIN APPLICATION
========================================= */

import { initWebGL } from "./webgl.js";

gsap.registerPlugin(SplitText, ScrollTrigger);

/* =========================================
   GLOBAL SETTINGS
========================================= */

const CONFIG = {
    duration: 1.2,
    ease: "power4.out",
    stagger: 0.035,
};

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
).matches;

/* =========================================
   DOM ELEMENTS
========================================= */

const DOM = {
    body: document.body,

    preloader: document.querySelector(".preloader"),
    counter: document.querySelector(".counter-value"),
    progress: document.querySelector(".preloader-line span"),

    header: document.querySelector(".header"),

    cursor: document.querySelector(".cursor"),
    cursorDot: document.querySelector(".cursor-dot"),
    cursorOutline: document.querySelector(".cursor-outline"),
    cursorLabel: document.querySelector(".cursor-label"),

    hero: document.querySelector(".hero"),
    heroTitle: document.querySelector(".hero-title"),

    titleLines: document.querySelectorAll(".title-line"),
    titleElements: document.querySelectorAll(".split-title"),
    titleDecor: document.querySelector(".title-decoration"),

    heroTop: document.querySelector(".hero-top"),
    heroBottom: document.querySelector(".hero-bottom"),

    manifesto: document.querySelector(".manifesto"),
    manifestoTitle: document.querySelector(".manifesto-title"),
    manifestoDescription: document.querySelector(".manifesto-description"),

    finalSection: document.querySelector(".final-section"),
    finalTitle: document.querySelector(".final-title"),

    footer: document.querySelector(".footer"),
};

/* =========================================
   APPLICATION STATE
========================================= */

const STATE = {
    loaded: false,

    splitInstances: [],
    magneticCharacters: [],
};

/* =========================================
   HEADER SCROLL EFFECT
========================================= */

function initHeaderScroll() {
    const header = DOM.header;

    if (!header) return;

    const updateHeader = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 40);
    };

    window.addEventListener("scroll", updateHeader, { passive: true });

    updateHeader();
}

/* =========================================
   INITIALIZATION
========================================= */

function init() {
    initWebGL({
        reducedMotion: prefersReducedMotion,
    });

    initHeaderScroll();

    if (prefersReducedMotion) {
        DOM.preloader?.remove();

        gsap.set(DOM.titleElements, {
            visibility: "visible",
        });

        document.fonts.ready.then(() => {
            initCursor();
            initHeroAnimation();
            initHoverEffects();
            initScrollAnimations();
        });

        return;
    }

    DOM.body.classList.add("is-loading");

    document.fonts.ready.then(() => {
        initPreloader();
    });
}

/* =========================================
   PRELOADER
========================================= */

function initPreloader() {
    const counter = { value: 0 };

    const loadingTimeline = gsap.timeline({
        onComplete: () => {
            revealSite();
        },
    });

    loadingTimeline.to(counter, {
        value: 100,

        duration: 2,

        ease: "power2.inOut",

        onUpdate: () => {
            const value = Math.round(counter.value);

            if (DOM.counter) {
                DOM.counter.textContent = String(value).padStart(3, "0");
            }

            if (DOM.progress) {
                gsap.set(DOM.progress, {
                    width: `${value}%`,
                });
            }
        },
    });
}

/* =========================================
   SITE REVEAL
========================================= */

function revealSite() {
    if (!DOM.preloader) {
        DOM.body.classList.remove("is-loading");

        STATE.loaded = true;

        initCursor();
        initHeroAnimation();
        initHoverEffects();
        initScrollAnimations();

        return;
    }

    const timeline = gsap.timeline({
        onComplete: () => {
            STATE.loaded = true;

            DOM.body.classList.remove("is-loading");

            DOM.preloader.remove();

            initCursor();
            initHeroAnimation();
            initHoverEffects();
            initScrollAnimations();
        },
    });

    timeline.to(DOM.preloader, {
        yPercent: -100,

        duration: 1.1,

        ease: "power4.inOut",
    });
}

/* =========================================
   HERO INTRO
========================================= */

function initHeroAnimation() {
    STATE.splitInstances = [];

    DOM.titleElements.forEach((element) => {
        const split = new SplitText(element, {
            type: "chars",

            charsClass: "split-char",
        });

        STATE.splitInstances.push(split);
    });

    gsap.set(".split-char", {
        display: "inline-block",

        yPercent: 120,

        rotateX: -80,

        opacity: 0,

        transformOrigin: "50% 100%",
    });

    gsap.set(DOM.titleElements, {
        visibility: "visible",
    });

    gsap.set([DOM.header, DOM.heroTop, DOM.heroBottom, DOM.titleDecor], {
        y: 25,
        opacity: 0,
    });

    const timeline = gsap.timeline({
        defaults: {
            ease: CONFIG.ease,
        },
    });

    timeline.to(DOM.header, {
        y: 0,
        opacity: 1,
        duration: 0.8,
    });

    timeline.to(
        DOM.heroTop,
        {
            y: 0,
            opacity: 1,
            duration: 0.8,
        },
        "-=0.45",
    );

    STATE.splitInstances.forEach((split, index) => {
        timeline.to(
            split.chars,
            {
                yPercent: 0,
                rotateX: 0,
                opacity: 1,

                duration: CONFIG.duration,

                stagger: {
                    each: CONFIG.stagger,
                    from: index === 1 ? "end" : "start",
                },

                ease: "power4.out",
            },
            index === 0 ? "-=0.1" : "-=0.75",
        );
    });

    timeline.to(
        DOM.titleDecor,
        {
            y: 0,
            opacity: 1,
            duration: 0.6,
        },
        "-=0.5",
    );

    timeline.to(
        DOM.heroBottom,
        {
            y: 0,
            opacity: 1,
            duration: 0.8,
        },
        "-=0.55",
    );
}

/* =========================================
   CUSTOM CURSOR
========================================= */

function initCursor() {
    if (!DOM.cursorDot || !DOM.cursorOutline || !DOM.cursorLabel) return;

    if (window.matchMedia("(pointer: coarse)").matches) {
        return;
    }

    const cursorX = gsap.quickTo(DOM.cursorDot, "x", {
        duration: 0.12,
        ease: "power3",
    });

    const cursorY = gsap.quickTo(DOM.cursorDot, "y", {
        duration: 0.12,
        ease: "power3",
    });

    const outlineX = gsap.quickTo(DOM.cursorOutline, "x", {
        duration: 0.35,
        ease: "power3",
    });

    const outlineY = gsap.quickTo(DOM.cursorOutline, "y", {
        duration: 0.35,
        ease: "power3",
    });

    const labelX = gsap.quickTo(DOM.cursorLabel, "x", {
        duration: 0.4,
        ease: "power3",
    });

    const labelY = gsap.quickTo(DOM.cursorLabel, "y", {
        duration: 0.4,
        ease: "power3",
    });

    window.addEventListener("mousemove", (event) => {
        const { clientX, clientY } = event;

        cursorX(clientX);
        cursorY(clientY);

        outlineX(clientX);
        outlineY(clientY);

        labelX(clientX);
        labelY(clientY);
    });

    const interactiveElements = document.querySelectorAll(
        "a, button, .title-line, .manifesto-title",
    );

    interactiveElements.forEach((element) => {
        element.addEventListener("mouseenter", () => {
            DOM.body.classList.add("cursor-active");

            DOM.cursorLabel.textContent = element.classList.contains(
                "title-line",
            )
                ? "MOVE"
                : "EXPLORE";
        });

        element.addEventListener("mouseleave", () => {
            DOM.body.classList.remove("cursor-active");
        });
    });
}

/* =========================================
   KINETIC TYPOGRAPHY
========================================= */

function initHoverEffects() {
    const titleLines = DOM.titleLines;

    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    if (isTouch || prefersReducedMotion) return;

    /* =====================================
       MAGNETIC CHARACTER SETUP
    ===================================== */

    STATE.magneticCharacters = [];

    STATE.splitInstances.forEach((split) => {
        split.chars.forEach((char) => {
            const moveX = gsap.quickTo(char, "x", {
                duration: 0.3,
                ease: "power3.out",
            });

            const moveY = gsap.quickTo(char, "y", {
                duration: 0.3,
                ease: "power3.out",
            });

            STATE.magneticCharacters.push({
                element: char,
                moveX,
                moveY,
            });
        });
    });

    /* =====================================
       DIFFERENCE WIPE
    ===================================== */

    titleLines.forEach((line) => {
        line.addEventListener("mouseenter", () => {
            line.classList.remove("is-hovered");

            void line.offsetWidth;

            line.classList.add("is-hovered");
        });

        line.addEventListener("mouseleave", () => {
            line.classList.remove("is-hovered");
        });
    });

    /* =====================================
       MAGNETIC MOVEMENT
    ===================================== */

    const hero = DOM.heroTitle;

    if (!hero) return;

    function onPointerMove(event) {
        STATE.magneticCharacters.forEach((item) => {
            const rect = item.element.getBoundingClientRect();

            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const dx = event.clientX - centerX;
            const dy = event.clientY - centerY;

            const distance = Math.sqrt(dx * dx + dy * dy);

            const radius = 160;

            if (distance < radius) {
                const strength = 1 - distance / radius;

                item.moveX(dx * strength * 0.12);
                item.moveY(dy * strength * 0.12);
            } else {
                item.moveX(0);
                item.moveY(0);
            }
        });
    }

    hero.addEventListener("pointermove", onPointerMove);

    hero.addEventListener("pointerleave", () => {
        STATE.magneticCharacters.forEach((item) => {
            item.moveX(0);
            item.moveY(0);
        });
    });
}

/* =========================================
   SCROLL ANIMATIONS
========================================= */

function initScrollAnimations() {
    if (prefersReducedMotion) return;

    if (DOM.manifestoTitle) {
        gsap.from(DOM.manifestoTitle, {
            y: 100,
            opacity: 0,

            duration: 1.2,
            ease: "power4.out",

            scrollTrigger: {
                trigger: DOM.manifesto,
                start: "top 75%",
                toggleActions: "play none none reverse",
            },
        });
    }

    if (DOM.manifestoDescription) {
        gsap.from(DOM.manifestoDescription, {
            y: 40,
            opacity: 0,

            duration: 1,
            delay: 0.2,
            ease: "power3.out",

            scrollTrigger: {
                trigger: DOM.manifesto,
                start: "top 65%",
                toggleActions: "play none none reverse",
            },
        });
    }

    if (DOM.finalTitle) {
        gsap.from(DOM.finalTitle, {
            y: 120,
            opacity: 0,
            scale: 0.9,

            duration: 1.4,
            ease: "power4.out",

            scrollTrigger: {
                trigger: DOM.finalSection,
                start: "top 70%",
                toggleActions: "play none none reverse",
            },
        });
    }

    if (DOM.footer) {
        gsap.from(DOM.footer.children, {
            y: 20,
            opacity: 0,

            duration: 0.8,
            stagger: 0.15,

            scrollTrigger: {
                trigger: DOM.footer,
                start: "top 95%",
                toggleActions: "play none none reverse",
            },
        });
    }
}

/* =========================================
   BACK TO TOP
========================================= */

const backToTop = document.querySelector('.footer a[href="#"]');

backToTop?.addEventListener("click", (event) => {
    event.preventDefault();

    window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "instant" : "smooth",
    });
});

/* =========================================
   RESIZE HANDLER
========================================= */

let resizeTimer;

window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
        ScrollTrigger.refresh();
    }, 200);
});

/* =========================================
   START APPLICATION
========================================= */

init();

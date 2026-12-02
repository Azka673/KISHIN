const root = document.documentElement;
const introScreen = document.querySelector(".intro-screen");
const skipLoadingButton = document.getElementById("skip-loading");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const themeSwitch = document.getElementById("kishin-theme-switch");

if (themeSwitch) {
    themeSwitch.checked = root.dataset.theme === "night";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeSwitch.checked ? "#081F5C" : "#800000");
    themeSwitch.setAttribute("aria-label", themeSwitch.checked ? "Aktifkan Day Mode" : "Aktifkan Night Mode");
    themeSwitch.addEventListener("change", () => {
        const theme = themeSwitch.checked ? "night" : "day";
        root.dataset.theme = theme;
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeSwitch.checked ? "#081F5C" : "#800000");
        themeSwitch.setAttribute("aria-label", themeSwitch.checked ? "Aktifkan Day Mode" : "Aktifkan Night Mode");
        try {
            localStorage.setItem("kishin-theme", theme);
        } catch {}
    });
}

// The visible skip control also gives people a way out if a resource stalls.
root.classList.add("is-loading");
const loaderStartedAt = performance.now();
let pageLoaded = document.readyState === "complete";
let loaderReleased = false;
let loaderExited = false;
let loaderReleaseTimer = null;

const releaseLoader = (skip = false) => {
    if (loaderExited || (!pageLoaded && !skip) || (loaderReleased && !skip)) return;
    if (loaderReleaseTimer !== null) window.clearTimeout(loaderReleaseTimer);
    loaderReleased = true;

    const minimumDuration = skip ? 0 : 5000;
    const remaining = Math.max(0, minimumDuration - (performance.now() - loaderStartedAt));

    loaderReleaseTimer = window.setTimeout(() => {
        loaderReleaseTimer = null;
        loaderExited = true;
        root.classList.add("is-ready");

        if (!introScreen) {
            root.classList.remove("is-loading");
            return;
        }

        introScreen.classList.add("hide");
        introScreen.setAttribute("aria-hidden", "true");
        introScreen.inert = true;

        window.setTimeout(() => root.classList.remove("is-loading"), motionPreference.matches ? 0 : 320);
        window.setTimeout(() => introScreen.remove(), motionPreference.matches ? 20 : 760);
    }, remaining);
};

skipLoadingButton?.addEventListener("click", () => releaseLoader(true));

window.addEventListener("load", () => {
    pageLoaded = true;
    releaseLoader();
}, { once: true });

window.setTimeout(() => {
    pageLoaded = true;
    releaseLoader();
}, 2600);

if (pageLoaded) releaseLoader();

const projectEmbed = document.getElementById("project-embed");
const projectEmbedFrame = document.getElementById("project-embed-frame");
const projectEmbedTitle = document.getElementById("project-embed-title");
const projectEmbedFallback = document.getElementById("project-embed-fallback");
const projectEmbedClose = document.querySelector(".project-embed__close");
let lastProjectTrigger = null;

if (projectEmbed?.showModal && projectEmbedFrame) {
    document.querySelectorAll(".project-embed-trigger").forEach((trigger) => {
        trigger.addEventListener("click", (event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            event.preventDefault();
            lastProjectTrigger = trigger;
            const project = trigger.closest(".project-card");
            const title = project?.querySelector("h3")?.textContent.trim() || "Project preview";
            const url = trigger.href;

            projectEmbedTitle.textContent = title;
            projectEmbedFrame.title = `Pratinjau ${title}`;
            projectEmbedFallback.href = url;
            projectEmbed.showModal();
            projectEmbedFrame.src = url;
        });
    });

    projectEmbedClose?.addEventListener("click", () => projectEmbed.close());
    projectEmbed.addEventListener("close", () => {
        projectEmbedFrame.src = "about:blank";
        lastProjectTrigger?.focus();
    });
}

const mainSections = document.querySelectorAll("main > section[id]");
const sectionLinks = document.querySelectorAll('.header .nav-link[href^="#"]');

if ("IntersectionObserver" in window && mainSections.length && sectionLinks.length) {
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                sectionLinks.forEach((link) => {
                    const isCurrent = link.hash === `#${entry.target.id}`;
                    link.classList.toggle("active", isCurrent);

                    if (isCurrent) {
                        link.setAttribute("aria-current", "location");
                    } else {
                        link.removeAttribute("aria-current");
                    }
                });
            });
        },
        { rootMargin: "-25% 0px -60% 0px", threshold: 0 },
    );

    mainSections.forEach((section) => sectionObserver.observe(section));
}

document.querySelectorAll('#navbarMenu a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
        const menu = document.getElementById("navbarMenu");
        const toggle = document.querySelector(".navbar-toggler");

        if (!menu?.classList.contains("show")) return;

        if (window.bootstrap?.Collapse) {
            window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
        } else {
            menu.classList.remove("show");
            toggle?.setAttribute("aria-expanded", "false");
        }
    });
});

if (window.Lenis && !motionPreference.matches) {
    window.siteLenis = new Lenis({
        anchors: true,
        lerp: 0.085,
    });

    if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
        window.siteLenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => window.siteLenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    } else {
        const raf = (time) => {
            window.siteLenis.raf(time);
            requestAnimationFrame(raf);
        };

        requestAnimationFrame(raf);
    }
}

if (window.gsap && window.ScrollTrigger && !motionPreference.matches) {
    gsap.registerPlugin(ScrollTrigger);

    const headings = document.querySelectorAll(
        ".hero h1, .works-heading h2, .about-heading h2, .education-heading h2",
    );

    headings.forEach((heading) => {
        const originalText = heading.textContent.trim().replace(/\s+/g, " ");
        heading.setAttribute("aria-label", originalText);

        const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
        const textNodes = [];

        while (walker.nextNode()) textNodes.push(walker.currentNode);

        textNodes.forEach((textNode) => {
            const parts = textNode.textContent.split(/(\s+)/);
            const fragment = document.createDocumentFragment();

            parts.forEach((part) => {
                if (!part) return;

                if (/^\s+$/.test(part)) {
                    fragment.append(document.createTextNode(part));
                    return;
                }

                const mask = document.createElement("span");
                mask.className = "word-mask";
                mask.setAttribute("aria-hidden", "true");

                const word = document.createElement("span");
                word.className = "word-reveal";
                word.textContent = part;
                mask.append(word);
                fragment.append(mask);
            });

            textNode.replaceWith(fragment);
        });

        gsap.fromTo(
            heading.querySelectorAll(".word-reveal"),
            { yPercent: 115, opacity: 0 },
            {
                yPercent: 0,
                opacity: 1,
                duration: 0.8,
                stagger: 0.09,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: heading,
                    start: "top 82%",
                    once: true,
                },
            },
        );
    });

    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
}

(() => {
  const init = () => {
    const root = document.querySelector('#projects');
    if (!root || !window.gsap || !window.ScrollTrigger) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const CHARS = '!<>-_\\/[]{}=+*^?#01';

    // efek scramble teks
    const scramble = (el, duration = 0.8) => {
      if (!el) return;
      const finalText = el.textContent;
      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        duration,
        ease: 'none',
        onUpdate() {
          const n = Math.floor(state.p * finalText.length);
          el.textContent =
            finalText.slice(0, n) +
            [...finalText.slice(n)]
              .map((c) => (c === ' ' ? c : CHARS[(Math.random() * CHARS.length) | 0]))
              .join('');
        },
        onComplete() {
          el.textContent = finalText;
        },
      });
    };

    /* ---------- HEADING ---------- */
    const head = gsap.timeline({
      defaults: { ease: 'power3.out' },
      scrollTrigger: { trigger: root.querySelector('.works-heading'), start: 'top 85%', once: true },
    });

    head
      .from(root.querySelector('.section-label'), { x: -30, opacity: 0, duration: 0.6 })
      .from(
        root.querySelector('.works-heading h2'),
        { clipPath: 'inset(0 100% 0 0)', x: -40, duration: 0.9, clearProps: 'clipPath,transform' },
        '-=0.3'
      )
      .from(root.querySelector('.section-description'), { y: 20, opacity: 0, duration: 0.6 }, '-=0.5')
      .from(root.querySelector('.works-count'), { opacity: 0, duration: 0.5 }, '-=0.6');

    // hitung naik: "03 WORKS"
    const count = root.querySelector('.works-count');
    if (count) {
      const m = count.textContent.trim().match(/^(\d+)(.*)$/);
      if (m) {
        const total = +m[1];
        const pad = m[1].length;
        const rest = m[2];
        const o = { v: 0 };
        count.textContent = String(0).padStart(pad, '0') + rest;
        gsap.to(o, {
          v: total,
          duration: 1.2,
          ease: 'power2.out',
          scrollTrigger: { trigger: count, start: 'top 90%', once: true },
          onUpdate() {
            count.textContent = String(Math.round(o.v)).padStart(pad, '0') + rest;
          },
        });
      }
    }

    /* ---------- KARTU PROJECT ---------- */
    root.querySelectorAll('.project-card').forEach((card) => {
      const image = card.querySelector('.project-image');
      const number = card.querySelector('.project-number');
      const category = card.querySelector('.project-category');
      const infoItems = card.querySelectorAll('.project-info > *');

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: card, start: 'top 85%', once: true },
      });

      tl.from(card, { y: 80, opacity: 0, duration: 0.8, clearProps: 'transform,opacity' })
        .from(
          image,
          { clipPath: 'inset(100% 0 0 0)', duration: 0.9, clearProps: 'clipPath' },
          '-=0.5'
        )
        .add(() => {
          scramble(number, 0.7);
          scramble(category, 0.7);
        }, '-=0.6')
        .from(
          infoItems,
          { y: 30, opacity: 0, duration: 0.6, stagger: 0.1, clearProps: 'transform,opacity' },
          '-=0.5'
        );
    });

    // hitung ulang posisi setelah semua aset termuat
    window.addEventListener('load', () => ScrollTrigger.refresh());
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

(() => {
  const modal = document.getElementById('landscapeModal');
  const img = modal.querySelector('.lm-img');

  // capture = jalan lebih dulu dari handler embed lama,
  // tapi hanya untuk link yang punya data-embed="landscape"
  document.addEventListener(
    'click',
    (e) => {
      const trigger = e.target.closest('[data-embed="landscape"]');
      if (!trigger) return; // link lain: tidak diapa-apakan

      e.preventDefault();
      e.stopPropagation(); // cegah embed lama ikut terbuka

      img.src = trigger.getAttribute('href');
      img.alt = trigger.textContent.trim() || 'Pratinjau proyek';
      modal.showModal();
      window.lenis?.stop();
    },
    true
  );

  modal.querySelector('.lm-close').addEventListener('click', () => modal.close());

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });

  modal.addEventListener('close', () => {
    img.removeAttribute('src');
    window.lenis?.start();
  });
})();
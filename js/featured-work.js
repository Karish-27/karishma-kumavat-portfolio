// featured-work.js — horizontal carousel pinned on vertical scroll (desktop)
//                    auto-advancing scroll-snap carousel (mobile)

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

document.addEventListener("DOMContentLoaded", () => {
  const isHomePage = document.querySelector(".page.home-page");
  if (!isHomePage) return;

  gsap.registerPlugin(ScrollTrigger);

  const section = document.querySelector(".featured-work-scroll");
  const container = document.querySelector(".featured-scroll-container");
  const cards = gsap.utils.toArray(".project-card");
  const dots = gsap.utils.toArray(".scroll-dot");

  if (!section || !container || cards.length === 0) return;

  // ─── helpers ───────────────────────────────────────────────────────────────

  const isMobile = () => window.innerWidth <= 1000;

  const setActive = (index) => {
    cards.forEach((c, i) => c.classList.toggle("is-active", i === index));
    dots.forEach((d, i) => d.classList.toggle("active", i === index));
  };

  // ─── mobile infinite carousel ───────────────────────────────────────────────
  // Layout: [clones of all N cards] [real N cards] [clones of all N cards]
  // Slots:   0 … N-1                N … 2N-1       2N … 3N-1
  //
  // Auto-advance always moves +1 slot (never backwards).
  // When scroll settles inside a clone zone, we silently teleport to the
  // equivalent real-zone slot — user never sees the jump.

  let autoPlayTimer = null;
  let currentIndex = 0;   // real card index  (0 … realCount-1)
  let currentSlot  = 0;   // absolute slot in the infinite track
  let realCount    = 0;
  let isJumping    = false;
  let settleTimer  = null;

  const buildInfiniteTrack = () => {
    realCount = cards.length;
    container.querySelectorAll(".project-card-clone").forEach((el) => el.remove());

    const makeClones = () => cards.map((c) => {
      const cl = c.cloneNode(true);
      cl.classList.add("project-card-clone");
      cl.removeAttribute("data-index");
      return cl;
    });

    // Prepend in order so slot(0)=clone0 … slot(N-1)=cloneN-1
    makeClones().reverse().forEach((cl) => container.insertBefore(cl, container.firstChild));
    // Append: slot(2N)=clone0 … slot(3N-1)=cloneN-1
    makeClones().forEach((cl) => container.appendChild(cl));

    // Silently land on the first real card (slot = realCount)
    currentSlot  = realCount;
    currentIndex = 0;
    isJumping = true;
    container.scrollLeft = currentSlot * container.clientWidth;
    isJumping = false;
  };

  // Smooth-scroll to any absolute slot (used by auto-advance & dot clicks)
  const goToSlot = (slot) => {
    currentSlot = slot;
    container.scrollTo({ left: slot * container.clientWidth, behavior: "smooth" });
  };

  // After scroll settles: silently teleport out of clone zones
  const handleSettle = () => {
    const slot = Math.round(container.scrollLeft / container.clientWidth);
    let teleport = null;

    if (slot < realCount)          teleport = slot + realCount;   // prepend clone → real
    else if (slot >= realCount * 2) teleport = slot - realCount;  // append clone  → real

    if (teleport !== null) {
      isJumping = true;
      container.scrollLeft = teleport * container.clientWidth;
      currentSlot = teleport;
      isJumping = false;
    } else {
      currentSlot = slot;
    }

    const realIdx = currentSlot - realCount;
    if (realIdx >= 0 && realIdx < realCount) {
      currentIndex = realIdx;
      setActive(currentIndex);
    }
  };

  const resetAutoPlay = () => {
    clearInterval(autoPlayTimer);
    // Always move forward by exactly 1 slot — never jump backwards
    autoPlayTimer = setInterval(() => goToSlot(currentSlot + 1), 3000);
  };

  // Touch direction guard — stops Lenis from eating horizontal swipes
  let touchStartX = 0;
  let touchStartY = 0;

  const onTouchStart = (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  };

  const onTouchMove = (e) => {
    const dx = Math.abs(e.touches[0].clientX - touchStartX);
    const dy = Math.abs(e.touches[0].clientY - touchStartY);
    if (dx > dy) e.stopPropagation();
  };

  const startMobileCarousel = () => {
    buildInfiniteTrack();
    container.setAttribute("data-lenis-prevent", "");
    container.addEventListener("touchstart", onTouchStart, { passive: true });
    container.addEventListener("touchmove", onTouchMove, { passive: true });
    container.addEventListener("scroll", onContainerScroll, { passive: true });
    dots.forEach((dot) => dot.addEventListener("click", onDotClickMobile));
    setActive(0);
    resetAutoPlay();
  };

  const onContainerScroll = () => {
    if (isJumping) return;
    // Debounce: wait for scroll to fully settle before teleporting
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      handleSettle();
      resetAutoPlay(); // re-anchor timer after any manual swipe
    }, 150);
  };

  const onDotClickMobile = (e) => {
    const index = parseInt(e.currentTarget.dataset.index, 10);
    if (isNaN(index)) return;
    goToSlot(realCount + index);
    currentIndex = index;
    setActive(index);
    resetAutoPlay();
  };

  const stopMobileCarousel = () => {
    clearInterval(autoPlayTimer);
    clearTimeout(settleTimer);
    autoPlayTimer = null;
    container.removeAttribute("data-lenis-prevent");
    container.removeEventListener("touchstart", onTouchStart);
    container.removeEventListener("touchmove", onTouchMove);
    container.removeEventListener("scroll", onContainerScroll);
    dots.forEach((dot) => dot.removeEventListener("click", onDotClickMobile));
    container.querySelectorAll(".project-card-clone").forEach((el) => el.remove());
  };

  // ─── desktop GSAP scroll ────────────────────────────────────────────────────

  let ctx;

  const initDesktop = () => {
    if (ctx) ctx.revert();

    ctx = gsap.context(() => {
      const totalScroll = container.scrollWidth - window.innerWidth;

      gsap.to(container, {
        x: -totalScroll,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${totalScroll}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: () => {
            const centerX = window.innerWidth / 2;
            let closestIndex = 0;
            let closestDist = Infinity;

            cards.forEach((card, i) => {
              const rect = card.getBoundingClientRect();
              const cardCenter = rect.left + rect.width / 2;
              const dist = Math.abs(cardCenter - centerX);
              if (dist < closestDist) {
                closestDist = dist;
                closestIndex = i;
              }
            });

            setActive(closestIndex);
          },
        },
      });
    });

    // Dot clicks — desktop
    dots.forEach((dot) => {
      dot.addEventListener("click", onDotClickDesktop);
    });

    setActive(0);
  };

  const onDotClickDesktop = (e) => {
    const index = parseInt(e.currentTarget.dataset.index, 10);
    if (isNaN(index) || !cards[index]) return;

    const st = ScrollTrigger.getAll().find((t) => t.trigger === section);
    if (!st) return;

    const progress = index / (cards.length - 1);
    const scrollTo = st.start + (st.end - st.start) * progress;

    gsap.to(window, { scrollTo: { y: scrollTo }, duration: 0.8, ease: "power2.inOut" });
  };

  const stopDesktop = () => {
    if (ctx) { ctx.revert(); ctx = null; }
    dots.forEach((dot) => dot.removeEventListener("click", onDotClickDesktop));
  };

  // ─── init & responsive switch ───────────────────────────────────────────────

  let mobileActive = false;

  const setup = () => {
    if (isMobile()) {
      if (!mobileActive) {
        stopDesktop();
        // Reset any GSAP inline transform
        gsap.set(container, { clearProps: "x,transform" });
        startMobileCarousel();
        mobileActive = true;
      }
    } else {
      if (mobileActive) {
        stopMobileCarousel();
        mobileActive = false;
      }
      initDesktop();
    }
  };

  setup();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(setup, 200);
  });
});

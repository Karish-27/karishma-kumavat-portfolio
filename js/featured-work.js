// featured-work.js — horizontal carousel pinned on vertical scroll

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

  let ctx;

  const init = () => {
    // Kill previous context on resize
    if (ctx) ctx.revert();

    ctx = gsap.context(() => {
      // Total horizontal distance to scroll
      const totalScroll = container.scrollWidth - window.innerWidth;

      // Pin section and translate container horizontally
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
            // Figure out which card is closest to center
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

            // Update active card
            cards.forEach((card, i) => {
              card.classList.toggle("is-active", i === closestIndex);
            });

            // Update dots
            dots.forEach((dot, i) => {
              dot.classList.toggle("active", i === closestIndex);
            });
          },
        },
      });
    });
  };

  init();

  // Dot click — scroll to corresponding card
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const index = parseInt(dot.dataset.index, 10);
      if (isNaN(index) || !cards[index]) return;

      const st = ScrollTrigger.getAll().find(
        (t) => t.trigger === section
      );
      if (!st) return;

      // Calculate the progress for this card
      const progress = index / (cards.length - 1);
      const scrollTo = st.start + (st.end - st.start) * progress;

      gsap.to(window, {
        scrollTo: { y: scrollTo },
        duration: 0.8,
        ease: "power2.inOut",
      });
    });
  });

  // Activate first card immediately
  if (cards.length > 0) cards[0].classList.add("is-active");

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(init, 200);
  });
});

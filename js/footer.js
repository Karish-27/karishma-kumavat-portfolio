// footer.js — simple fade-in animation for the footer

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

document.addEventListener("DOMContentLoaded", () => {
  const isContactPage = document.querySelector(".page.contact-page");
  if (isContactPage) return;

  gsap.registerPlugin(ScrollTrigger);

  const footer = document.querySelector("footer");
  if (!footer) return;

  // Animate footer elements on scroll
  gsap.from(".footer-header h1", {
    y: 40,
    opacity: 0,
    duration: 0.8,
    ease: "power3.out",
    scrollTrigger: {
      trigger: footer,
      start: "top 80%",
      toggleActions: "play none none none",
    },
  });

  gsap.from(".footer-contact-item", {
    y: 20,
    opacity: 0,
    duration: 0.6,
    stagger: 0.15,
    ease: "power3.out",
    scrollTrigger: {
      trigger: footer,
      start: "top 75%",
      toggleActions: "play none none none",
    },
  });

  gsap.from(".footer-social-icon", {
    scale: 0,
    opacity: 0,
    duration: 0.5,
    stagger: 0.1,
    ease: "back.out(1.7)",
    scrollTrigger: {
      trigger: footer,
      start: "top 70%",
      toggleActions: "play none none none",
    },
  });
});

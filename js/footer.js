// footer.js — simple fade-in animation for the footer

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

document.addEventListener("DOMContentLoaded", () => {
  const isContactPage = document.querySelector(".page.contact-page");
  if (isContactPage) return;

  gsap.registerPlugin(ScrollTrigger);

  const footer = document.querySelector("footer");
  if (!footer) return;

  gsap.fromTo(
    ".footer-social-icon",
    { y: 20, opacity: 0 },
    {
      y: 0,
      opacity: 0.85,
      duration: 0.6,
      stagger: 0.1,
      ease: "power3.out",
      immediateRender: false,
      scrollTrigger: {
        trigger: footer,
        start: "top 90%",
        toggleActions: "play none none none",
      },
    }
  );

  gsap.fromTo(
    ".footer-description",
    { y: 20, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: "power3.out",
      immediateRender: false,
      scrollTrigger: {
        trigger: footer,
        start: "top 85%",
        toggleActions: "play none none none",
      },
    }
  );

  gsap.fromTo(
    ".footer-logo",
    { scale: 0.85, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      ease: "power3.out",
      immediateRender: false,
      scrollTrigger: {
        trigger: footer,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    }
  );
});

// Menu mobile et année du pied de page.
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Ouvrir le menu");
    });
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

// ===== Animations d'interface =====
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".site-header");

  // Barre de progression + ombre de l'en-tête
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Apparition au défilement (avec décalage entre cartes voisines)
  if (!reduce && "IntersectionObserver" in window) {
    const sel = ".section-heading, .panel, .skill-card, .project-card, .cta-panel, .detail-card, .table-wrap, .notice, .contact-card";
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    document.querySelectorAll(sel).forEach((el) => {
      const i = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.setProperty("--d", (i % 4) * 90 + "ms");
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  // Lueur qui suit la souris + légère inclinaison des cartes projet
  const cards = ".panel, .skill-card, .project-card, .cta-panel, .contact-card";
  document.querySelectorAll(cards).forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty("--mx", x + "px");
      el.style.setProperty("--my", y + "px");
      if (!reduce && el.classList.contains("project-card")) {
        el.style.setProperty("--ry", ((x / r.width - 0.5) * 5).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((0.5 - y / r.height) * 5).toFixed(2) + "deg");
      }
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  });

  // Bouton « Copier l'adresse »
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const old = btn.textContent;
      try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = "Adresse copiée ✓"; }
      catch (e) { btn.textContent = "Copie impossible"; }
      setTimeout(() => (btn.textContent = old), 1800);
    });
  });
})();

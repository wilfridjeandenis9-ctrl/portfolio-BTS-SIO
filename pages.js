// Carte (iframe Google Maps) et formulaire de contact par e-mail.
(function () {
  document.querySelectorAll("[data-map]").forEach((box) => {
    const q = (box.dataset.map || "").trim();
    if (!q) return;
    const f = document.createElement("iframe");
    f.src = "https://www.google.com/maps?q=" + encodeURIComponent(q) + "&output=embed";
    f.loading = "lazy";
    f.title = box.dataset.title || "Carte";
    f.referrerPolicy = "no-referrer-when-downgrade";
    box.textContent = "";
    box.appendChild(f);
  });

  const form = document.querySelector("#contact-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const body = (d.get("message") || "") + "\n\n— " + (d.get("nom") || "") + " (" + (d.get("email") || "") + ")";
      const subject = "Message depuis le portfolio — " + (d.get("nom") || "");
      window.location.href = "mailto:" + form.dataset.to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }
})();

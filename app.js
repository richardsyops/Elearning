(() => {
  "use strict";

  const nav = document.querySelector(".nav-links");
  const header = document.querySelector(".site-header, .header");
  if (nav && header) {
    const toggle = document.createElement("button");
    toggle.className = "menu-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "primary-navigation");
    toggle.setAttribute("aria-label", "Open navigation");
    toggle.textContent = "Menu";
    nav.id = "primary-navigation";
    header.querySelector("nav")?.append(toggle);
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      toggle.textContent = open ? "Close" : "Menu";
      nav.classList.toggle("is-open", open);
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
        toggle.textContent = "Menu";
      }
    });
  }

  document.querySelectorAll(".footer-card").forEach((card) => {
    const input = card.querySelector('input[type="email"]');
    const button = card.querySelector("button");
    if (!input || !button) return;
    button.addEventListener("click", (event) => {
      event.preventDefault();
      if (!input.reportValidity()) return;
      let status = card.querySelector(".form-status");
      if (!status) {
        status = document.createElement("p");
        status.className = "form-status";
        status.setAttribute("role", "status");
        card.append(status);
      }
      status.textContent = "Thanks for your interest. Newsletter signup is a demo and is not connected to a mailing service yet.";
    });
  });

  const contactCard = document.querySelector(".form-card");
  if (contactCard) {
    const button = contactCard.querySelector('button[type="submit"]');
    if (button) {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        let status = contactCard.querySelector(".form-status");
        if (!status) {
          status = document.createElement("p");
          status.className = "form-status";
          status.setAttribute("role", "status");
          contactCard.append(status);
        }
        status.textContent = "This contact form is a front-end demo. Connect a secure form service before collecting or sending messages.";
      });
    }
  }

  document.querySelectorAll(".bottom-bar").forEach((bar) => {
    bar.textContent = bar.textContent.replace(/©\s*\d{4}/, "© " + new Date().getFullYear());
  });
})();
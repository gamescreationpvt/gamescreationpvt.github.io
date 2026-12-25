(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const site = typeof SITE === "undefined" ? {} : SITE;
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  document.documentElement.classList.add("js");

  // Menu
  const menu = $(".menu-toggle"), nav = $("#nav");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
    menu.textContent = open ? "Close" : "Menu";
  };
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); }
  });

  // Contact details
  if (site.email) document.querySelectorAll("[data-email]").forEach((a) => {
    a.href = "mailto:" + site.email;
    a.textContent = site.email;
  });
  if (site.phone) document.querySelectorAll("[data-phone]").forEach((box) => {
    const a = box.querySelector("a");
    a.href = "tel:" + site.phone.replace(/[^+\d]/g, "");
    a.textContent = site.phone;
    box.hidden = false;
  });

  const copy = $("#copyEmail");
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText($(".email").textContent); copy.textContent = "Email address copied"; }
      catch { copy.textContent = "Select the address above to copy it"; }
      setTimeout(() => { copy.textContent = "Copy email address"; }, 2500);
    });
  }

  const socials = $("#socials");
  if (socials) (site.socials || []).forEach((s) => {
    const a = make("a", "", s.name);
    a.href = s.url; a.target = "_blank"; a.rel = "noopener noreferrer";
    socials.append(a);
  });

  // Games
  const grid = $("#gamesGrid"), games = site.games || [];
  if (!grid || !games.length) return;
  const card = (g) => {
    const el = make("article", "game"), img = make("img");
    img.alt = ""; img.loading = "lazy";
    img.onerror = () => { img.onerror = null; img.src = "assets/game-placeholder.svg"; };
    img.src = g.image || "assets/game-placeholder.svg";
    el.append(img, make("h3", "", g.title), make("div", "type", g.category), make("p", "", g.description));
    if (g.playLink) {
      const a = make("a", "play-link", "View on Google Play");
      a.href = g.playLink; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", "View " + g.title + " on Google Play");
      el.append(a);
    }
    return el;
  };
  const show = (type) => grid.replaceChildren(...games.filter((g) => type === "All" || g.category === type).map(card));
  const types = [...new Set(games.map((g) => g.category).filter(Boolean))];
  if (types.length > 1) {
    const bar = $("#filters");
    bar.hidden = false;
    ["All", ...types].forEach((t) => {
      const b = make("button", "", t);
      b.type = "button";
      b.setAttribute("aria-pressed", t === "All");
      b.addEventListener("click", () => {
        bar.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        show(t);
      });
      bar.append(b);
    });
  }
  show("All");
})();

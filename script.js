const pages = [...document.querySelectorAll(".page")];
const tabLinks = [...document.querySelectorAll("[data-tab-link]")];
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".tab-nav");
const dialog = document.querySelector(".project-dialog");

function showPage(name) {
  const pageName = pages.some((page) => page.dataset.page === name) ? name : "home";
  pages.forEach((page) => {
    const isActive = page.dataset.page === pageName;
    page.hidden = !isActive;
    page.classList.toggle("active", isActive);
  });
  tabLinks.forEach((link) => {
    const active = link.dataset.tabLink === pageName;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.title = `${pageName === "home" ? "Vitória Teresa" : `${pageName[0].toUpperCase()}${pageName.slice(1)} — Vitória Teresa`}`;
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  window.scrollTo({ top: 0, behavior: "instant" });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.focus();
  }
});

function route() {
  showPage(window.location.hash.slice(1) || "home");
}

window.addEventListener("hashchange", route);
tabLinks.forEach((link) => link.addEventListener("click", () => {
  if (window.location.hash === link.hash) route();
}));
menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

const filters = document.querySelectorAll(".filter");
filters.forEach((filter) => {
  filter.setAttribute("aria-pressed", String(filter.classList.contains("active")));
  filter.addEventListener("click", () => {
    filters.forEach((item) => item.setAttribute("aria-pressed", String(item === filter)));
    document.querySelector(".filter.active").classList.remove("active");
    filter.classList.add("active");
    document.querySelectorAll(".project-card").forEach((card) => {
      const categories = card.dataset.category.split(/\s+/);
      card.hidden = filter.dataset.filter !== "all" && !categories.includes(filter.dataset.filter);
    });
  });
});

const projectDetails = {
  map: ["Data analysis · 2026", "Alt Protein Startups Brazil Map", "An interactive map of Brazilian startups working in cultivated meat, fermentation, and plant-based food innovation.", "https://altprotein-startups-brazil-map-wivtipmzexyq5w9hxkg8td.streamlit.app/", "Open interactive map ↗"],
  repository: ["Data repository · 2026", "Reproducible materials for the study of cultivated meat regulation (Brazil)", "Open repository containing reproducible materials for the systematic mapping of scientific literature and official documents regarding the regulation of cultivated meat in Brazil. Includes screening records, R analysis, and PRISMA methodology documentation.", "https://github.com/vitoriaconrado/cultivated-meat-brazil-review", "Open GitHub repository ↗"],
};

document.querySelectorAll(".project-open").forEach((button) => {
  button.addEventListener("click", () => {
    const [kicker, title, copy, href, label] = projectDetails[button.dataset.project];
    document.querySelector("#dialog-kicker").textContent = kicker;
    document.querySelector("#dialog-title").textContent = title;
    document.querySelector("#dialog-copy").textContent = copy;
    const link = document.querySelector("#dialog-link");
    link.href = href;
    link.textContent = label;
    if (typeof dialog.showModal === "function") dialog.showModal();
  });
});
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

route();

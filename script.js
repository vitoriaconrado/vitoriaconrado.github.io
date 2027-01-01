const pages = [...document.querySelectorAll(".page")];
const tabLinks = [...document.querySelectorAll("[data-tab-link]")];
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".tab-nav");
const dialog = document.querySelector(".project-dialog");
const languageSwitch = document.querySelector(".language-switch");
const languageButtons = languageSwitch.querySelectorAll("button");
const languageKey = "teresa.site.language";

// Keep the English markup (including inline emphasis) when switching back.
const translations = [...document.querySelectorAll("[data-pt]")].map(element => ({
  element, english: [...element.childNodes], portuguese: element.dataset.pt,
}));
const attributes = [];
for (const [name, source] of [["aria-label", "data-pt-label"], ["alt", "data-pt-alt"], ["content", "data-pt-content"]]) {
  for (const element of document.querySelectorAll(`[${source}]`)) {
    attributes.push({ element, name, english: element.getAttribute(name), portuguese: element.getAttribute(source) });
  }
}

const siteName = document.title;

function updateTitle() {
  const current = nav.querySelector('[aria-current="page"]');
  document.title = current && current.dataset.tabLink !== "home"
    ? `${current.textContent} — ${siteName}` : siteName;
}

function setLanguage(language) {
  const pt = language === "pt-BR";
  document.documentElement.lang = language;
  for (const {element, english, portuguese} of translations) {
    if (pt) element.textContent = portuguese;
    else element.replaceChildren(...english);
  }
  for (const {element, name, english, portuguese} of attributes) {
    element.setAttribute(name, pt ? portuguese : english);
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  }
  updateTitle();
}

try {
  if (localStorage.getItem(languageKey) === "pt-BR") setLanguage("pt-BR");
} catch { /* English is the default when browser storage is unavailable. */ }

for (const button of languageButtons) {
  button.addEventListener("click", () => {
    const language = button.dataset.lang;
    if (language !== document.documentElement.lang) setLanguage(language);
    try {
      localStorage.setItem(languageKey, language);
    } catch { /* Visitors can still switch languages for this session. */ }
  });
}
languageSwitch.hidden = false;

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
  updateTitle();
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
  map: {
    href: "https://altprotein-startups-brazil-map-wivtipmzexyq5w9hxkg8td.streamlit.app/",
    en: {
      title: "Alt Protein Startups Brazil Map",
      copy: "An interactive map of Brazilian startups working in cultivated meat, fermentation, and plant-based food innovation.",
      label: "Open interactive map ↗",
    },
    "pt-BR": {
      title: "Startups de proteínas alternativas no Brasil",
      copy: "Explore o mapa para ver onde ficam as startups brasileiras que trabalham com carne cultivada, fermentação e alimentos de origem vegetal.",
      label: "Abrir mapa interativo ↗",
    },
  },
  repository: {
    href: "https://github.com/vitoriaconrado/cultivated-meat-brazil-review",
    en: {
      title: "Reproducible materials for the study of cultivated meat regulation (Brazil)",
      copy: "Open repository containing reproducible materials for the systematic mapping of scientific literature and official documents regarding the regulation of cultivated meat in Brazil. Includes screening records, R analysis, and PRISMA methodology documentation.",
      label: "Open GitHub repository ↗",
    },
    "pt-BR": {
      title: "Regulação da carne cultivada no Brasil",
      copy: "No repositório, você pode consultar a triagem dos artigos e documentos oficiais, conferir as etapas de seleção segundo as diretrizes PRISMA e reproduzir as análises em R.",
      label: "Ver repositório no GitHub ↗",
    },
  },
};

document.querySelectorAll(".project-open").forEach((button) => {
  button.addEventListener("click", () => {
    const project = projectDetails[button.dataset.project];
    const {title, copy, label} = project[document.documentElement.lang];
    document.querySelector("#dialog-kicker").textContent = button.closest(".project-info").querySelector(".eyebrow").textContent;
    document.querySelector("#dialog-title").textContent = title;
    document.querySelector("#dialog-copy").textContent = copy;
    const link = document.querySelector("#dialog-link");
    link.href = project.href;
    link.textContent = label;
    if (typeof dialog.showModal === "function") dialog.showModal();
  });
});
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

route();

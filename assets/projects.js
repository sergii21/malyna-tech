// Сторінка «Усі проєкти»: пошук (?q= з форми на головній), фільтр за категорією, картки.
import { PROJECTS, CATEGORIES } from "./data.js";
import { lang, t, initPage, loadProjects } from "./i18n.js";

let projects = PROJECTS;
let filter = "all";
const input = document.getElementById("ask-input");
input.value = new URLSearchParams(location.search).get("q") || "";

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

function icon(id) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(NS, "use");
  use.setAttribute("href", "#" + id);
  svg.append(use);
  return svg;
}

const haystack = (p) =>
  [p.title, p.title_en, p.desc_uk, p.desc_en, p.category, t("f." + p.category), p.year, ...(p.stack || [])]
    .join(" ")
    .toLowerCase();

function card(p) {
  // Та сама картка, що й у макеті («case»): тег, заголовок, опис, стек, посилання.
  const c = el("article", "case card");
  if (p.id) c.id = p.id;
  const head = el("div", "card__head");
  head.append(el("span", "case__tag", t("f." + p.category)), el("span", "case__tag card__year", p.year));
  const tags = el("ul", "tags");
  (p.stack || []).forEach((s) => tags.append(el("li", null, s)));
  const foot = el("div", "card__foot");
  if (!p.private && /^https:\/\//.test(p.repo || "")) {
    const a = el("a", "more", t("p.code"));
    a.href = p.repo;
    a.target = "_blank";
    a.rel = "noopener";
    foot.append(a);
  } else {
    const lock = el("span", "card__lock");
    lock.append(icon("i-lock"), t("p.private"));
    foot.append(lock);
  }
  c.append(
    head,
    el("h3", "case__title", (lang === "en" && p.title_en) || p.title),
    el("p", "case__text", lang === "uk" ? p.desc_uk : p.desc_en || p.desc_uk),
    tags,
    foot
  );
  return c;
}

function renderFilters() {
  const box = document.getElementById("filters");
  box.replaceChildren(
    ...["all", ...CATEGORIES]
      .map((c) => [c, c === "all" ? projects.length : projects.filter((p) => p.category === c).length])
      .filter(([c, n]) => c === "all" || n)
      .map(([c, n]) => {
        const b = el("button", "chip" + (filter === c ? " is-active" : ""));
        b.type = "button";
        b.setAttribute("aria-pressed", String(filter === c));
        b.append(t("f." + c), el("span", "chip__n", n));
        b.addEventListener("click", () => { filter = c; render(); });
        return b;
      })
  );
}

function renderGrid() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  const list = projects
    .filter((p) => filter === "all" || p.category === filter)
    .filter((p) => words.every((w) => haystack(p).includes(w)))
    .sort((a, b) => b.year - a.year);
  document.getElementById("grid").replaceChildren(...(list.length ? list.map(card) : [el("p", "empty", t("p.empty"))]));
  document.getElementById("ask-status").textContent = words.length ? t("ask.count").replace("{n}", list.length) : "";
}

function render() {
  renderFilters();
  renderGrid();
}

input.addEventListener("input", renderGrid);
document.getElementById("ask-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const url = new URL(location.href);
  if (input.value) url.searchParams.set("q", input.value); else url.searchParams.delete("q");
  history.replaceState(null, "", url);
  renderGrid();
});

initPage(render);
loadProjects().then((list) => {
  projects = list;
  render();
  // Посилання на картку з головної (#platform-workspace) — прокрутити, коли картки вже є.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
});

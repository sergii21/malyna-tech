// Спільне для всіх сторінок: мова, переклад розмітки, рік у підвалі, проєкти з Firestore.
import { I18N, PROJECTS } from "./data.js";
import { firebaseConfig, isConfigured, fb } from "./firebase-config.js";

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* приватний режим */ } },
};

export let lang = store.get("lang") || ((navigator.language || "en").startsWith("uk") ? "uk" : "en");

export const t = (key) => I18N[lang][key] ?? I18N.en[key] ?? key;

export function applyI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((n) => { n.placeholder = t(n.dataset.i18nPlaceholder); });
  document.getElementById("lang")?.setAttribute("aria-label", t("util.switch"));
}

// Перемикач «Ukraine · English» у верхній смузі. onChange перемальовує динамічні частини сторінки.
export function initPage(onChange = () => {}) {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  document.getElementById("lang")?.addEventListener("click", () => {
    lang = lang === "uk" ? "en" : "uk";
    store.set("lang", lang);
    applyI18n();
    onChange();
  });
  applyI18n();
  onChange();
}

// Стартовий список із data.js, або записи з Firestore, коли базу підключено і вона не порожня.
export async function loadProjects() {
  if (!isConfigured()) return PROJECTS;
  try {
    const [{ initializeApp }, { getFirestore, collection, getDocs }] = await Promise.all([fb("app"), fb("firestore")]);
    const snap = await getDocs(collection(getFirestore(initializeApp(firebaseConfig)), "projects"));
    return snap.empty ? PROJECTS : snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    console.warn("Firestore недоступний, показую стартовий список:", e);
    return PROJECTS;
  }
}

// Головна сторінка: тексти з макета + кількість проєктів на кнопці «All N projects».
import { PROJECTS } from "./data.js";
import { t, initPage, loadProjects } from "./i18n.js";

let count = PROJECTS.length;
const allBtn = document.getElementById("all-projects");
const renderCount = () => { allBtn.textContent = t("cases.all").replace("{n}", count); };

initPage(renderCount);
loadProjects().then((list) => { count = list.length; renderCount(); });

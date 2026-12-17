"use strict";

// Paths are relative to the site root. The catalog and chapter headers share these labels.
const adapters = {
  "preliminaries": {
    previousId: "chapter_1",
    geometry: true,
    course: "Функциональный анализ", chapter: "I", title: "Предварительные сведения",
    description: "От обозначений и расстояний до сходимости функций.",
    topics: ["Метрики", "Сходимость", "C[a, b]"]
  },
  "hilbert-spaces": {
    previousId: "chapter_2",
    geometry: true,
    course: "Функциональный анализ", chapter: "II", title: "Гильбертовы пространства",
    description: "Как скалярное произведение задаёт геометрию и как найти ближайший вектор.",
    topics: ["Ортогональность", "Проекции", "Приближение"]
  },
  "banach-spaces": {
    previousId: "chapter_3",
    geometry: true,
    course: "Функциональный анализ", chapter: "III", title: "Банаховы пространства",
    description: "Как сравнивать нормы и проверять свойства линейных операторов.",
    topics: ["Полнота", "Функционалы", "Операторы"]
  },
  riesz: {
    geometry: true,
    course: "Функциональный анализ", chapter: "II", title: "Теорема Рисса",
    description: "От ядра функционала к доказательству теоремы о его представлении.",
    topics: ["Сопряжённое пространство", "Проекции"]
  },
  "measure-theory": {
    previousId: "measure_1",
    geometry: true,
    course: "Вещественный анализ", chapter: "I", title: "Мера",
    description: "От разбиений множеств к измеримости и счётной аддитивности.",
    topics: ["Полукольцо", "Объём", "Измеримость"]
  },
  "lebesgue-measure": {
    previousId: "measure_2",
    geometry: true,
    course: "Вещественный анализ", chapter: "II", title: "Мера Лебега",
    description: "Как устроены множества меры нуль и как меняется объём при линейном преобразовании.",
    topics: ["Множество Кантора", "Проекции", "Определитель"]
  }
};

const catalogGrid = document.querySelector(".catalog-grid");
if (catalogGrid) {
  catalogGrid.innerHTML = Object.entries(adapters).map(([id, item]) => `
    <article class="adapter-card">
      <div>
        <div class="adapter-tag">${item.course} · Глава ${item.chapter}</div>
        <h2 class="adapter-name">${item.title}</h2>
        <p class="adapter-desc">${item.description}</p>
        <div class="chip-list">${item.topics.map(topic => `<span class="vocab-chip">${topic}</span>`).join("")}</div>
      </div>
      <div class="adapter-foot">
        <a class="btn-collapse" href="adapter.html?id=${id}" aria-label="Открыть адаптер «${item.title}»">Открыть →</a>
      </div>
    </article>`).join("");
}

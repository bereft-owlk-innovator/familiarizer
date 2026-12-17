"use strict";

const books = {
  "functional-analysis": {
    title: "Функциональный анализ",
    chapters: {
      "preliminaries": {
        previousId: "chapter_1",
        geometry: true,
        chapter: "I", title: "Предварительные сведения",
        description: "От обозначений и расстояний до сходимости функций.",
        topics: ["Метрики", "Сходимость", "C[a, b]"]
      },
      "hilbert-spaces": {
        previousId: "chapter_2",
        geometry: true,
        chapter: "II", title: "Гильбертовы пространства",
        description: "Как скалярное произведение задаёт геометрию и как найти ближайший вектор.",
        topics: ["Ортогональность", "Проекции", "Приближение"]
      },
      // riesz: {
      //   geometry: true,
      //   chapter: "II", title: "Теорема Рисса",
      //   description: "От ядра функционала к доказательству теоремы о его представлении.",
      //   topics: ["Сопряжённое пространство", "Проекции"]
      // },
      "banach-spaces": {
        previousId: "chapter_3",
        geometry: true,
        chapter: "III", title: "Банаховы пространства",
        description: "Как сравнивать нормы и проверять свойства линейных операторов.",
        topics: ["Полнота", "Функционалы", "Операторы"]
      },
    }
  },
  "real-analysis": {
    title: "Вещественный анализ",
    chapters: {
      "measure-theory": {
        previousId: "measure_1",
        geometry: true,
        chapter: "I", title: "Мера",
        description: "От разбиений множеств к измеримости и счётной аддитивности.",
        topics: ["Полукольцо", "Объём", "Измеримость"]
      },
      "lebesgue-measure": {
        previousId: "measure_2",
        geometry: true,
        chapter: "II", title: "Мера Лебега",
        description: "Как устроены множества меры нуль и как меняется объём при линейном преобразовании.",
        topics: ["Множество Кантора", "Проекции", "Определитель"]
      },
    }
  },
};

const adapters = {};
for (const [book, { title, chapters }] of Object.entries(books)) {
  for (const [id, chapter] of Object.entries(chapters)) {
    adapters[id] = { ...chapter, book, course: title };
  }
}

function chapterCard([id, item]) {
  return `
    <article class="adapter-card">
      <div>
        <div class="adapter-tag">Глава ${item.chapter}</div>
        <h3 class="adapter-name">${item.title}</h3>
        <p class="adapter-desc">${item.description}</p>
        <div class="chip-list">${item.topics.map(topic => `<span class="vocab-chip">${topic}</span>`).join("")}</div>
      </div>
      <div class="adapter-foot">
        <a class="btn-collapse" href="adapter.html?id=${id}" aria-label="Открыть фобию «${item.title}»">Открыть →</a>
      </div>
    </article>`;
}

const catalog = document.getElementById("catalog");
if (catalog) {
  catalog.innerHTML = Object.values(books).map(({ title, chapters }) => `
    <section class="book">
      <h2>${title}</h2>
      <div class="catalog-grid">${Object.entries(chapters).map(chapterCard).join("")}</div>
    </section>`).join("");
}

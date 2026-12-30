"use strict";

const books = {
  statistics: {
    title: "Статистика",
    shared: ["template/js/quantitative.js", "adapters/statistics/shared.js"],
    chapters: {
      "sample": {
        chapter: "I",
        title: "Выборка и эмпирическое распределение",
        description: "Как увидеть повторы, скачки и квантили за списком наблюдений?",
        topics: ["Вариационный ряд", "Частоты", "Медиана"]
      },
      "estimators": {
        chapter: "II",
        title: "Свойства точечных оценок",
        description: "Почему в исправленной дисперсии теряется одна степень свободы?",
        topics: ["Смещение", "Состоятельность", "Точность"]
      },
      "likelihood": {
        chapter: "III",
        title: "Методы оценивания",
        description: "Сравниваем оценки по моментам и по правдоподобию на одних данных.",
        topics: ["Метод моментов", "Максимум правдоподобия"]
      },
      "normal-sample": {
        chapter: "IV",
        title: "Нормальная выборка",
        description: "Разделяем среднее и остатки и выясняем, откуда берутся законы статистик.",
        topics: ["Лемма Фишера", "Хи-квадрат", "Стьюдент"]
      },
      "intervals": {
        chapter: "V",
        title: "Доверительные интервалы",
        description: "Строим интервалы для среднего и дисперсии и проверяем их покрытие.",
        topics: ["Надёжность", "Квантили", "Точность"]
      },
      "hypotheses": {
        chapter: "VI",
        title: "Проверка гипотез",
        description: "Выбираем критическую область и разбираем последствия двух видов ошибок.",
        topics: ["Уровень значимости", "Мощность", "Z-критерий"]
      },
      "comparison": {
        chapter: "VII",
        title: "Сравнение выборок",
        description: "Выбираем тест для парных измерений, независимых групп и разных дисперсий.",
        topics: ["Парный тест", "Уэлч", "F-критерий"]
      },
      "goodness": {
        chapter: "VIII",
        title: "Согласие и однородность",
        description: "Сравниваем частоты с моделью и две эмпирические функции между собой.",
        topics: ["Пирсон", "Колмогоров", "Смирнов"]
      },
      "sequential": {
        chapter: "IX",
        title: "Отношение правдоподобий и последовательные тесты",
        description: "Когда данных уже достаточно для решения и как учитывать цену наблюдений?",
        topics: ["Нейман и Пирсон", "Вальд", "Момент остановки"]
      },
    }
  },
  probability: {
    title: "Теория вероятностей",
    shared: ["template/js/quantitative.js"],
    chapters: {
      "events": {
        chapter: "I",
        title: "События и подсчёт исходов",
        description: "Когда можно делить число благоприятных исходов на общее число исходов?",
        topics: ["Вероятностная мера", "Сочетания", "Пересечение"]
      },
      "conditioning": {
        chapter: "II",
        title: "Условная вероятность и независимость",
        description: "Как меняется пространство исходов, когда мы получаем новую информацию?",
        topics: ["Геометрическая вероятность", "Полная вероятность", "Формула Байеса"]
      },
      "trials": {
        chapter: "III",
        title: "Схемы испытаний",
        description: "Считаем успехи, ждём первого попадания и выбираем шары из урны.",
        topics: ["Схема Бернулли", "Несколько исходов", "Выборка без возврата"]
      },
      "approximations": {
        chapter: "IV",
        title: "Приближения для числа успехов",
        description: "Как выбрать приближение для редких событий, одной точки или целого интервала?",
        topics: ["Предел Пуассона", "Формулы Муавра — Лапласа"]
      },
      "laws": {
        chapter: "V",
        title: "Случайные величины и распределения",
        description: "Читаем скачки функции распределения и находим вероятности по площади.",
        topics: ["Функция распределения", "Плотность", "Медиана"]
      },
      "moments": {
        chapter: "VI",
        title: "Среднее и разброс",
        description: "Что произойдёт со средним и дисперсией после сдвига или смены масштаба?",
        topics: ["Ожидание", "Моменты", "Ковариация"]
      },
      "transforms": {
        chapter: "VII",
        title: "Преобразования случайных величин",
        description: "Переносим вероятность между шкалами и получаем нужное распределение из равномерного.",
        topics: ["Прообраз", "Плотность", "Квантили"]
      },
      "joint": {
        chapter: "VIII",
        title: "Совместные распределения",
        description: "Как восстановить распределение одной координаты и что меняет условие на вторую?",
        topics: ["Таблица вероятностей", "Совместная плотность", "Сумма"]
      },
      "convergence": {
        chapter: "IX",
        title: "Сходимость и законы больших чисел",
        description: "Различаем виды сходимости и оцениваем вероятность большого отклонения.",
        topics: ["Неравенства", "Закон больших чисел", "ЦПТ"]
      },
    }
  },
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
      topology: {
        geometry: true,
        chapter: "IV", title: "Топологические пространства",
        description: "Как описать предел без расстояния и почему слабая окрестность допускает векторы большой нормы?",
        topics: ["Направленности", "Компактность", "Слабые топологии"]
      },
      "locally-convex": {
        geometry: true,
        chapter: "V", title: "Локально выпуклые пространства",
        description: "Как полунормы вместе различают точки и почему для непрерывности хватает конечного числа проверок?",
        topics: ["Полунормы", "Обобщённые функции", "Поляры"]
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
  quantization: {
    title: "Теория квантования",
    shared: ["template/js/quantitative.js", "adapters/quantization/shared.js"],
    chapters: {
      "quantum-states": {
        chapter: "I", title: "Состояния и измерения",
        description: "Как из комплексных коэффициентов получить показания прибора?",
        topics: ["Суперпозиция", "Вероятности", "Повторное измерение"]
      },
      "representations": {
        chapter: "II", title: "Координата и импульс",
        description: "Как одно состояние записать через точки или через волны?",
        topics: ["Дельта-функция", "Преобразование Фурье", "Ядро оператора"]
      },
      "oscillator": {
        chapter: "III", title: "Гармонический осциллятор",
        description: "Почему из уравнения для пружины получается лестница энергий?",
        topics: ["Масштаб длины", "Рекурсия", "Полиномы Эрмита"]
      },
      "ladder-operators": {
        chapter: "IV", title: "Лестничные операторы",
        description: "Как поднимать уровень энергии и собрать состояние с заданной амплитудой?",
        topics: ["Коммутатор", "Число квантов", "Когерентное состояние"]
      },
      "uncertainty": {
        chapter: "V", title: "Неопределённость и движение пакета",
        description: "Что меняется при вращении когерентного состояния на фазовой плоскости?",
        topics: ["Дисперсия", "Граница Гейзенберга", "Квадратуры"]
      },
      "relativistic-energy": {
        chapter: "VI", title: "Релятивистская энергия",
        description: "Как получить уравнение первого порядка и убрать смешанные члены?",
        topics: ["Энергия покоя", "Две ветви", "Антикоммутатор"]
      }
    }
  },
};

const adapters = {};
for (const [book, { title, chapters }] of Object.entries(books)) {
  for (const [id, chapter] of Object.entries(chapters)) {
    adapters[id] = { ...chapter, book, course: title };
  }
}

function chapterKey(id) {
  return chapterStats[id].key || `familiarizer:${adapters[id].previousId || id}:v1`;
}

const medalIcons = {
  "🥉": `<svg role="img" class="medal-svg medal" viewBox="0 0 36 36" aria-label="Бронзовая медаль">
      <polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" fill="#b58b36" stroke="#85621e" stroke-width="1.5"/>
      <circle cx="18" cy="18" r="7" fill="none" stroke="#fff3d6" stroke-width="1.5"/>
      <circle cx="18" cy="18" r="2.2" fill="#fff3d6"/>
    </svg>`,
  "🥈": `<svg role="img" class="medal-svg medal" viewBox="0 0 36 36" aria-label="Серебряная медаль">
      <circle cx="18" cy="18" r="15" fill="#8d96a0" stroke="#5f6770" stroke-width="1.5"/>
      <circle cx="18" cy="18" r="11" fill="none" stroke="#f0f4f8" stroke-width="1.5" stroke-dasharray="3 2"/>
      <polyline points="13,18 17,22 24,14" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  "🥇": `<svg role="img" class="medal-svg medal" viewBox="0 0 36 36" aria-label="Золотая медаль">
      <polygon points="18,2 22,11 32,12 24.5,19 26.5,29 18,24 9.5,29 11.5,19 4,12 14,11" fill="#d4a017" stroke="#997009" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="18" cy="17" r="4" fill="#fff7d6"/>
    </svg>`
};

function medalMarkup(count, total) {
  return medalIcons[medal(count, total)] || "";
}

function catalogMedal(ids) {
  let total = 0, count = 0;
  for (const id of ids) {
    const size = chapterStats[id].total;
    total += size;
    try {
      const completed = JSON.parse(localStorage.getItem(chapterKey(id)))?.completed;
      for (let i = 0; i < size; i++) if (completed?.[i] !== undefined) count++;
    } catch {}
  }
  return medalMarkup(count, total);
}

function subjectCard([id, { title, chapters }]) {
  const count = Object.keys(chapters).length;
  const form = new Intl.PluralRules("ru").select(count);
  const noun = form === "one" ? "глава" : form === "few" ? "главы" : "глав";
  return `
    <a class="adapter-card subject-card subject-row" href="index.html?subject=${encodeURIComponent(id)}">
      <span class="subject-name">${title}</span>
      <span class="subject-chapters">${count} ${noun}</span>
      ${catalogMedal(Object.keys(chapters))}
      <span class="btn btn-secondary btn-sm">Открыть →</span>
    </a>`;
}

function chapterCard([id, item]) {
  let started = false;
  try {
    const saved = JSON.parse(localStorage.getItem(chapterKey(id)));
    started = saved?.current || saved?.records?.length || Object.keys(saved?.completed || {}).length;
  } catch {}
  return `
    <a class="adapter-card chapter-card" href="adapter.html?id=${encodeURIComponent(id)}">
      <span class="chapter-roman">${item.chapter}</span>
      <div>
        <h2 class="chapter-card-title">${item.title}</h2>
        <p class="chapter-card-desc">${item.description}</p>
        <div class="tag-row">${item.topics.map(topic => `<span class="tag-chip">${topic}</span>`).join("")}</div>
      </div>
      ${catalogMedal([id])}
      <span class="btn btn-secondary btn-sm">${started ? "Продолжить" : "Открыть"} →</span>
    </a>`;
}

function chapterAssets(id) {
  const item = adapters[id];
  const folder = `adapters/${item.book}/${id}`;
  return {
    styles: item.geometry ? [folder + "/geometry.css?v=2"] : [],
    scripts: [
      "template/js/adapter.js?v=6", "template/js/tasks.js",
      ...(item.geometry ? [folder + "/geometry.js?v=2"] : []),
      ...(books[item.book].shared || []).map(src => src + "?v=2"),
      folder + "/content.js?v=2", "template/js/exercises.js?v=7"
    ]
  };
}

const catalog = document.getElementById("catalog");
const catalogTitle = document.title;
const heading = catalog && document.querySelector(".chapter-title");
const transferButton = catalog && document.querySelector(".qr-open");
const prefetched = new Set();
function warmChapters(ids) {
  if (location.protocol === "file:" || navigator.connection?.saveData || document.body.classList.contains("locked")) return;
  const urls = ["template/css/models.css", "template/js/load.js?v=7"];
  for (const id of ids) {
    const {scripts, styles} = chapterAssets(id);
    urls.push(...scripts, ...styles, "adapter.html?id=" + encodeURIComponent(id));
  }
  for (const url of urls) {
    if (prefetched.has(url)) continue;
    prefetched.add(url);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = url;
    document.head.append(link);
  }
}
function renderCatalog() {
  if (!catalog) return;
  const subject = new URLSearchParams(location.search).get("subject");
  const inSubject = Object.hasOwn(books, subject);
  heading.hidden = !inSubject;
  transferButton.hidden = inSubject;
  if (inSubject) {
    const { title, chapters } = books[subject];
    document.title = title + " · Дефобизатор";
    heading.innerHTML = title + " " + catalogMedal(Object.keys(chapters));
    document.getElementById("all-subjects").hidden = false;
    catalog.classList.remove("subjects");
    catalog.setAttribute("aria-label", "Главы");
    catalog.innerHTML = Object.entries(chapters).map(chapterCard).join("");
    warmChapters(Object.keys(chapters));
  } else {
    document.title = catalogTitle;
    heading.replaceChildren();
    document.getElementById("all-subjects").hidden = true;
    catalog.setAttribute("aria-label", "Предметы");
    catalog.classList.add("subjects");
    catalog.innerHTML = Object.entries(books).map(subjectCard).join("");
  }
}
renderCatalog();
if (catalog) {
  // Keep the catalog and its audio context alive across subject changes.
  document.addEventListener("click", event => {
    const link = event.target.closest(".subject-card, #all-subjects, .brand");
    if (!link || event.defaultPrevented || event.button || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    try { history.pushState(null, "", link.href); } catch { return; }
    event.preventDefault();
    renderCatalog();
    window.scrollTo({top: 0, behavior: "instant"});
    const target = heading.hidden ? catalog : heading;
    target.tabIndex = -1;
    target.focus({preventScroll: true});
  });
  window.addEventListener("popstate", renderCatalog);
  window.addEventListener("pageshow", e => { if (e.persisted) renderCatalog(); });
  window.addEventListener("storage", e => {
    if (!e.key || Object.keys(adapters).some(id => chapterKey(id) === e.key)) renderCatalog();
  });
}

"use strict";

// The same order must survive a reload because the engine stores option indices.
function choice(q, right, wrong, joke, why) {
  const correct = [...q + right].reduce((n,c) => (31*n+c.codePointAt(0))%3,0);
  const options = q.length%2 ? [wrong,joke] : [joke,wrong];
  options.splice(correct,0,right);
  return {q,options,correct,why};
}

function vocabulary(pairs, meaningJoke, notationJoke) {
  const [a,b,c,d,e,f] = pairs;
  add(0,"quiz","С формулы на русский",choice("Что означает "+a[0]+"?",a[1],c[1],meaningJoke,a.join(" — ")));
  add(0,"quiz","Запишите символами",choice("Как записать выражение «"+d[1]+"»?",d[0],e[0],notationJoke,d.join(" — ")));
  for (const [i,order] of [[0,[2,0,1]],[1,[1,2,0]]]) {
    add(0,"pairs","Найдите пары · "+(i+1),{q:"Соедините запись и её смысл.",pairs:i?[d,e,f]:[a,b,c],order});
  }
  for (const [symbol,meaning] of pairs) {
    course.symbols[symbol.slice(1,-1)] = meaning;
    course.glossary[symbol] = meaning;
  }
}

function reading(q,...parts) {
  add(0,"fragments","Зачем этот шаг?",{q,parts:parts.map(([line,...args])=>({line,...choice(...args)}))});
}

function puzzle(title,...args) {
  add(1,"quiz",title,choice(...args));
}

// Append review tasks after the original six sections to preserve saved task IDs.
function practice(title,...args) {
  add(6,"quiz",title,choice(...args));
}

function mistake(lines,fault,reason,repair,joke) {
  add(2,"flaw","Проверка рассуждения",{
    q:"Проверьте переходы по порядку.",lines,fault,
    stages:[
      {q:"Какая строка первой нарушает логику?",options:["Первая","Вторая","Третья",joke],correct:fault,why:"Проверьте, какие условия нужны для каждого перехода."},
      choice("Что пошло не так?",...reason),
      choice("Как следует рассуждать?",...repair)
    ]
  });
}

function fill(sentence,answers,extra,why) {
  add(2,"gap","Соберите правило",{q:"Восстановите пропущенные части.",pieces:sentence.split("…"),answers,extra:[extra],order:[2,0,3,1],why});
}

function build(section,title,q,given,...steps) {
  add(section,"proof",title,{q,given,steps:steps.map(args=>choice(...args))});
}

function ladder(section,title,q,hints,rubric) {
  add(section,"long",title,{q,hints,rubric});
}

function graph(q,caption,label,min,max,initial,target,model,hint,why) {
  const {series,plot}=typeof model==="function" ? {series:model} : model;
  add(3,"geometry","Настройте модель",{q,caption,label,min,max,initial,target,series,hint,why,plot});
}

function probabilityBars(rows,peak) {
    const width=480/rows.length;
    const scale=140/peak;
    return `<svg viewBox="0 0 500 208" style="width:100%;max-width:580px;display:block;margin:auto" role="img" aria-label="${esc(rows.map(([x,y])=>x+" — "+y.toFixed(3)).join(", "))}">
      <path d="M10 170H490" stroke="currentColor"/>
      ${rows.map(([x,y,active],i)=>`<g transform="translate(${10+width*(i+.5)} 170)">
        <rect x="${-width*.36}" width="${width*.72}" y="${-scale*y}" height="${scale*y}" fill="${active?"var(--accent-violet)":"var(--line-strong)"}" rx="3"/>
        <g fill="currentColor" text-anchor="middle" font-size="15">
          <text y="${-scale*y-7}">${+y.toFixed(3)}</text><text y="23">${esc(x)}</text>
        </g></g>`).join("")}</svg>`;
}

function probabilityGraph(t) {
  // Keep one vertical scale while the slider moves.
  let peak=0;
  if(t.series) for(let i=t.min;i<=t.max;i++) peak=Math.max(peak,...t.series(i).map(row=>row[1]));
  const s=local(t);
  s.value ??= t.initial;
  $("exercise").innerHTML = `
    <p class="prompt">${rich(t.q)}</p>
    <div class="note">${rich(t.caption)}</div>
    <div class="model-stage" id="bars"></div>
    <div class="model-controls">
      <div class="slider-field">
        <label for="parameter">${rich(t.label)} <output for="parameter" id="setting"></output></label>
        <input type="range" id="parameter" min="${t.min}" max="${t.max}" value="${s.value}">
      </div>
    </div>`;
  function draw() {
    $("setting").textContent=s.value;
    $("bars").innerHTML=t.plot ? t.plot(s.value) : probabilityBars(t.series(s.value),peak);
    footer("Передвиньте ползунок и проверьте результат.","Проверить",true);
    checkAction=()=>{
      const ok=s.value===t.target;
      record(t,t.q,t.label+" "+s.value,ok,t.caption);
      if(ok)complete(t);
      feedback(ok,ok?t.why:t.hint);
    };
  }
  $("parameter").oninput=e=>{s.value=+e.target.value;save();draw()};
  draw();
}

const course = {
  sections:["Разминка","Идеи","Ошибки и пропуски","Модель","Доказательство","Задача","К контрольной"],
  renderers:{geometry:probabilityGraph},
  reviewPrompt:"Проверь решения по теории вероятностей. Учитывай допущения о независимости, границы событий и точность приближений. Для открытых задач оцени и вычисления, и обоснование.",
  symbols:{
    "\\cap":"пересечение событий", "\\cup":"объединение событий",
    "\\mid":"справа от черты указано условие", "\\setminus":"разность множеств",
    "\\subseteq":"включение множеств", "\\binom":"число сочетаний без учёта порядка",
    "\\sum":"сумма по указанным индексам", "\\int":"интеграл по указанной переменной",
    "\\ln":"натуральный логарифм", "\\to":"стремится к", "\\infty":"бесконечность",
    "P(":"вероятность указанного события", "E(":"математическое ожидание выражения",
    "D ":"дисперсия следующей величины", "F_X":"функция распределения X",
    "F_Y":"функция распределения Y", "\\sigma":"стандартное отклонение",
    "\\varphi":"плотность стандартного нормального распределения"
  },
  mathTip(tex) {
    if(course.symbols[tex])return course.symbols[tex];
    return Object.entries(course.symbols)
      .filter(([k])=>k.length>1 && tex.includes(k))
      .sort(([a],[b])=>b.length-a.length)
      .map(([,meaning])=>meaning).slice(0,2).join(". ");
  },
  aliases:[],
  glossary:{}
};

function terms(entries) {
  for(const [pattern,name,meaning] of entries) {
    course.glossary[name]=meaning;
    course.aliases.push([pattern,name]);
  }
}

terms([
  ["несовмест[а-я]*","Несовместность","У двух событий нет общих исходов."],
  ["стандартн[а-я]* отклонени[а-я]*","Стандартное отклонение","Квадратный корень из дисперсии."],
  ["нормальн[а-я]* крив[а-я]*","Нормальная кривая","График плотности нормального распределения."],
  ["случайн[а-я]* величин[а-я]*","Случайная величина","Числовая функция исхода, для которой можно определить вероятность не превысить любой заданный порог."],
  ["прообраз[а-я]*","Прообраз","Все значения аргумента, переходящие в заданное множество."],
  ["сигма-алгебр[а-я]*","Сигма-алгебра","Семейство событий, содержащее всё пространство и замкнутое относительно дополнения и счётного объединения."],
  ["равновозможн[а-я]*","Равновозможность","У каждого из рассматриваемых исходов одна и та же вероятность."],
  ["независим[а-я]*","Независимость","Для двух событий вероятность пересечения равна произведению вероятностей. Для величин это требуется для всех пар событий об их значениях."],
  ["условн[а-я]* вероятност[а-я]*","Условная вероятность","Доля события A среди исходов условия B с положительной вероятностью."],
  ["схем[а-я]* Бернулли","Схема Бернулли","Независимые испытания с двумя исходами и неизменной вероятностью успеха."],
  ["биномиальн[а-я]*","Биномиальное распределение","Закон числа успехов в фиксированном числе испытаний по схеме Бернулли."],
  ["пуассон[а-я]*","Распределение Пуассона","Вероятность целого k ≥ 0 равна exp(−λ)λᵏ/k!, где λ — среднее число событий."],
  ["нормальн[а-я]* распределени[а-я]*","Нормальное распределение","Колоколообразная плотность с центром в среднем. Стандартный случай имеет среднее 0 и дисперсию 1."],
  ["функци[а-я]* распределения","Функция распределения","Вероятность того, что величина не превышает выбранный порог."],
  ["плотност[а-я]*","Плотность","Неотрицательная функция, интеграл которой по интервалу даёт вероятность попадания в него."],
  ["дисперси[а-я]*","Дисперсия","Средний квадрат отклонения от математического ожидания."],
  ["ожидани[а-я]*","Математическое ожидание","Среднее значение с учётом вероятностей исходов, если оно существует."],
  ["ковариаци[а-я]*","Ковариация","Среднее произведение отклонений двух величин от их средних."],
  ["квантил[а-я]*","Квантиль","Для уровня u между нулём и единицей это наименьший порог, где функция распределения достигает или превышает u."],
  ["медиан[а-я]*","Медиана","Значение, по каждую сторону от которого с учётом равенства лежит хотя бы половина вероятности."]
]);

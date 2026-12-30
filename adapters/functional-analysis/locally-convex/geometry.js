"use strict";

function renderPolar(t) {
  const s = local(t);
  // Store tenths so that boundary comparisons are exact.
  s.a ??= 4;
  s.b ??= 5;
  const axes = (x,y) => `
    <path d="M8 120H272 M140 8V232" stroke="var(--ink-faint)"/>
    <text x="264" y="112">${x}</text><text x="148" y="16">${y}</text>`;
  $("exercise").innerHTML = `
    <p class="prompt">${rich(t.q)}</p>
    <div class="polar-board">
      <figure>
        <figcaption>Точки (x, y)</figcaption>
        <svg viewBox="0 0 280 240" role="img" aria-label="Прямоугольник и допустимая полоса">
          <g id="polarStrip"></g>
          ${axes("x","y")}
          <rect x="60" y="80" width="160" height="80" fill="var(--plot-blue-wash)" stroke="var(--accent-blue)" stroke-width="2"/>
          <circle cx="220" cy="80" r="4" fill="var(--accent-blue)"/>
          <text x="206" y="69">(2, 1)</text>
        </svg>
        <p>Синий прямоугольник A должен целиком попасть в зелёную полосу |ax + by| ≤ 1.</p>
      </figure>
      <figure>
        <figcaption>Коэффициенты (a, b)</figcaption>
        <svg viewBox="0 0 280 240" role="img" aria-label="Ромб допустимых коэффициентов и выбранная пара">
          ${axes("a","b")}
          <path d="M95 120L140 30L185 120L140 210Z" fill="var(--plot-green-wash)" stroke="var(--state-correct)" stroke-width="2"/>
          <text x="191" y="137">0,5</text><text x="126" y="29">1</text>
          <path id="polarGuide" stroke="var(--ink-secondary)" stroke-dasharray="4 3" fill="none"/>
          <circle id="polarPoint" r="6" stroke="white" stroke-width="2"/>
        </svg>
        <p>${rich("Зелёный ромб — поляра A. Точка показывает ваш выбор. За пределами ромба она красная.")}</p>
      </figure>
    </div>
    <div class="polar-controls">
      <label>a · вес x <input type="range" min="-1" max="1" step="0.1" id="weightA"><output for="weightA"></output></label>
      <label>b · вес y <input type="range" min="-1" max="1" step="0.1" id="weightB"><output for="weightB"></output></label>
    </div>
    <p class="note" id="polarReadout" aria-live="polite"></p>`;

  for (const key of ["a","b"]) {
    const input = $("weight"+key.toUpperCase());
    input.value = s[key]/10;
    input.oninput = () => {
      s[key] = Math.round(input.valueAsNumber*10);
      save();
      paint();
    };
  }
  function paint() {
    const {a,b} = s;
    const fmt = n => (n/10).toLocaleString("ru-RU");
    const max = 2*Math.abs(a)+Math.abs(b);
    const corner = 2*a+b;
    const width = Math.min(400,400/Math.hypot(a,b));
    const angle = -Math.atan2(b,a)*180/Math.PI;
    $("polarStrip").setAttribute("transform",`translate(140 120) rotate(${angle})`);
    $("polarStrip").innerHTML = `<rect x="${-width}" y="-300" width="${2*width}" height="600"
      fill="var(--plot-green-wash)" stroke="var(--state-correct)" stroke-width="2" stroke-dasharray="5 3"/>`;
    const x = 140+9*a, y = 120-9*b;
    $("polarGuide").setAttribute("d",`M140 ${y}H${x}V120`);
    $("polarPoint").setAttribute("cx",x);
    $("polarPoint").setAttribute("cy",y);
    $("polarPoint").setAttribute("fill",max>10?"var(--state-error)":"var(--state-correct)");
    $("weightA").nextElementSibling.value = fmt(a);
    $("weightB").nextElementSibling.value = fmt(b);
    const position = max>10?"вне ромба":max===10?"на границе":"внутри ромба";
    $("polarReadout").textContent = `Точка ${position}. Максимум |ax + by| на A равен ${fmt(max)}. В вершине (2, 1) значение ax + by равно ${fmt(corner)}.`;
    footer("Проверьте касание и порядок весов.","Проверить",true);
    checkAction = () => {
      const ok = a>0 && a<b && corner===10;
      record(t,t.q,`a = ${fmt(a)}, b = ${fmt(b)}`,ok);
      if (ok) {
        complete(t);
        feedback(true,S`На прямоугольнике максимум равен $2|a|+|b|$. При положительных весах он достигается в правой верхней вершине. Равенство $2a+b=1$ даёт сторону ромба в первой четверти.`);
      } else {
        feedback(false,a<=0 || a>=b ? "Оба веса должны быть положительными. Дайте y больший вес, чем x." :
          max>10 ? "Вершина вышла за полосу. Уменьшите один вес и проследите за точкой." :
          "Вершина ещё внутри полосы. Увеличьте вес до касания.",paint);
      }
    };
  }
  paint();
}

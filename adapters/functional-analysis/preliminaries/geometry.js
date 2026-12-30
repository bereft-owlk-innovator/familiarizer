"use strict";

function enableGraph(){
  footer("Найдите наименьший номер.", "Проверить", true);
  checkAction=checkGraph;
}
function renderGraph(t){
  state.graphN ??= 1;
  $("exercise").innerHTML=rich(t.q)+graphHTML();
  drawGraph();
  enableGraph();
}

function graphHTML() {
  return `
    <div class="graph">
      <svg id="plot" viewBox="0 0 640 286" role="img"
        aria-label="График треугольного пика на отрезке от нуля до единицы"></svg>
      <div class="legend">
        <span><i style="background:var(--accent-blue)"></i>График функции</span>
        <span><i style="background:var(--plot-violet-wash)"></i>Площадь под пиком</span>
        <span><i style="background:var(--plot-amber)"></i>Высота</span>
      </div>
    </div>
    <div class="metrics">
      <div class="metric">
        <small>Высота · $\\|g_n\\|_\\infty$</small>
        <strong id="heightValue">1</strong>
        <small>Максимальная ошибка</small>
      </div>
      <div class="metric area">
        <small>Площадь · $\\|g_n\\|_1$</small>
        <strong id="areaValue"></strong>
        <small id="areaExact"></small>
      </div>
    </div>
    <div class="controls">
      <label for="nRange"><b>Номер пика</b></label>
      <div class="range-row">
        <button onclick="setN(state.graphN-1)" aria-label="Уменьшить номер">−</button>
        <input type="range" min="1" max="30" step="1" id="nRange"
          value="${state.graphN}" oninput="setN(+this.value)">
        <button onclick="setN(state.graphN+1)" aria-label="Увеличить номер">+</button>
        <output id="nOut">${state.graphN}</output>
      </div>
      <div class="switch">
        <button id="whole" onclick="zoomGraph(false)">Весь отрезок</button>
        <button id="zoom" onclick="zoomGraph(true)">Увеличить пик</button>
      </div>
      <small>При увеличении меняется только масштаб горизонтальной оси. Площадь и высота остаются прежними.</small>
    </div>
    <div class="goal" id="goal"></div>
    <details class="help">
      <summary>Как устроен этот график?</summary>
      <p>Основание пика начинается в $a_n=1/(2n+1)$ и заканчивается в $b_n=1/(2n-1)$.
      Вершина находится при $x=1/(2n)$ и имеет высоту $1$. Вне основания функция равна нулю.</p>
      <p>По горизонтали отложен аргумент $x$, по вертикали значение $g_n(x)$.
      При увеличении номера пик сужается и приближается к нулю.</p>
      <p>Площадь треугольника равна половине произведения основания на высоту.
      Попробуйте сначала сравнить соседние номера без вычислений.</p>
    </details>`;
}
function setN(n) {
  state.graphN=Math.max(1,Math.min(30,n));
  $("nRange").value=state.graphN;
  $("nOut").textContent=state.graphN;
  drawGraph();save();enableGraph();
}
function zoomGraph(z) {
  state.zoom=z;drawGraph();save();
}
function fmt(x,d=5) {
  return x.toLocaleString("ru-RU",{maximumFractionDigits:d});
}
function drawGraph() {
  const n=state.graphN;
  const a=1/(2*n+1),b=1/(2*n-1),c=1/(2*n);
  const area=(b-a)/2;
  const left=state.zoom?Math.max(0,a-.28*(b-a)):0;
  const right=state.zoom?Math.min(1,b+.28*(b-a)):1;
  const X=x=>59+546*(x-left)/(right-left);
  const Y=y=>237-178*y;
  const A=X(a),B=X(b),C=X(c);
  let s="";
  for(let j=0;j<=4;j++) {
    let y=j/4;
    s+=`<line x1="59" y1="${Y(y)}" x2="605" y2="${Y(y)}"
      stroke="var(--line-tab)" stroke-dasharray="5 5"/>
      <text x="48" y="${Y(y)+5}" text-anchor="end" font-size="14" fill="var(--ink-secondary)">${fmt(y,2)}</text>`;
  }
  for(let j=0;j<=4;j++) {
    const x=left+(right-left)*j/4;
    s+=`<line x1="${X(x)}" y1="237" x2="${X(x)}" y2="243" stroke="var(--ink-secondary)"/>
      <text x="${X(x)}" y="264" text-anchor="middle" font-size="13" fill="var(--ink-secondary)">${fmt(x,5)}</text>`;
  }
  s+=`
    <path d="M59 27V237H620" fill="none" stroke="var(--ink-secondary)" stroke-width="1.8"/>
    <text x="22" y="22" font-size="17" fill="var(--ink-primary)">gₙ(x)</text>
    <text x="623" y="231" font-size="18" fill="var(--ink-primary)">x</text>
    <path d="M${A} 237 L${C} 59 L${B} 237 Z" fill="var(--plot-violet-wash)" fill-opacity=".75"/>
    <path d="M59 237 H${A} L${C} 59 L${B} 237 H605"
      stroke="var(--accent-blue)" stroke-width="3.4" fill="none" stroke-linejoin="round"/>
    <path d="M${C} 237 V59" stroke="var(--plot-amber)" stroke-width="2" stroke-dasharray="6 5"/>
    <circle cx="${C}" cy="59" r="5.5" fill="var(--accent-blue)" stroke="white" stroke-width="2"/>
    <text x="${Math.min(553,Math.max(109,C))}" y="42" font-size="16" text-anchor="middle" font-weight="700" fill="var(--plot-amber)">Высота 1</text>`;
  if(B-A>90) {
    s+=`<path d="M${A} 217 V227 H${B} V217" fill="none" stroke="var(--accent-violet)" stroke-width="1.7"/>
      <text x="${(A+B)/2}" y="205" text-anchor="middle" fill="var(--accent-violet)" font-size="14">Основание</text>`;
  }
  $("plot").innerHTML=s;
  $("plot").setAttribute("aria-label",`Номер ${n}. Высота 1. Площадь ${fmt(area,7)}.`);
  $("areaValue").textContent=fmt(area,7);
  $("areaExact").textContent="Точно: 1 / "+(4*n*n-1);
  $("whole").classList.toggle("selected",!state.zoom);
  $("zoom").classList.toggle("selected",state.zoom);
  $("goal").className="goal"+(area<.01?" reached":"");
  $("goal").textContent=area<.01
    ?"✓ Площадь меньше 0,01. А выбранный номер точно наименьший?"
    :"Площадь пока не меньше 0,01. Попробуйте изменить номер.";
}
function checkGraph() {
  const n=state.graphN;
  record(current(),current().q,`n = ${n}; площадь = 1/${4*n*n-1}`,n===6);
  if(n===6){complete(current());feedback(true,S`При $n=5$ площадь равна $1/99>0{,}01$, а при $n=6$ уже $1/143<0{,}01$. Высота в обоих случаях равна единице.`);}
  else feedback(false,n<6?"Площадь пока велика. Посмотрите, что происходит при увеличении номера.":"Площадь подходит, но существует меньший номер. Сравните соседние значения.");
}

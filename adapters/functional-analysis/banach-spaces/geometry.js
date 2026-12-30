"use strict";

function renderNorm(t){
  state.geometry ??= {t:1,norm:"inf",tried:{}};
  $("exercise").innerHTML=renderGeometry(t);
  drawGeometry();
  footer("Выберите положение точки.", "Проверить", true);
  checkAction=()=>checkGeometry(t);
}
const math = tex => rich("$"+tex+"$");
const normLabels={
  one:"Сумма модулей",
  two:"Евклидова",
  inf:"Максимум"
};
const normTex={
  one:"\\|(u,v)\\|_1=|u|+|v|",
  two:"\\|(u,v)\\|_2=\\sqrt{u^2+v^2}",
  inf:"\\|(u,v)\\|_\\infty=\\max(|u|,|v|)"
};

const formatNumber=n=>Number(n.toFixed(2)).toLocaleString("ru-RU",{maximumFractionDigits:2});

function currentNorm(){
  return current().type==="geometry"?"inf":state.geometry.norm;
}

function vectorLength(t,norm){
  const a=Math.abs(t),b=Math.abs(t+4);
  return norm==="one"?a+b:norm==="two"?Math.hypot(a,b):Math.max(a,b);
}

function renderGeometry(t){
  const g=state.geometry,norm=currentNorm();
  const advanced=t.type==="normlab";
  return `<p>${rich(t.q)}</p>
    ${advanced?`<div class="switches">${["one","two","inf"].map(n=>
      `<button class="switch ${norm===n?"active":""}" onclick="setNorm('${n}')">
       ${g.tried[n]?"✓ ":""}${normLabels[n]}</button>`).join("")}</div>
      <div class="formula" style="font-size:18px">${math(normTex[norm])}</div>`:""}
    <div class="graph-box">
      <svg id="graph" viewBox="0 0 460 425" role="img"
           aria-label="Координатная плоскость с прямой подпространства, параллельной прямой класса и шаром выбранной нормы"></svg>
      <div class="legend">
        <span><i class="swatch" style="background:var(--ink-faint)"></i>Подпространство M</span>
        <span><i class="swatch" style="background:var(--accent-violet)"></i>Все представители класса</span>
        <span><i class="swatch" style="background:var(--accent-blue)"></i>Выбранный вектор</span>
        <span><i class="swatch" style="background:var(--state-correct)"></i>Шар текущего радиуса</span>
      </div>
    </div>
    <div class="controls">
      <div class="control-row">
        <label for="tSlider">Положение на прямой класса: ${math("t")}</label>
        <output class="number-badge" id="tValue"></output>
      </div>
      <input type="range" id="tSlider" min="-5" max="1" step="0.1"
          value="${g.t}" oninput="movePoint(this.value)" >
      <div class="row-between">
        <button class="small-btn" onclick="movePoint(state.geometry.t-.1)">− 0,1</button>
        <button class="small-btn" onclick="movePoint(0)">К точке (0; 4)</button>
        <button class="small-btn" onclick="movePoint(state.geometry.t+.1)">+ 0,1</button>
      </div>
    </div>
    <div class="metrics">
      <div class="metric">Представитель класса<b id="pointValue"></b></div>
      <div class="metric green">Его норма<b id="lengthValue"></b></div>
    </div>
    <details>
      <summary>Как читать рисунок?</summary>
      <p>Серая прямая проходит через начало координат. Фиолетовая получена из неё сдвигом на вектор ${math("(0,4)")}.</p>
      <p>Двигая ползунок, ты меняешь представителя класса. Сам класс остаётся прежним.</p>
      <p>Зелёная фигура состоит из всех векторов, норма которых не больше текущей длины синего вектора. При уменьшении длины фигура сжимается.</p>
      <p>Ищи наименьший шар с центром в начале координат, который всё ещё касается фиолетовой прямой.</p>
    </details>
    ${advanced?`<div class="statement" style="font-size:15px">
      ${Object.keys(g.tried).length?Object.keys(g.tried).map(n=>
        `<div>✓ ${normLabels[n]}: ${formatNumber(g.tried[n].value)} при t = ${formatNumber(g.tried[n].t)}</div>`).join(""):
      "Найди минимум для каждой нормы и нажми «Зафиксировать»."}
    </div>`:""}`;
}

function setNorm(n){
  if(mode==="feedback")return;
  state.geometry.norm=n;
  save();render();
}

function movePoint(value){
  if(mode==="feedback")return;
  const t=Math.max(-5,Math.min(1,Math.round(Number(value)*10)/10));
  state.geometry.t=t;
  $("tSlider").value=t;
  save();drawGeometry();
}

function drawGeometry(){
  const svg=$("graph");
  if(!svg)return;
  const t=state.geometry.t,norm=currentNorm();
  const v=t+4;
  const r=vectorLength(t,norm);
  const cx=230,cy=211,scale=32;
  const X=x=>cx+x*scale;
  const Y=y=>cy-y*scale;
  const p=(x,y)=>X(x)+","+Y(y);
  let s=`<defs>
    <clipPath id="plotClip"><rect x="23" y="5" width="414" height="410" rx="10"/></clipPath>
    <marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
      <path d="M0 0L6 3L0 6Z" fill="var(--accent-blue)"/>
    </marker>
  </defs><g clip-path="url(#plotClip)">`;
  for(let i=-6;i<=6;i++){
    s+=`<line x1="${X(i)}" y1="5" x2="${X(i)}" y2="415"
      stroke="var(--line-tab)" stroke-width="1"/>
      <line x1="23" y1="${Y(i)}" x2="437" y2="${Y(i)}"
      stroke="var(--line-tab)" stroke-width="1"/>`;
  }
  const shapeStyle=`fill="var(--plot-green-wash)" stroke="var(--state-correct)" stroke-width="2.8"`;
  if(norm==="inf"){
    s+=`<rect x="${X(-r)}" y="${Y(r)}" width="${2*r*scale}" height="${2*r*scale}" ${shapeStyle}/>`;
  }else if(norm==="one"){
    s+=`<polygon points="${p(r,0)} ${p(0,r)} ${p(-r,0)} ${p(0,-r)}" ${shapeStyle}/>`;
  }else{
    s+=`<circle cx="${cx}" cy="${cy}" r="${r*scale}" ${shapeStyle}/>`;
  }
  s+=`<line x1="23" y1="${cy}" x2="437" y2="${cy}" stroke="var(--line-strong)" stroke-width="1.6"/>
      <line x1="${cx}" y1="5" x2="${cx}" y2="415" stroke="var(--line-strong)" stroke-width="1.6"/>`;
  for(let i=-6;i<=6;i++){
    if(i===0||i%2!==0)continue;
    s+=`<text x="${X(i)}" y="${cy+17}" text-anchor="middle" font-size="12" fill="var(--ink-secondary)">${i}</text>
      <text x="${cx-9}" y="${Y(i)+4}" text-anchor="end" font-size="12" fill="var(--ink-secondary)">${i}</text>`;
  }
  s+=`<line x1="${X(-7)}" y1="${Y(-7)}" x2="${X(7)}" y2="${Y(7)}"
      stroke="var(--ink-faint)" stroke-width="2.5" stroke-dasharray="7 5"/>
      <line x1="${X(-8)}" y1="${Y(-4)}" x2="${X(4)}" y2="${Y(8)}"
      stroke="var(--accent-violet)" stroke-width="3.5"/>
      <line x1="${cx}" y1="${cy}" x2="${X(t)}" y2="${Y(v)}"
      stroke="var(--accent-blue)" stroke-width="4" marker-end="url(#arrow)"/>
      <circle cx="${cx}" cy="${cy}" r="4.5" fill="var(--ink-primary)"/>
      <circle cx="${X(t)}" cy="${Y(v)}" r="7" fill="var(--accent-blue)" stroke="white" stroke-width="2.5"/>
      <circle cx="${X(0)}" cy="${Y(4)}" r="4.5" fill="var(--accent-violet)" stroke="white" stroke-width="1.5"/>
    </g>`;
  s+=`<g font-weight="700">
    <text x="438" y="${cy-8}" fill="var(--ink-secondary)" font-size="16">u</text>
    <text x="${cx+10}" y="17" fill="var(--ink-secondary)" font-size="16">v</text>
    <text x="${X(4.3)}" y="${Y(4.3)-9}" fill="var(--ink-secondary)" font-size="16">M</text>
    <text x="${X(-5.8)}" y="${Y(-1.8)-11}" fill="var(--accent-violet)" font-size="14">v = u + 4</text>
    <text x="${cx+7}" y="${cy+17}" fill="var(--ink-secondary)" font-size="13">0</text>
    <text x="${Math.max(15,Math.min(350,X(t)+12))}" y="${Math.max(29,Y(v)-14)}"
      fill="var(--accent-blue)" font-size="15" stroke="white" stroke-width="4" paint-order="stroke">
      (${formatNumber(t)}; ${formatNumber(v)})
    </text></g>`;
  svg.innerHTML=s;
  $("tValue").textContent=formatNumber(t);
  $("pointValue").textContent="("+formatNumber(t)+"; "+formatNumber(v)+")";
  $("lengthValue").textContent=formatNumber(r);
}

function checkGeometry(t){
  const g=state.geometry,norm=currentNorm(),a=g.t;
  const value=vectorLength(a,norm);
  const good=norm==="one"?a>=-4&&a<=0:Math.abs(a+2)<.001;
  if(t.type==="normlab"&&Object.keys(g.tried).length===3){
    complete(t,20);go(t.id+1);return;
  }
  const answer="Норма: "+normLabels[norm]+", t = "+a+", длина = "+value;
  record(t,t.q,answer,good);
  if(!good){
    let hint;
    if(norm==="inf")
      hint="Сравни модули двух координат. Сейчас длину определяет большая из них. Попробуй уменьшить её, не увеличив вторую слишком сильно.";
    else if(norm==="one")
      hint="Проверь, что происходит с суммой модулей, когда координаты имеют разные знаки.";
    else
      hint="Для окружности кратчайший радиус к прямой перпендикулярен этой прямой.";
    feedback(false,hint);
    return;
  }
  if(t.type==="geometry"){
    complete(t,20);
    feedback(true,t.why,null,"Минимум найден!");
    return;
  }
  g.tried[norm]={t:a,value};
  save();
  if(Object.keys(g.tried).length===3){
    complete(t,20);
    feedback(true,t.why,null,"Все три минимума найдены!");
  }else{
    const remaining=["one","two","inf"].find(n=>!g.tried[n]);
    const message=norm==="one"
      ?"На целом отрезке фиолетовой прямой сумма модулей остаётся равной четырём."
      :"При этом положении шар касается прямой класса и уже не может стать меньше.";
    feedback(true,message,()=>{
      state.geometry.norm=remaining;
      state.geometry.t=1;
      save();render();
    });
  }
}

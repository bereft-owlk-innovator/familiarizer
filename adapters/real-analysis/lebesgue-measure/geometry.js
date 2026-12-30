"use strict";

let visualLocked=false;
function visualPrompt(text){
  if(!visualLocked)footer(text,"Проверить",true);
}
function cantorSegments(n){
  let list=[[0,1]];
  for(let i=0;i<n;i++){
    list=list.flatMap(([a,b])=>{
      const d=(b-a)/3;
      return [[a,a+d],[b-d,b]];
    });
  }
  return list;
}
function fmt(x,d=4){
  return Number(x.toFixed(d)).toLocaleString("ru-RU",{maximumFractionDigits:d});
}
function svgText(x,y,text,color="var(--ink-secondary)",size=13,anchor="middle"){
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}">${esc(text)}</text>`;
}
function line(x1,y1,x2,y2,color,width=2,dash=""){
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:""} stroke-linecap="round"/>`;
}
function circle(x,y,r,color){
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
}
function stat(label,value){
  return `<div class="stat"><b>${value}</b><small>${label}</small></div>`;
}
function slider(id,label,min,max,value,step=1){
  return `<label for="${id}"><b>${label}</b> <span id="${id}Val"></span></label>
    <div class="sliderline">
      <button class="roundbutton" data-adjust="${id}" data-dir="-1" aria-label="Уменьшить">−</button>
      <input id="${id}" type="range" min="${min}" max="${max}" value="${value}" step="${step}">
      <button class="roundbutton" data-adjust="${id}" data-dir="1" aria-label="Увеличить">+</button>
    </div>`;
}
function visualBase(t,controls,legend){
  $("exercise").innerHTML=rich(t.q)+
    `<div class="plotbox">
      <div id="plot"></div>
      <div class="legend">${legend.map(([c,n])=>`<span><i class="dot" style="background:${c}"></i>${esc(n)}</span>`).join("")}</div>
    </div>
    <div id="visualControls">${controls}</div>
    <div class="stats" id="visualStats" aria-live="polite"></div>
    <div id="visualExtra"></div>`;
  $("visualControls").onclick=e=>{
    const b=e.target.closest("[data-adjust]");
    if(!b||visualLocked)return;
    const input=$(b.dataset.adjust);
    input.value=Number(input.value)+Number(b.dataset.dir)*Number(input.step);
    input.dispatchEvent(new Event("input"));
  };
}
function visualSuccess(t,answer){
  record(t,t.q,answer,true);
  visualLocked=true;
  $("visualControls").querySelectorAll("input,button").forEach(x=>x.disabled=true);
  complete(t,15);feedback(true,t.why);
}
function visualFail(t,answer,hint){
  record(t,t.q,answer,false);
  feedback(false,hint);
}
function renderVisual(t){
  visualLocked=false;
  if(t.type==="cantor"){
    visualBase(t,slider("depth","Шаг построения",0,8,1),[
      ["var(--state-correct)","Оставшиеся отрезки"],
      ["var(--line-tab)","Удалённые части"]
    ]);
    function draw(){
      const n=Number($("depth").value);
      $("depthVal").textContent=n;
      let html=svgText(45,22,"0")+svgText(485,22,"1");
      for(let i=0;i<=n;i++){
        const y=43+i*29;
        html+=svgText(20,y+5,String(i),"var(--ink-secondary)",14);
        html+=`<rect x="45" y="${y-7}" width="440" height="14" rx="3" fill="var(--line-tab)"/>`;
        for(const [a,b] of cantorSegments(i)){
          html+=`<rect x="${45+a*440}" y="${y-7}" width="${440*(b-a)}" height="14" rx="${i<4?2:0}" fill="var(--state-correct)" opacity="${i===n?1:0.55}"/>`;
        }
      }
      $("plot").innerHTML=`<svg role="img" aria-label="Первые ${n} шагов построения канторова множества" viewBox="0 0 510 ${70+n*29}">${html}</svg>`;
      $("visualStats").innerHTML=stat("Число отрезков",2**n)+
        stat("Длина одного",fmt(3**(-n),6))+
        stat("Общая длина",fmt((2/3)**n,6));
      $("visualExtra").innerHTML=`
        <div class="callout">На каждом шаге остаётся две трети предыдущей длины. Проверяйте именно первый подходящий шаг.</div>
        <p class="small">При больших номерах отдельные отрезки становятся тоньше пикселя. Числа в таблице рассчитаны по формуле.</p>`;
      visualPrompt("Установите нужный шаг.");
    }
    $("depth").oninput=draw;
    draw();
    checkAction=()=>{
      const n=Number($("depth").value);
      const answer=`Шаг ${n}, общая длина ${fmt((2/3)**n,6)}`;
      if(n===5)visualSuccess(t,answer);
      else visualFail(t,answer,n<5?
        "Общая длина всё ещё не меньше 0,15. Удалите ещё одну среднюю треть.":
        "Длина уже достаточно мала. Проверьте, не выполнялось ли условие на предыдущем шаге.");
    };
  }
  if(t.type==="stair"){
    visualBase(t,
      slider("depth","Шаг приближения",0,7,2)+
      slider("probe","Положение точки x",0,100,20,1)+
      `<div class="tools">
        <button class="secondary" id="probe25">x = 0,25</button>
        <button class="secondary" id="probe50">x = 0,5</button>
        <button class="secondary" id="probe75">x = 0,75</button>
      </div>`,[
      ["var(--accent-blue)","Участки роста"],
      ["var(--plot-amber)","Постоянное значение"],
      ["var(--state-correct)","Оставшиеся отрезки"]
    ]);
    function segments(n){
      let list=[[0,1,0,1]];
      for(let k=0;k<n;k++){
        list=list.flatMap(([a,b,u,v])=>{
          if(u===v)return [[a,b,u,v]];
          const d=(b-a)/3;
          const mid=(u+v)/2;
          return [[a,a+d,u,mid],[a+d,b-d,mid,mid],[b-d,b,mid,v]];
        });
      }
      return list;
    }
    function draw(){
      const n=Number($("depth").value);
      const x=Number($("probe").value)/100;
      $("depthVal").textContent=n;
      $("probeVal").textContent="= "+fmt(x);
      const data=segments(n);
      const X=x=>48+420*x,Y=y=>294-250*y;
      let html="";
      for(let j=0;j<=4;j++){
        const u=j/4;
        html+=line(X(0),Y(u),X(1),Y(u),"var(--line-tab)",1);
        html+=line(X(u),Y(0),X(u),Y(1),"var(--line-tab)",1);
        html+=svgText(36,Y(u)+4,fmt(u),"var(--ink-secondary)",12,"end");
        html+=svgText(X(u),316,fmt(u),"var(--ink-secondary)",12);
      }
      html+=line(X(0),Y(0),X(1)+13,Y(0),"var(--ink-faint)",1.5);
      html+=line(X(0),Y(0),X(0),Y(1)-13,"var(--ink-faint)",1.5);
      html+=svgText(26,20,"φₙ(x)","var(--ink-primary)",14);
      html+=svgText(490,298,"x","var(--ink-primary)",14);
      let y=0;
      for(const [a,b,u,v] of data){
        html+=line(X(a),Y(u),X(b),Y(v),u===v?"var(--plot-amber)":"var(--accent-blue)",u===v?3:2.6);
        if(x>=a-1e-10&&x<=b+1e-10)y=u+(v-u)*(x-a)/(b-a);
      }
      for(const [a,b] of cantorSegments(n)){
        html+=`<rect x="${X(a)}" y="328" width="${420*(b-a)}" height="7" fill="var(--state-correct)"/>`;
      }
      html+=line(X(x),Y(0),X(x),Y(y),"var(--accent-violet)",1.5,"5 4");
      html+=line(X(0),Y(y),X(x),Y(y),"var(--accent-violet)",1.5,"5 4");
      html+=circle(X(x),Y(y),5.5,"var(--accent-violet)");
      $("plot").innerHTML=`<svg id="stairSVG" viewBox="0 0 510 353" role="img" aria-label="Приближение функции Кантора. Точка x равна ${fmt(x)}, высота ${fmt(y)}">${html}</svg>`;
      $("stairSVG").style.cursor="crosshair";
      $("stairSVG").onclick=e=>{
        if(visualLocked)return;
        const svg=$("stairSVG");
        const pt=svg.createSVGPoint();
        pt.x=e.clientX;
        pt.y=e.clientY;
        const xy=pt.matrixTransform(svg.getScreenCTM().inverse());
        $("probe").value=Math.round((xy.x-48)/420*100);
        draw();
      };
      $("visualStats").innerHTML=stat("Аргумент x",fmt(x))+
        stat("Высота",fmt(y))+
        stat("Длина участков роста",fmt((2/3)**n));
      if($("options")){
        if(mode==="feedback")return;
        visualPrompt(n<3?"Увеличьте номер шага до трёх или больше.":
          x!==.5?"Установите x = 0,5.":"Выберите значение высоты.");
        if(mode==="feedback")return;
        $("check").disabled=selected===null||n<3||x!==.5;
      }
    }
    $("visualExtra").innerHTML=`<p class="small">При конечном числе шагов показана ломаная, приближающая предельную функцию. Точку можно выбрать на графике или ползунком.</p>${optionsHTML(t.options)}`;
    const allowed=()=>Number($("depth").value)>=3&&Number($("probe").value)===50;
    bindOptions(t,t,()=>visualSuccess(t,"x=0,5; "+t.options[selected]));
    const check = checkAction;
    checkAction = () => { if(allowed()) check(); };
    $("options").addEventListener("click",()=>{ $("check").disabled=!allowed(); });
    $("depth").oninput=draw;
    $("probe").oninput=draw;
    [25,50,75].forEach(v=>$("probe"+v).onclick=()=>{
      $("probe").value=v;draw();
    });
    draw();
  }
  if(t.type==="projection"){
    visualBase(t,slider("angle","Угол с горизонталью",0,90,30),[
      ["var(--accent-blue)","Исходный отрезок"],
      ["var(--state-correct)","Проекция"]
    ]);
    function draw(){
      const a=Number($("angle").value);
      const theta=Math.PI*a/180;
      const x=58+230*Math.cos(theta);
      const y=270-230*Math.sin(theta);
      $("angleVal").textContent=a+"°";
      let html=line(32,270,340,270,"var(--ink-faint)",1.5);
      html+=line(58,286,58,20,"var(--ink-faint)",1.5);
      for(let i=0;i<=6;i++){
        const u=58+230*i/6;
        html+=line(u,267,u,273,"var(--ink-faint)",1);
        html+=svgText(u,292,i,"var(--ink-secondary)",12);
      }
      html+=line(x,y,x,270,"var(--ink-faint)",1.8,"5 5");
      html+=line(58,270,x,270,"var(--state-correct)",7);
      html+=line(58,270,x,y,"var(--accent-blue)",5);
      html+=circle(x,y,6,"var(--accent-blue)");
      html+=circle(58,270,5,"var(--ink-primary)");
      html+=svgText(330,259,"x");
      html+=svgText(42,18,"y");
      html+=svgText((58+x)/2-14,(270+y)/2-10,"6","var(--accent-blue)",16);
      html+=`<path d="M100 270 A42 42 0 0 0 ${58+42*Math.cos(theta)} ${270-42*Math.sin(theta)}" fill="none" stroke="var(--accent-violet)" stroke-width="2"/>`;
      html+=svgText(125,242,a+"°","var(--accent-violet)",14);
      $("plot").innerHTML=`<svg viewBox="0 0 360 310" role="img" aria-label="Угол ${a} градусов, длина проекции ${fmt(6*Math.cos(theta))}">${html}</svg>`;
      $("visualStats").innerHTML=stat("Длина",6)+stat("Угол",a+"°")+stat("Проекция",fmt(6*Math.cos(theta)));
      visualPrompt("Поверните отрезок.");
    }
    $("angle").oninput=draw;
    draw();
    checkAction=()=>{
      const a=Number($("angle").value);
      if(a===60)visualSuccess(t,`Угол ${a}°`);
      else visualFail(t,`Угол ${a}°`,a<60?"Проекция пока длиннее трёх. Увеличьте угол.":"Проекция короче трёх. Уменьшите угол.");
    };
  }
  if(t.type==="detplot"){
    visualBase(t,
      slider("skew","Горизонтальное смещение",-2,3,0,.5)+
      slider("height","Высота",.5,4,1,.5),[
        ["var(--accent-blue)","Параллелограмм"],
        ["var(--state-correct)","Высота"],
        ["var(--ink-faint)","Прямоугольник для сравнения"]
      ]);
    function draw(){
      const a=Number($("skew").value);
      const h=Number($("height").value);
      $("skewVal").textContent=fmt(a);
      $("heightVal").textContent=fmt(h);
      const X=x=>140+46*x,Y=y=>230-46*y;
      let html="";
      for(let i=-2;i<=6;i++){
        html+=line(X(i),Y(0),X(i),Y(4.35),"var(--line-tab)",1);
        html+=svgText(X(i),249,i,"var(--ink-secondary)",11);
      }
      for(let j=0;j<=4;j++){
        html+=line(X(-2),Y(j),X(6),Y(j),"var(--line-tab)",1);
        html+=svgText(34,Y(j)+4,j,"var(--ink-secondary)",11);
      }
      html+=line(X(-2.2),Y(0),X(6.3),Y(0),"var(--ink-faint)",1.5);
      html+=line(X(0),Y(0),X(0),Y(4.5),"var(--ink-faint)",1.5);
      html+=`<rect x="${X(0)}" y="${Y(h)}" width="138" height="${46*h}" fill="none" stroke="var(--ink-faint)" stroke-width="2" stroke-dasharray="5 5"/>`;
      html+=`<polygon points="${X(0)},${Y(0)} ${X(3)},${Y(0)} ${X(3+a)},${Y(h)} ${X(a)},${Y(h)}" fill="var(--plot-blue-wash)" stroke="var(--accent-blue)" stroke-width="3"/>`;
      html+=line(X(a),Y(0),X(a),Y(h),"var(--state-correct)",3,"5 4");
      html+=svgText(X(a)-13,Y(h/2),fmt(h),"var(--state-correct)",14);
      html+=svgText(X(1.5),267,"Основание: 3","var(--accent-blue)",13);
      $("plot").innerHTML=`<svg viewBox="0 0 450 283" role="img" aria-label="Параллелограмм с основанием 3, высотой ${h} и смещением ${a}">${html}</svg>`;
      $("visualStats").innerHTML=stat("Основание",3)+stat("Высота",fmt(h))+stat("Площадь",fmt(3*h));
      visualPrompt("Установите оба параметра.");
    }
    $("skew").oninput=draw;
    $("height").oninput=draw;
    draw();
    checkAction=()=>{
      const a=Number($("skew").value);
      const h=Number($("height").value);
      const answer=`Смещение ${a}, высота ${h}, площадь ${3*h}`;
      if(a===2&&h===2)visualSuccess(t,answer);
      else visualFail(t,answer,h!==2?
        "Площадь меняется вместе с высотой. Разделите требуемую площадь на длину основания.":
        "Площадь уже равна шести. Теперь настройте смещение верхней стороны.");
    };
  }
}

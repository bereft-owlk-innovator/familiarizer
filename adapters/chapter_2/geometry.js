"use strict";

/* ---------------- Геометрическая лаборатория ---------------- */

function svgDefs(){
  return `<defs>
    <marker id="arrowBlue" markerWidth="8" markerHeight="8"
      refX="6" refY="3" orient="auto">
      <path d="M0,0 L0,6 L6,3 Z" fill="#168dc8"/>
    </marker>
    <marker id="arrowPurple" markerWidth="8" markerHeight="8"
      refX="6" refY="3" orient="auto">
      <path d="M0,0 L0,6 L6,3 Z" fill="#9363e8"/>
    </marker>
    <marker id="arrowOrange" markerWidth="8" markerHeight="8"
      refX="6" refY="3" orient="auto">
      <path d="M0,0 L0,6 L6,3 Z" fill="#e99318"/>
    </marker>
  </defs>`;
}

function line(x1,y1,x2,y2,color,width=2,extra=""){
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
    stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
}
function txt(x,y,text,color="#66768c",size=16,anchor="middle"){
  return `<text x="${x}" y="${y}" text-anchor="${anchor}"
    font-size="${size}" font-family="Segoe UI,Arial,sans-serif"
    font-weight="650" fill="${color}">${esc(text)}</text>`;
}
function circle(x,y,r,color,stroke="#fff"){
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"
    stroke="${stroke}" stroke-width="3"/>`;
}
function fmt(v){
  return Number(v.toFixed(2)).toLocaleString("ru-RU",{maximumFractionDigits:2});
}

function renderGeometry(t){
  const s=local(t);
  if(s.value===undefined)s.value=-1;

  $("exercise").innerHTML=`
    <p class="prompt">${rich(t.q)}</p>
    <div class="graphbox">
      <svg id="plot" viewBox="0 0 580 330" role="img"
        aria-label="Вектор x, точка z на прямой и остаток x минус z"></svg>
      <div class="legend">
        <span><i class="swatch" style="background:#168dc8"></i>Исходный вектор x</span>
        <span><i class="swatch" style="background:#9363e8"></i>Выбранный вектор z</span>
        <span><i class="swatch" style="background:#e99318"></i>Остаток x−z</span>
      </div>
    </div>
    <div class="sliderrow">
      <label for="tSlider">Положение t</label>
      <input type="range" id="tSlider" min="-2" max="6" step="0.1" value="${s.value}">
      <output id="tValue"></output>
    </div>
    <div class="stats">
      <div class="stat"><b id="distance"></b><span>Расстояние</span></div>
      <div class="stat"><b id="square"></b><span>Квадрат расстояния</span></div>
      <div class="stat" id="orthstat"><b id="component"></b><span>Остаток вдоль M</span></div>
    </div>
    <div class="note" id="geomNote"></div>
    <details>
      <summary>Как читать рисунок?</summary>
      <p>${rich(S`Горизонтальная прямая изображает всё подпространство $M$. Фиолетовая точка $z$ может двигаться только вдоль него. Оранжевая стрелка показывает разность $x-z$. Её длину мы хотим уменьшить.`)}</p>
      <p>Когда остаток становится перпендикулярным прямой, появляется зелёный знак прямого угла.</p>
    </details>`;

  function draw(){
    const v=Number($("tSlider").value);
    s.value=v;save();
    const X=a=>171+54*a;
    const Y=b=>269-54*b;
    const x=X(3),y=Y(4),z=X(v);
    let html=svgDefs();

    for(let i=-2;i<=6;i++){
      html+=line(X(i),21,X(i),297,"#e5edf5",1);
      html+=txt(X(i),294,String(i),"#8091a8",13);
    }
    for(let i=0;i<=4;i++){
      html+=line(30,Y(i),551,Y(i),"#e5edf5",1);
      if(i>0)html+=txt(151,Y(i)+5,String(i),"#8091a8",13);
    }
    html+=line(30,Y(0),555,Y(0),"#8da4b8",3);
    html+=line(X(0),307,X(0),17,"#b3c3d2",1.8);
    html+=txt(552,252,"M","#637b97",18);
    html+=txt(187,17,"y","#637b97",14);
    html+=line(x,y,x,Y(0),"#a8b8ca",1.5,'stroke-dasharray="5 6"');
    html+=line(X(0),Y(0),x,y,"#168dc8",4,'marker-end="url(#arrowBlue)"');
    if(Math.abs(v)>.01){
      html+=line(X(0),Y(0),z,Y(0),"#9363e8",5,'marker-end="url(#arrowPurple)"');
    }
    html+=line(z,Y(0),x,y,"#e99318",4,'marker-end="url(#arrowOrange)"');
    html+=circle(x,y,7,"#168dc8");
    html+=circle(z,Y(0),8,"#9363e8");
    html+=txt(x+15,y-13,"x = (3, 4)","#087caf",17,"start");
    html+=txt(z,319,"z = ("+fmt(v)+", 0)","#7542c2",16);
    html+=txt((z+x)/2+20,(y+Y(0))/2,"x−z","#b16e0d",16,"start");

    if(Math.abs(v-3)<.001){
      html+=`<path d="M${z-18} ${Y(0)} v-18 h18"
        fill="none" stroke="#58a700" stroke-width="4"/>`;
    }

    $("plot").innerHTML=html;
    $("tValue").textContent=fmt(v);
    const d2=(v-3)**2+16;
    $("distance").textContent=fmt(Math.sqrt(d2));
    $("square").textContent=fmt(d2);
    $("component").textContent=fmt(3-v);
    $("orthstat").classList.toggle("success",Math.abs(v-3)<.001);
    $("geomNote").innerHTML=rich(
      Math.abs(v-3)<.001?
      "Теперь у остатка нет горизонтальной составляющей. Проверьте, можно ли уменьшить расстояние ещё.":
      "Сдвиньте точку немного вправо или влево. Следите за длиной оранжевой стрелки и за остатком вдоль прямой."
    );
    footer("Найдите положение с наименьшим расстоянием.","Проверить",true);
    checkAction=()=>{
      const ok=Math.abs(v-3)<.001;
      record(t,t.q,`t = ${v}; расстояние = ${Math.sqrt(d2).toFixed(4)}`,ok);
      if(ok){
        complete(t);
        feedback(true,t.why);
      }else{
        feedback(false,
          v<3?"Попробуйте сдвинуть точку вправо. Станет ли оранжевая стрелка короче?":
          "Попробуйте сдвинуть точку влево. У остатка ещё есть горизонтальная составляющая.",
          ()=>draw());
      }
    };
  }
  $("tSlider").oninput=draw;
  draw();
}

function renderComplex(t){
  const s=local(t);
  if(s.a===undefined){s.a=0;s.b=0}
  $("exercise").innerHTML=`
    <p class="prompt">${rich(t.q)}</p>
    <div class="note">
      ${rich(S`Здесь нарисована плоскость коэффициента $c$, а не всё пространство $\mathbb{C}^2$. По горизонтали меняется $a$, по вертикали $b$.`)}
    </div>
    <div class="graphbox">
      <svg id="plot" viewBox="0 0 560 365" role="img"
        aria-label="Плоскость комплексного коэффициента и линии одинаковой ошибки"></svg>
      <div class="legend">
        <span><i class="swatch" style="background:#9363e8"></i>Выбранный коэффициент</span>
        <span><i class="swatch" style="background:#a6d9f5"></i>Одинаковая ошибка</span>
        <span><i class="swatch" style="background:#68bb20"></i>Минимум</span>
      </div>
    </div>
    <div class="sliderrow">
      <label for="aSlider">Часть a</label>
      <input id="aSlider" type="range" min="-1" max="5" step=".1" value="${s.a}">
      <output id="aVal"></output>
    </div>
    <div class="sliderrow">
      <label for="bSlider">Часть b</label>
      <input id="bSlider" type="range" min="-1" max="3" step=".1" value="${s.b}">
      <output id="bVal"></output>
    </div>
    <div class="stats">
      <div class="stat"><b id="cerr"></b><span>Квадрат ошибки</span></div>
      <div class="stat" id="realstat"><b id="real"></b><span>Re (e, x−ce)</span></div>
      <div class="stat" id="imagstat"><b id="imag"></b><span>Im (e, x−ce)</span></div>
    </div>
    <div class="note" id="complexNote"></div>
    <details>
      <summary>Что означают окружности?</summary>
      <p>${rich(S`Каждая окружность состоит из коэффициентов с одинаковым значением $\|x-ce\|^2$. Чем ближе окружность к центру, тем меньше ошибка.`)}</p>
      <p>Сначала меняйте только a. Когда действительная часть внутреннего произведения обнулится, обратите внимание на мнимую часть.</p>
    </details>
    <details>
      <summary>Как вычисляются числа под рисунком?</summary>
      <p>${rich(S`Вектор $ce$ имеет координаты $(c,ic)$. Ошибка равна $\|x-ce\|^2=|3+3i-c|^2+|1+i-ic|^2$.`)}</p>
      <p>${rich(S`Критерий ортогональности остатка: $(e,x-ce)=(e,x)-c(e,e)=0$. Оба его компонента должны обратиться в нуль.`)}</p>
    </details>`;

  function draw(){
    const a=Number($("aSlider").value),b=Number($("bSlider").value);
    s.a=a;s.b=b;save();
    const X=v=>146+67*v;
    const Y=v=>252-67*v;
    const re=4-2*a,im=2-2*b;
    const err=(3-a)**2+(3-b)**2+(1+b)**2+(1-a)**2;
    const ok=Math.abs(re)<.001&&Math.abs(im)<.001;
    const realOK=Math.abs(re)<.001;
    const imagOK=Math.abs(im)<.001;
    let html=`<defs><clipPath id="clip"><rect x="34" y="15" width="475" height="310" rx="13"/></clipPath></defs>
      <g clip-path="url(#clip)">`;

    for(const r of [3.5,3,2.5,2,1.5,1,.5]){
      html+=`<circle cx="${X(2)}" cy="${Y(1)}" r="${r*67}"
        fill="#cbeeff" fill-opacity=".16" stroke="#a6d9f5" stroke-width="1.6"/>`;
    }
    for(let i=-1;i<=5;i++){
      html+=line(X(i),15,X(i),325,"#d4e4f0",1);
    }
    for(let i=-1;i<=3;i++){
      html+=line(34,Y(i),509,Y(i),"#d4e4f0",1);
    }
    html+=line(34,Y(0),509,Y(0),"#849bb1",2);
    html+=line(X(0),15,X(0),325,"#849bb1",2);
    html+=line(X(a),Y(b),X(a),Y(0),"#9363e8",1.7,'stroke-dasharray="4 5"');
    html+=line(X(a),Y(b),X(0),Y(b),"#9363e8",1.7,'stroke-dasharray="4 5"');
    html+=`</g>`;

    for(let i=-1;i<=5;i++){
      html+=txt(X(i),Y(0)+21,String(i),"#607992",14);
    }
    for(let i=-1;i<=3;i++){
      if(i!==0)html+=txt(X(0)-17,Y(i)+5,String(i),"#607992",14);
    }
    html+=txt(520,Y(0)+5,"a","#38546d",19);
    html+=txt(X(0)+15,21,"b","#38546d",19);
    html+=circle(X(a),Y(b),10,ok?"#58a700":"#9363e8");
    html+=txt(X(a),Y(b)-18,"c",ok?"#438500":"#7542c2",19);
    if(ok){
      html+=`<circle cx="${X(a)}" cy="${Y(b)}" r="19" fill="none"
        stroke="#58a700" stroke-width="2.5"/>`;
    }
    $("plot").innerHTML=html;
    $("aVal").textContent=fmt(a);
    $("bVal").textContent=fmt(b);
    $("cerr").textContent=fmt(err);
    $("real").textContent=fmt(re);
    $("imag").textContent=fmt(im);
    $("realstat").classList.toggle("success",realOK);
    $("imagstat").classList.toggle("success",imagOK);

    $("complexNote").innerHTML=rich(
      ok?"Обе части равны нулю. Остаток ортогонален всему комплексному направлению.":
      realOK?"Действительная часть уже равна нулю. Попробуйте изменить только b.":
      imagOK?"Мнимая часть уже равна нулю. Попробуйте изменить только a.":
      "Подберите a и b так, чтобы оба последних числа стали нулевыми. Обратите внимание, какой ползунок меняет каждое из них."
    );
    footer("Подберите комплексный коэффициент.","Проверить",true);
    checkAction=()=>{
      record(t,t.q,`a = ${a}, b = ${b}; квадрат ошибки ${err.toFixed(3)}; Re = ${re.toFixed(2)}, Im = ${im.toFixed(2)}`,ok);
      if(ok){
        complete(t);
        feedback(true,t.why);
      }else{
        feedback(false,
          realOK?"Вы уже нашли верную действительную часть. Мнимая часть остатка ещё не равна нулю.":
          imagOK?"Мнимая часть подходит. Проверьте действительную часть.":
          "Обе части внутреннего произведения должны обратиться в нуль. Попробуйте менять ползунки по одному.",
          draw);
      }
    };
  }
  $("aSlider").oninput=draw;
  $("bSlider").oninput=draw;
  draw();
}

"use strict";

const zones=[[1,2],[3,4,5],[6]];
function tau(set){
  return zones.filter(z=>z.some(x=>set.includes(x))).length;
}
function setText(a){
  return a.length?"{"+[...a].sort((x,y)=>x-y).join(", ")+"}":"∅";
}
function allTests(A){
  let errors=[];
  for(let mask=0;mask<64;mask++){
    const E=[1,2,3,4,5,6].filter(x=>mask&(1<<(x-1)));
    const left=E.filter(x=>A.includes(x));
    const right=E.filter(x=>!A.includes(x));
    if(tau(E)!==tau(left)+tau(right))errors.push(E);
  }
  return errors;
}
function renderGeometry(t){
  const p=local();
  if(!p.A)p.A=t.mode===1?[]:[1,3,4];
  if(!p.E)p.E=t.mode===1?[1,2,3,4,5,6]:[];
  if(!p.edit)p.edit=t.mode===1?"A":"E";
  const A=p.A,E=p.E;
  const l=E.filter(x=>A.includes(x)),r=E.filter(x=>!A.includes(x));
  const cost=tau(E),a=tau(l),b=tau(r);
  const wrong=cost<a+b;
  const errors=allTests(A);
  let html=rich(t.q);
  html+=`<div class="zone-wrap">
    ${t.mode===1&&!done(current())?`<div class="segmented">
      <button class="${p.edit==="A"?"active":""}" onclick="editSet('A')">Выбираю A</button>
      <button class="${p.edit==="E"?"active":""}" onclick="editSet('E')">Проверяю на E</button>
    </div>`:""}
    <p class="small muted" style="margin:13px 0 0">${t.mode===1?(p.edit==="A"?"Нажимайте на участки, которые хотите включить в A.":"Выберите любой путь E и посмотрите, изменилась ли цена."):"Нажимайте на участки, которые хотите включить в путь E."}</p>
    <div class="zone-grid">`;
  zones.forEach((z,k)=>{
    const split=z.some(x=>A.includes(x))&&z.some(x=>!A.includes(x));
    html+=`<div class="zone ${split?"split":""}">
      <div class="zone-title">Зона ${k+1}</div>
      <div class="stations">`;
    z.forEach(x=>{
      const inA=A.includes(x),inE=E.includes(x);
      const cls=inA&&inE?"in-both":inA?"in-a":inE?"in-e":"";
      html+=`<button class="discrete-node station ${cls}" onclick="toggleStation(${x})"
        aria-label="Участок ${x}: ${inA?"в A":"вне A"}, ${inE?"в E":"вне E"}"
        ${done(current())?"disabled":""}>${x}</button>`;
    });
    html+="</div></div>";
  });
  html+=`</div>
    <div class="legend">
      <span><i class="swatch" style="background:var(--accent-violet)"></i>Участок в A</span>
      <span><i class="swatch" style="background:var(--accent-teal)"></i>Участок в E</span>
      <span><i class="swatch" style="background:var(--accent-blue)"></i>В A и E</span>
      <span><i class="swatch" style="border:2px solid var(--state-error)"></i>Зона разделена</span>
    </div>
    <div class="note" style="font-size:15px">
      <div><b>A</b> = ${setText(A)}</div>
      <div><b>E</b> = ${setText(E)}</div>
      <div class="small muted">Внутри A: ${setText(l)}. Вне A: ${setText(r)}.</div>
    </div>
    <div class="costs">
      <div class="cost"><span>Весь путь $\\tau(E)$</span><b>${cost}</b></div>
      <div class="cost"><span>$\\tau(E\\cap A)$</span><b>${a}</b></div>
      <div class="cost"><span>$\\tau(E\\setminus A)$</span><b>${b}</b></div>
    </div>
    <div class="note ${wrong?"yellow":"green"} center">
      <b style="font-size:22px">${cost} ${wrong?"&lt;":"="} ${a} + ${b}</b><br>
      <span class="small">${wrong?`После разреза стоимость выросла на ${a+b-cost}.`:"Для этого пути стоимость не изменилась."}</span>
    </div>
    ${t.mode===1?`<div class="small muted">Из 64 возможных путей равенство выполняется для ${64-errors.length}.</div>
      <div class="track" style="margin-top:8px;height:10px"><div class="fill" style="width:${100*(64-errors.length)/64}%"></div></div>`:""}
    ${!done(current())?`<div class="row" style="margin-top:15px;flex-wrap:wrap">
      <button class="secondary" onclick="clearGeometry()">Сбросить выбор</button>
      ${t.mode===1?`<button class="link" onclick="wholePath()">Проверить весь путь</button>`:""}
    </div>`:""}
  </div>
  <details><summary>Почему это внешняя мера?</summary>
  <p class="small">Пустой путь не затрагивает зон и стоит ноль. Если несколько путей покрывают E, то каждая зона пути E встречается хотя бы в одном из них. При сложении цен некоторые зоны могут учитываться повторно. Поэтому сумма цен покрытия не меньше цены E.</p>
  <p class="small">Здесь действует упрощённое правило: каждая затронутая зона оплачивается один раз, даже если выбранные участки внутри неё не соседствуют.</p>
  </details>`;
  $("exercise").innerHTML=html;
  if(done(current())){
    feedback(true,t.mode===1?"Выбранное множество состоит из целых зон.":"Найден путь, для которого после разреза одну зону пришлось оплатить дважды.");
  }else{
    footer(t.mode===1?`Выбрано участков в A: ${A.length} из 3.`:`Выбрано участков в E: ${E.length} из 2.`,
      "Проверить",true);
    checkAction=checkGeometry;
  }
}
function refreshGeometry(){
  save();renderGeometry(current());typesetLabels($("exercise"));
}
function editSet(k){
  if(current().mode===1){local().edit=k;refreshGeometry()}
}
function toggleStation(x){
  if(done(current()))return;
  const p=local(),key=p.edit;
  const a=p[key];
  p[key]=a.includes(x)?a.filter(y=>y!==x):[...a,x];
  refreshGeometry();
}
function clearGeometry(){
  const p=local();
  if(current().mode===1){p.A=[];p.E=[1,2,3,4,5,6];p.edit="A"}
  else p.E=[];
  refreshGeometry();
}
function wholePath(){
  local().E=[1,2,3,4,5,6];refreshGeometry();
}
function checkGeometry(){
  let p=local(),t=current(),A=p.A,E=p.E;
  let errors=allTests(A);
  const l=E.filter(x=>A.includes(x)),r=E.filter(x=>!A.includes(x));
  let ok=t.mode===1?
    A.length===3&&A.includes(1)&&errors.length===0:
    E.length===2&&tau(E)<tau(l)+tau(r);
  let answer=`A=${setText(A)}; E=${setText(E)}; τ(E)=${tau(E)}; τ(E∩A)=${tau(l)}; τ(E\\A)=${tau(r)}; нарушений среди 64 путей: ${errors.length}.`;
  record(t,t.q,answer,ok);
  if(ok){
    complete(t,15);refreshGeometry();
    feedback(true,t.mode===1?
      "Вы взяли целиком первую и третью зоны. Какой бы путь ни выбрали, каждая затронутая зона попадёт только в одну часть разреза.":
      "Оба участка лежат в одной зоне, но только один из них входит в A. Весь путь стоит одну единицу, а две его части вместе стоят две. Значит, A не измеримо.");
  }else{
    let hint;
    if(t.mode===1){
      if(A.length!==3||!A.includes(1))hint="В A должны быть ровно три участка, в том числе участок 1.";
      else hint="Красная рамка показывает разделённую зону. Если выбрать по одному участку с каждой стороны такого разреза, зона будет оплачена дважды.";
    }else{
      hint=E.length!==2?"Выберите ровно два участка пробного пути.":"Поищите два участка одной зоны, из которых один лежит в A, а второй вне A.";
    }
    feedback(false,hint,refreshGeometry);
  }
}

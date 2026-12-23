"use strict";

function renderCoordinates(t){
  const s=local(t);
  s.k ??= 1;
  s.a ??= 2;
  const checked=[1,3,4];
  $("exercise").innerHTML=`
    <p class="prompt">${rich(t.q)}</p>
    <div class="coord-board">
      <p>Нажмите на столбец, чтобы перенести единственную ненулевую координату. За шестым местом все значения равны нулю.</p>
      <div class="coord-grid" role="group" aria-label="Номер координаты"></div>
      <p class="small">Высота показывает значение координаты. Пунктир отмечает порог 1 только на проверяемых местах. Красный столбец нарушает условие, синий проходит.</p>
      <label for="amplitude">Значение a <output id="strength" for="amplitude"></output></label>
      <input type="range" id="amplitude" min="0.5" max="6" step="0.5">
      <div class="coord-status" aria-live="polite"></div>
    </div>`;
  const grid=$("exercise").querySelector(".coord-grid");
  const slider=$("amplitude");
  slider.value=s.a;
  slider.oninput=()=>{s.a=Number(slider.value);paint()};
  for(let k=1;k<=6;k++){
    const button=document.createElement("button");
    button.innerHTML=`<span class="coord-track"><span></span></span><b>x${"₁₂₃₄₅₆"[k-1]}</b><small></small>`;
    button.classList.toggle("tested",checked.includes(k));
    button.onclick=()=>{s.k=k;paint()};
    grid.append(button);
  }
  function paint(){
    const fails=checked.includes(s.k)&&s.a>=1;
    const large=s.a>=4;
    const value=s.a.toLocaleString("ru-RU");
    $("strength").value=value;
    Array.from(grid.children).forEach((button,i)=>{
      const active=i+1===s.k;
      button.setAttribute("aria-pressed",String(active));
      button.classList.toggle("violation",active&&fails);
      button.querySelector(".coord-track span").style.height=(active?s.a/6*100:0)+"%";
      button.querySelector("small").textContent=active?value:"0";
      button.setAttribute("aria-label",`Координата ${i+1}, ${checked.includes(i+1)?"с проверкой":"без проверки"}, значение ${active?value:0}`);
    });
    $("exercise").querySelector(".coord-status").textContent=
      `Норма ${value} ${large?"≥":"<"} 4  ·  Пройдено проверок ${fails?2:3} из 3`;
    save();
    footer("Проверьте оба условия.","Проверить",true);
    checkAction=()=>{
      const ok=!fails&&large;
      record(t,t.q,`k = ${s.k}, a = ${value}`,ok,"Проверяются места "+checked.join(", "));
      if(ok)complete(t);
      feedback(ok,ok
        ?"Неотмеченную координату можно увеличивать без ограничения. Даже если проверить ещё сто мест, в бесконечном списке останется свободное. Здесь показаны только координатные проверки, произвольный функционал может зависеть от всех координат."
        :fails?"Столбец достиг пунктира. Попробуйте сменить номер координаты, сохранив её высоту."
        :"Все проверки пройдены. С одной ненулевой координатой норма равна её модулю. Увеличьте значение a.");
    };
  }
  paint();
}

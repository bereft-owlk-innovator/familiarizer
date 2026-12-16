"use strict";

const adapter = (() => {
  const item = adapters[document.body.dataset.adapter];
  const chapter = `Глава ${item.chapter}`;
  document.title = `${item.title} · Фамилиаризатор`;
  document.querySelector("header").innerHTML = `
    <div class="topbar-left">
      <a class="brand" href="index.html">Фамилиаризатор</a>
      <div class="chapter-crumb">
        <span class="chapter-num">${chapter}</span>
        <span class="chapter-sub">${item.title}</span>
      </div>
    </div>
    <nav class="topbar-right">
      <a class="nav-pill" href="index.html">Реестр адаптеров</a>
      <button class="nav-pill" id="openGloss">Словарь</button>
      <button class="btn-collapse" id="export">Ответы ↓ TXT</button>
    </nav>`;

  document.getElementById("chapter").innerHTML = `
    <div class="progress-wrap">
      <div class="progress-track" role="progressbar" aria-label="Прогресс главы" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-fill"></div>
        <div class="progress-ticks"><span style="left:25%"></span><span style="left:50%"></span><span style="left:75%"></span></div>
      </div>
      <div class="progress-meta">
        <span>${item.course} · ${chapter}</span>
        <span id="progressText"></span>
      </div>
    </div>
    <div class="chapter-head">
      <h1 class="chapter-title">${item.title}</h1>
      <div class="score-block"><span class="score-num" id="xp"></span><span class="score-label">XP</span></div>
    </div>
    <nav class="subtabs" id="tabs" aria-label="Разделы главы"></nav>
    <nav class="task-list" aria-label="Задания раздела"></nav>`;

  function update({
    score, sections, active, select, tasks, sectionOf, isDone,
    current, navigate, sequential = false, pending = () => false
  }) {
    const count = tasks.filter(isDone).length;
    const percent = Math.round(100 * count / tasks.length);
    document.querySelector(".progress-fill").style.width = percent + "%";
    document.querySelector(".progress-track").setAttribute("aria-valuenow", percent);
    document.getElementById("progressText").textContent = `${count} из ${tasks.length} · ${percent}%`;
    document.getElementById("xp").textContent = score;

    const tabs = document.getElementById("tabs");
    tabs.replaceChildren(...sections.map((section, i) => {
      const complete = tasks.every((task, index) => sectionOf(task) !== i || isDone(task, index));
      const button = document.createElement("button");
      button.className = "subtab" + (active === i ? " active" : "");
      if (active === i) button.setAttribute("aria-current", "step");
      button.textContent = `${complete ? "✓" : i + 1 + "."} ${section.name || section}`;
      button.onclick = () => select(i);
      return button;
    }));

    const indices = tasks.map((_, i) => i).filter(i => sectionOf(tasks[i]) === active);
    const firstUnsolved = indices.find(i => !isDone(tasks[i], i));
    const list = document.querySelector(".task-list");
    list.replaceChildren(...indices.map((index, number) => {
      const task = tasks[index];
      const done = isDone(task, index);
      const button = document.createElement("button");
      button.className = "task-number";
      button.textContent = number + 1;
      button.title = task.title;
      button.setAttribute("aria-label", `Задание ${number + 1}. ${task.title}${done ? ", выполнено" : ""}`);
      if (current === task) button.setAttribute("aria-current", "step");
      if (done) button.classList.add(pending(task) ? "pending" : "done");
      button.disabled = sequential && !done && index !== firstUnsolved;
      button.onclick = () => navigate(index);
      return button;
    }));
  }
  return { item, update };
})();

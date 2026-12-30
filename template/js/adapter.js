"use strict";

const adapter = (() => {
  const item = adapters[document.body.dataset.adapter];
  const chapter = `Глава ${item.chapter}`;
  document.title = `${item.title} · Дефобизатор`;
  const back = document.getElementById("all-subjects");
  back.href = "index.html?subject=" + encodeURIComponent(item.book);
  back.textContent = "← К главам";
  back.hidden = false;
  document.getElementById("headerContext").textContent = `${item.course} · ${chapter}`;
  document.getElementById("chapter").innerHTML = `
    <div class="chapter-title-block">
      <div class="chapter-eyebrow">${item.course} · ${chapter}</div>
      <h1 class="chapter-h1">${item.title}</h1>
      <div class="chapter-progress-row">
        <div class="chapter-progress-track" role="progressbar" aria-label="Прогресс главы">
          <div class="chapter-progress-fill"></div>
        </div>
        <span class="chapter-solved-count" id="progressText"></span>
        <span class="chapter-xp-pill"><span id="xp"></span> XP</span>
      </div>
    </div>
    <div class="chapter-tools">
      <button class="btn btn-teal btn-sm" id="openGloss">Словарь</button>
    </div>`;

  function update({
    score, sections, active, select, tasks, sectionOf, isDone,
    current, navigate, sequential = false, pending = () => false
  }) {
    const count = tasks.filter(isDone).length;
    const percent = Math.round(100 * count / tasks.length);
    document.querySelector(".chapter-progress-fill").style.width = percent + "%";
    document.querySelector(".chapter-progress-track").setAttribute("aria-valuenow", percent);
    document.getElementById("progressText").innerHTML = `${count}/${tasks.length}${medalMarkup(count, tasks.length)}`;
    document.getElementById("xp").textContent = score;

    const tabs = document.getElementById("tabs");
    tabs.replaceChildren(...sections.map((section, i) => {
      const group = tasks.filter(t => sectionOf(t) === i);
      const solved = group.filter(isDone).length;
      const complete = solved === group.length;
      const button = document.createElement("button");
      button.className = "section-tab subtab" + (active === i ? " is-active" : complete ? " is-completed" : "");
      if (active === i) button.setAttribute("aria-current", "step");
      const label = document.createElement("span");
      label.textContent = section.name || section;
      button.append(label);
      if (complete || active === i) {
        const status = document.createElement("span");
        status.textContent = complete ? "✓" : `${solved}/${group.length}`;
        button.append(status);
      }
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
      button.className = "task-number ex-dot" + (current === task ? " is-current" : "");
      button.textContent = number + 1;
      button.title = task.title;
      button.setAttribute("aria-label", `Задание ${number + 1}. ${task.title}${done ? ", выполнено" : ""}`);
      if (current === task) button.setAttribute("aria-current", "step");
      if (done) button.classList.add(pending(task) ? "pending" : "is-done");
      button.disabled = sequential && !done && index !== firstUnsolved;
      button.onclick = () => navigate(index);
      return button;
    }));

    // Follow the selected item inside the two horizontally scrolling mobile rows.
    for (const row of [tabs.parentElement, list]) {
      const selected = row.querySelector("[aria-current]");
      if (!selected || row.scrollWidth <= row.clientWidth) continue;
      const itemRect = selected.getBoundingClientRect();
      const bounds = row.getBoundingClientRect();
      if (itemRect.left < bounds.left || itemRect.right > bounds.right) {
        row.scrollLeft += itemRect.left - bounds.left - (bounds.width - itemRect.width) / 2;
      }
    }
  }
  return { item, update };
})();

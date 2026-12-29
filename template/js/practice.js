"use strict";

const practiceMeter = (() => {
  const sizes = Object.values(chapterStats);
  const rules = progression(sizes.reduce((sum, c) => sum + c.total, 0) / sizes.length);
  const key = "familiarizer:practice:v1";
  const soundKey = "familiarizer:muted";
  let state = rules.initial(), timer, audio, muted = false, memoryOnly = false;
  try { muted = localStorage.getItem(soundKey) === "1"; } catch {}

  const bar = document.createElement("aside");
  bar.className = "practice";
  bar.setAttribute("aria-label", "Прогресс тренировки");
  bar.innerHTML = `
    <div class="practice-row">
      <div class="quota">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="17"/>
          <circle class="remaining" cx="20" cy="20" r="17" pathLength="100"/>
        </svg>
        <div><strong id="slots"></strong><small>Разрешено ответить за 24 ч</small></div>
      </div>
      <div class="hit">
        <div><strong id="level"></strong><button id="daily" aria-expanded="false" aria-controls="practice-info"></button></div>
        <div class="hit-track" role="progressbar" aria-label="Опыт уровня" aria-valuemin="0">
          <div></div>
        </div>
      </div>
      <button class="sound" type="button" aria-label="Звук">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 9h4l5-4v14l-5-4H3Z"/>
          <path class="waves" d="M16 8q4 4 0 8M19 5q7 7 0 14"/>
          <path class="silent" d="m16 10 5 5m0-5-5 5"/>
        </svg>
      </button>
    </div>
    <div id="practice-info" hidden>
      <strong id="deadline"></strong>
      <p>Решайте по ${rules.goal} заданий в сутки, чтобы сохранить уровень. За каждое решение — 1 XP, за ${rules.span} XP — новый уровень. Если пропустить цель, уровень снизится на один, а шкала обнулится.</p>
      <p>Лимиты по уровням — ${[1,2,3,4].map(rules.limit).join(" / ")}. Первая попытка занимает одно место на 24 часа. Повторные ответы на то же задание место не расходуют. Для заданий со свободным ответом достаточно сохранить решение.</p>
      <p>Медали за главу и предмет — 🥉 больше 60%, 🥈 больше 80%, 🥇 все задания.</p>
    </div>`;
  document.querySelector("header").after(bar);
  const lock = document.createElement("section");
  lock.className = "practice-lock";
  lock.hidden = true;
  lock.innerHTML = `
    <h1 tabindex="-1">Пора отдохнуть</h1>
    <p>Все попытки за последние 24 часа использованы.</p>
    <p>Задания снова откроются <strong id="firstSlot"></strong></p>
    <p>Половина лимита будет свободна <strong id="halfSlots"></strong></p>`;
  bar.after(lock);
  const find = id => document.getElementById(id);
  const track = bar.querySelector(".hit-track");
  const sound = bar.querySelector(".sound");
  const date = time => new Date(time).toLocaleString("ru-RU", {
    day:"numeric", month:"short", hour:"2-digit", minute:"2-digit", second:"2-digit"
  });

  const daily = find("daily");
  const info = find("practice-info");
  daily.onclick = () => {
    info.hidden = !info.hidden;
    daily.setAttribute("aria-expanded", String(!info.hidden));
  };

  // Short pitch sweeps, with a fast attack and a quiet tail. Times are in ms.
  // Each layer is [start Hz, end Hz, length, gain, onset, waveform].
  const cues = {
    navigate: [[520, 940, 55, .09], [1800, 2200, 16, .035]],
    back:     [[880, 435, 60, .09], [1800, 1200, 14, .03]],
    select:   [[1650, 980, 32, .085, 0, "triangle"], [3200, 2100, 12, .035]],
    submit:   [[720, 320, 64, .12, 0, "triangle"], [2200, 850, 22, .05]],
    reveal:   [[910, 1350, 40, .065], [1450, 1700, 46, .045, 26]],
    toggle:   [[1120, 790, 32, .06, 0, "triangle"]],
    wrong:    [[330, 190, 105, .09, 38, "triangle"]],
    success:  [[1040, 1050, 105, .075, 35], [1560, 1570, 120, .055, 85]],
    level:    [[780, 790, 110, .075, 35], [1170, 1180, 130, .07, 95], [1560, 1580, 175, .06, 155]]
  };

  function prepareAudio(activate = true) {
    if (muted || !window.AudioContext) return;
    try {
      audio ??= new AudioContext({latencyHint: "interactive"});
      if (activate && audio.state === "suspended") audio.resume().catch(() => {});
      if (!activate && audio.state === "running") audio.suspend().catch(() => {});
      return audio;
    } catch {}
  }
  // Open the audio device off the click path. Resume only on user input.
  function warmAudio() {
    if (!audio && !document.hidden) prepareAudio(false);
  }
  window.addEventListener("pageshow", () => {
    if (window.requestIdleCallback) requestIdleCallback(warmAudio);
    else setTimeout(warmAudio, 0);
  });
  document.addEventListener("pointerdown", () => prepareAudio(), {passive: true, once: true});

  function play(name) {
    const ctx = prepareAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const [from, to, ms, peak, delay = 0, type = "sine"] of cues[name]) {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      const start = now + delay / 1000, end = start + ms / 1000;
      osc.type = type;
      osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(to, end);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(peak, start + .001);
      gain.gain.exponentialRampToValueAtTime(.0001, end);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(end);
    }
  }

  function clickSound(target) {
    const el = target.closest("button, summary, a, [data-tip]");
    if (!el || el.matches(":disabled")) return;
    if (el.matches("#prev, #all-subjects, .brand, a.nav-pill, #closeGloss")) return play("back");
    if (el.matches("a, .task-number, .subtab, #skip, #continue, #review, #repeatProof")) return play("navigate");
    if (el.matches("#check")) return play(el.dataset.cue || "submit");
    if (el.matches("summary, [data-tip], #hint, #drawHint, #openGloss, .flashcard")) return play("reveal");
    play(el.closest("#exercise") ? "select" : "toggle");
  }

  function showSound() {
    sound.setAttribute("aria-pressed", String(!muted));
    sound.title = muted ? "Включить звук" : "Выключить звук";
  }
  showSound();
  sound.onclick = () => {
    muted = !muted;
    try { localStorage.setItem(soundKey, Number(muted)); } catch {}
    showSound();
    play("reveal");
  };

  function reward(up) {
    play(up ? "level" : "success");
    const badge = document.createElement("span");
    badge.className = "xp-burst";
    badge.setAttribute("role", "status");
    badge.textContent = up ? "Уровень " + state.level + " ↑" : "+1 XP";
    track.parentElement.append(badge);
    setTimeout(() => badge.remove(), 1100);
  }

  function paint(now) {
    const max = rules.limit(state.level);
    const left = Math.max(0, max - state.attempts.length);
    find("slots").textContent = left + " / " + max;
    bar.querySelector(".remaining").style.strokeDashoffset = 100 * (1 - left / max);
    const full = state.level === 4;
    const xp = full ? rules.span : state.xp;
    find("level").textContent = "Ур. " + state.level + (full ? " · Макс." : " · " + xp + "/" + rules.span + " XP");
    daily.textContent = "Цель " + state.hits.length + "/" + rules.goal + (state.hits.length >= rules.goal ? " ✓" : "");
    track.setAttribute("aria-valuemax", rules.span);
    track.setAttribute("aria-valuenow", xp);
    track.firstElementChild.style.width = xp / rules.span * 100 + "%";
    const end = state.start === null ? null : state.start + rules.hitWindow;
    find("deadline").textContent = end ? "Цель до " + date(end) : "Сутки начнутся с первой попытки";
    const wasLocked = !lock.hidden;
    lock.hidden = left > 0;
    document.body.classList.toggle("locked", !left);
    if (!left) {
      const {first, half} = rules.availability(state);
      find("firstSlot").textContent = date(first);
      find("halfSlots").textContent = date(half);
      if (!wasLocked) {
        if (!info.hidden) daily.onclick();
        document.querySelector("dialog[open]")?.close();
        lock.querySelector("h1").focus();
      }
    }
    clearTimeout(timer);
    if (end) {
      const next = Math.min(end, ...state.attempts.map(a => a.time + 86400000));
      timer = setTimeout(() => refresh(), Math.max(1, next - now));
    }
  }

  let paintedState;
  function refresh(entry, skipUnchanged = false) {
    const now = Date.now();
    try {
      const raw = !memoryOnly && localStorage.getItem(key);
      if (!memoryOnly) state = raw ? JSON.parse(raw) : rules.initial();
    } catch {}
    const before = JSON.stringify(state);
    rules.advance(state, now);
    const level = state.level;
    const earned = entry && rules.attempt(state, entry.id, entry.solved, now);
    const after = JSON.stringify(state);
    if (before !== after) {
      try { localStorage.setItem(key, after); } catch { memoryOnly = true; }
    }
    if (skipUnchanged && after === paintedState) return;
    paintedState = after;
    paint(now);
    if (earned) reward(level !== state.level);
  }

  // record() and complete() may run in the same handler. Apply the result
  // together so the last available attempt can raise the limit immediately.
  let pendingId;
  function submit(id, solved) {
    const entry = {id: document.body.dataset.adapter + "/" + id, solved};
    if (!solved) {
      pendingId = id;
      queueMicrotask(() => {
        if (pendingId === id) {
          pendingId = undefined;
          refresh(entry);
        }
      });
      return;
    }
    pendingId = undefined;
    refresh(entry);
  }

  function guard(event) {
    if (sound.contains(event.target)) return;
    if (event.type === "click" || event.key === "Enter") refresh(null, true);
    if (!lock.hidden) {
      if (event.key === "Tab" || event.metaKey || event.ctrlKey || daily.contains(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (event.type === "click") {
      clickSound(event.target);
    }
  }
  document.addEventListener("click", guard, true);
  document.addEventListener("keydown", guard, true);
  window.addEventListener("storage", e => {
    if (e.key === soundKey) { muted = e.newValue === "1"; showSound(); }
    if (!e.key || e.key === key) refresh();
  });
  window.addEventListener("pageshow", () => refresh());
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  refresh();
  return {submit, play, pending: id => pendingId === id};
})();

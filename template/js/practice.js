"use strict";

const practiceMeter = (() => {
  const sizes = Object.values(chapterStats);
  const rules = progression(sizes.reduce((sum, c) => sum + c.total, 0) / sizes.length);
  const key = "familiarizer:practice:v1";
  const soundKey = "familiarizer:muted";
  let state = rules.initial(), timer, audio, muted = false, memoryOnly = false;
  try { muted = localStorage.getItem(soundKey) === "1"; } catch {}

  const bar = document.createElement("aside");
  bar.className = "practice-status";
  bar.setAttribute("aria-label", "Статус практики");
  bar.innerHTML = `
    <div class="status-pill" id="attemptsPill" title="Попытки за 24 часа">
      <svg class="attempts-ring" viewBox="0 0 28 28" aria-hidden="true">
        <circle class="attempts-ring-bg" cx="14" cy="14" r="11"/>
        <circle class="attempts-ring-fg remaining" id="attemptsRingFg" cx="14" cy="14" r="11" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/>
      </svg>
      <div>
        <span class="mono-val" id="slots"></span>
        <span class="status-sub">попыток</span>
      </div>
    </div>

    <div class="status-pill" id="levelPill">
      <div class="level-block">
        <div class="level-top">
          <span id="level"></span>
        </div>
        <div class="level-bar-thirds" role="progressbar" aria-label="Опыт уровня">
          <div class="level-third"><div class="level-third-fill"></div></div>
          <div class="level-third"><div class="level-third-fill"></div></div>
          <div class="level-third"><div class="level-third-fill"></div></div>
        </div>
      </div>
    </div>

    <div class="goal-popover-wrap">
      <button class="status-pill status-pill--btn" id="daily" aria-expanded="false" aria-controls="practice-info">
        <span class="mono-val" id="goalText"></span>
      </button>
      <div class="goal-popover" id="practice-info" hidden role="dialog" aria-label="Правила дневной цели">
        <h4>Дневная цель</h4>
        <p class="goal-deadline" id="deadline"></p>
        <ul class="goal-rules">
          <li>Каждое новое решённое задание даёт <strong>1 XP</strong> в глобальный уровень.</li>
          <li>Цель — ${rules.goal} задания за 24 часа (треть уровня). На ${rules.span} XP уровень растёт сразу.</li>
          <li>Если не закрыть цель, уровень снизится на 1 (не ниже 1), а прогресс уровня обнулится.</li>
          <li>Каждый неверный ответ и первое решение задания занимают по одной попытке на 24 часа. Верные промежуточные шаги не расходуют попытки.</li>
          <li>Медали за решение заданий — бронза свыше 60%, серебро свыше 80%, золото за 100%.</li>
        </ul>
      </div>
    </div>

    <button class="icon-btn sound" aria-pressed="true" aria-label="Звук">
      <svg id="soundOnIcon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
        <path d="M15.5 8.5a5 5 0 0 1 0 7"></path>
        <path d="M19 5a9 9 0 0 1 0 14"></path>
      </svg>
      <svg id="soundOffIcon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
        <line x1="22" y1="9" x2="16" y2="15"></line>
        <line x1="16" y1="9" x2="22" y2="15"></line>
      </svg>
    </button>`;
  document.querySelector(".header-right").append(bar);
  const lock = document.createElement("section");
  lock.className = "limit-screen";
  lock.hidden = true;
  lock.innerHTML = `
    <h1 class="page-title" tabindex="-1">Пора отдохнуть</h1>
    <p>За последние 24 часа использованы все попытки. Доступ откроется автоматически, как только освободится первый слот.</p>
    <div class="limit-primary-time">Задания снова откроются <strong id="firstSlot"></strong></div>
    <p class="limit-secondary-time">Половина лимита будет свободна <strong id="halfSlots"></strong></p>
    <small>Слоты возвращаются по одному, ждать половину лимита не нужно.</small>`;
  document.querySelector("header").after(lock);
  const find = id => document.getElementById(id);
  const track = bar.querySelector(".level-bar-thirds");
  const sound = bar.querySelector(".sound");
  const date = time => new Date(time).toLocaleString("ru-RU", {
    day:"numeric", month:"short", hour:"2-digit", minute:"2-digit", second:"2-digit"
  });

  const daily = find("daily");
  const info = find("practice-info");
  daily.onclick = () => {
    info.hidden = !info.hidden;
    info.classList.toggle("is-open", !info.hidden);
    daily.setAttribute("aria-expanded", String(!info.hidden));
  };

  document.addEventListener("click", e => {
    if (!info.hidden && !e.target.closest(".goal-popover-wrap")) daily.onclick();
  });
  document.addEventListener("keydown", e => {
    if (!info.hidden && e.key === "Escape") {
      daily.onclick();
      daily.focus();
    }
  });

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
    if (el.matches("#prev, #all-subjects, .brand, a.nav-back-btn, #closeGloss")) return play("back");
    if (el.matches("a, .task-number, .subtab, #skip, #continue, #review, #repeatProof")) return play("navigate");
    if (el.matches("#check")) return play(el.dataset.cue || "submit");
    if (el.matches("summary, [data-tip], #hint, #drawHint, #openGloss, .flashcard")) return play("reveal");
    play(el.closest("#exercise") ? "select" : "toggle");
  }

  function showSound() {
    sound.setAttribute("aria-pressed", String(!muted));
    sound.classList.toggle("is-muted", muted);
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
    track.previousElementSibling.append(badge);
    setTimeout(() => badge.remove(), 1100);
  }

  function paint(now) {
    const max = rules.limit(state.level);
    const left = rules.remaining(state);
    find("slots").textContent = left + "/" + max;
    find("attemptsPill").classList.toggle("is-low", left > 0 && left <= max * .2);
    find("attemptsPill").classList.toggle("is-empty", !left);
    daily.classList.toggle("is-done", state.hits.length >= rules.goal);
    bar.querySelector(".remaining").style.strokeDashoffset = 100 * (1 - left / max);
    const full = state.level === 4;
    const xp = full ? rules.span : state.xp;
    find("level").textContent = "Ур. " + state.level + (full ? " · Макс." : " · " + xp + "/" + rules.span + " XP");
    find("goalText").textContent = "Цель " + state.hits.length + "/" + rules.goal + (state.hits.length >= rules.goal ? " ✓" : "");
    track.setAttribute("aria-valuemax", rules.span);
    track.setAttribute("aria-valuenow", xp);
    track.querySelectorAll(".level-third-fill").forEach((fill, i) => {
      fill.style.width = Math.min(1, Math.max(0, xp / rules.goal - i)) * 100 + "%";
      fill.classList.toggle("is-max", full);
    });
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
      const next = Math.min(end, state.blockedUntil ?? Infinity, ...state.attempts.map(a => a.time + 86400000));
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

  // Only a completed puzzle or a failed submission costs a slot.
  // A successful record may be one step in a longer proof or matching task.
  let pendingId;
  function record(id, ok) {
    if (ok === false) return submit(id, false);
    pendingId = id;
    queueMicrotask(() => { pendingId = undefined; });
  }

  function submit(id, solved) {
    pendingId = undefined;
    refresh({id: document.body.dataset.adapter + "/" + id, solved});
  }

  function guard(event) {
    if (sound.contains(event.target) || event.target.closest?.(".qr-open, .qr-dialog")) return;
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
  return {record, submit, play, refresh, pending: id => pendingId === id};
})();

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
        <div><strong id="slots"></strong><small>Осталось за 24 ч</small></div>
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

  function tone(hz, duration, delay = 0) {
    if (muted || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      const osc = audio.createOscillator(), gain = audio.createGain();
      const start = audio.currentTime + delay;
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(.055, start + .005);
      gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(start + duration);
    } catch {}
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
    tone(600, .09);
  };

  function reward(up) {
    tone(660, .18);
    tone(up ? 1100 : 880, .22, .08);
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

  function refresh(entry) {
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
    if (event.type === "click" || event.key === "Enter") refresh();
    if (!lock.hidden) {
      if (event.key === "Tab" || event.metaKey || event.ctrlKey || daily.contains(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (event.type === "click" && event.target.closest("button, summary, a, [data-tip]")) {
      tone(410, .055);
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
  return {submit, pending: id => pendingId === id};
})();

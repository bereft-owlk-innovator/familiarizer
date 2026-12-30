"use strict";

function progression(average, hitWindow = 86400000) {
  const day = 86400000;
  const goal = Math.ceil(average);
  const span = 3 * goal;
  const limit = level => Math.floor(average * [0, 1.5, 2.25, 3, 6][level]);
  const initial = () => ({start: null, level: 1, xp: 0, hits: [], attempts: []});

  function advance(s, now) {
    s.attempts = s.attempts.filter(a => a.time + day > now);
    if (s.start === null) return;
    const elapsed = Math.floor((now - s.start) / hitWindow);
    if (elapsed < 1) return;
    const misses = elapsed - Number(s.hits.length >= goal);
    if (misses) {
      s.level = Math.max(1, s.level - misses);
      s.xp = 0;
    }
    s.hits = [];
    s.start += elapsed * hitWindow;
  }

  function attempt(s, id, solved, now) {
    advance(s, now);
    if (s.attempts.length >= limit(s.level)) return false;
    s.start ??= now;
    // Failures expire independently. A completed exercise still counts once per rolling day.
    if (!solved || !s.attempts.some(a => a.id === id && !a.failed)) {
      s.attempts.push({id, time: now, failed: !solved});
    }
    if (!solved || s.hits.includes(id)) return false;
    s.hits.push(id);
    if (s.level < 4 && ++s.xp === span) {
      s.level++;
      s.xp = 0;
    }
    return true;
  }

  // A missed goal can reduce the allowance before the oldest attempts expire.
  function availability(s) {
    const future = {...s};
    let first;
    for (const {time} of s.attempts) {
      const at = time + day;
      advance(future, at);
      const max = limit(future.level);
      if (future.attempts.length < max) first ??= at;
      if (future.attempts.length <= max / 2) return {first, half: at};
    }
  }

  return {goal, span, limit, initial, advance, attempt, availability, hitWindow};
}

function medal(count, total) {
  if (count === total) return "🥇";
  if (count > total * .8) return "🥈";
  if (count > total * .6) return "🥉";
  return "";
}

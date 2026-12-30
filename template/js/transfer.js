"use strict";

// Only numeric progress crosses devices. Chapter positions refer to the
// sorted storage keys, so a changed catalog must reject an older layout.
function progressTransfer(stats, chapterKey, storage) {
  const ids = Object.keys(stats).sort();
  const tasks = ids.flatMap(id => Array.from({length: stats[id].total}, (_, i) => id + "/" + i));
  const rules = progression(tasks.length / ids.length);
  const practiceKey = "familiarizer:practice:v1";
  const read = key => JSON.parse(storage.getItem(key));
  const layout = ids.map(id => [chapterKey(id), stats[id].total]);
  function checksum(text) {
    let hash = 0;
    for (const char of text) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
    return hash.toString(36);
  }
  const prefix = "FAM1:" + checksum(JSON.stringify(layout)) + ":";
  function check(ok) {
    if (!ok) throw new Error("Invalid progress");
  }
  function number(n, max) {
    check(Number.isSafeInteger(n) && n >= 0 && n <= max);
    return n;
  }

  // A merge can raise the level and hence the allowance. Carry the original
  // first-slot deadline as well as the individual rolling attempt times.
  function deadline(s) {
    return rules.remaining(s) ? 0 : rules.availability(s).first;
  }

  async function encode() {
    const chapters = layout.map(([key, size]) => {
      const s = read(key);
      if (!s) return null;
      const scores = Array.from({length: size}, (_, i) => {
        const points = s.completed?.[i];
        return points === undefined ? "-" : number(points, 30).toString(36);
      }).join("");
      return [s.current || 0, Number(!!s.finished), scores];
    });
    const p = read(practiceKey) || rules.initial();
    rules.advance(p, Date.now());
    const data = [chapters, p.start, p.level, p.xp, p.hits.map(id => tasks.indexOf(id)),
      p.attempts.map(a => [tasks.indexOf(a.id), a.time - p.start, Number(a.failed)]), deadline(p)];
    const stream = new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream("deflate"));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    const payload = btoa(String.fromCharCode(...bytes));
    const parts = payload.match(/.{1,760}/g);
    check(parts.length <= 16);
    return parts.map((part, i) => [prefix + checksum(payload), parts.length, i, part].join(":"));
  }

  // Bound decompression before parsing any data from a camera or image.
  async function decode(payload) {
    const bytes = Uint8Array.from(atob(payload), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
    const reader = stream.getReader();
    let json = "";
    for (;;) {
      const {value, done} = await reader.read();
      if (done) break;
      if (json.length + value.length > 32768) {
        await reader.cancel();
        throw new Error("Oversized progress");
      }
      json += new TextDecoder().decode(value);
    }
    const [chapters, start, level, xp, hits, attempts, until = 0] = JSON.parse(json);
    check(Array.isArray(chapters) && chapters.length === layout.length);
    chapters.forEach((entry, i) => {
      if (entry === null) return;
      const size = layout[i][1];
      check(Array.isArray(entry) && entry.length === 3);
      number(entry[0], size - 1);
      number(entry[1], 1);
      check(typeof entry[2] === "string" && entry[2].length === size && /^[-0-9a-u]+$/.test(entry[2]));
    });
    check(level >= 1 && number(level, 4) && (level < 4 || xp === 0));
    number(xp, rules.span - 1);
    check(Array.isArray(hits) && new Set(hits).size === hits.length && Array.isArray(attempts));
    if (start === null) check(!hits.length && !attempts.length && level === 1 && !xp);
    else number(start, Date.now() + 300000);
    const task = i => tasks[number(i, tasks.length - 1)];
    const practice = {start, level, xp, hits: hits.map(task), attempts: attempts.map(row => {
      check(Array.isArray(row) && row.length === 3);
      const [i, offset, failed] = row;
      check(Number.isInteger(offset) && Math.abs(offset) <= 86400000);
      return {id: task(i), time: number(start + offset, Date.now() + 300000), failed: !!number(failed, 1)};
    })};
    if (until) {
      check(attempts.length && until <= Math.max(...practice.attempts.map(a => a.time)) + 86400000);
      practice.blockedUntil = number(until, Date.now() + 86400000 + 300000);
    }
    return {chapters, practice};
  }

  function receiver() {
    let group, parts;
    return async text => {
      check(text.startsWith(prefix));
      const match = /^([a-z0-9]{1,7}):(\d{1,2}):(\d{1,2}):([a-zA-Z0-9+/=]{1,760})$/.exec(text.slice(prefix.length));
      check(match);
      const [, hash, count, index, part] = match;
      check(+count > 0 && +count <= 16 && +index < +count);
      if (group !== hash) {
        group = hash;
        parts = Array(+count).fill("");
      }
      check(parts.length === +count);
      parts[+index] = part;
      const fraction = parts.filter(Boolean).length / parts.length;
      if (fraction < 1) return {fraction};
      const payload = parts.join("");
      check(checksum(payload) === hash);
      return {fraction, data: await decode(payload)};
    };
  }

  function mergePractice(a, b) {
    const now = Date.now();
    rules.advance(a, now);
    rules.advance(b, now);
    if (a.start === null) return b;
    if (b.start === null) return a;
    // Keep the higher active level/XP. The same daily cycle can earn
    // additional credit for distinct tasks solved on the other device.
    const score = s => s.level * rules.span + s.xp;
    const best = score(b) > score(a) ? b : a;
    // A stale scan must not move an active daily deadline into the future.
    const start = a.attempts.length && b.attempts.length ? Math.min(a.start, b.start)
      : b.attempts.length ? b.start : a.start;
    const hits = [...new Set([a, b].flatMap(s => s.start === start ? s.hits :
      s.attempts.filter(t => !t.failed && t.time >= start).map(t => t.id)))];
    const extra = a.start === b.start ? hits.length - best.hits.length : 0;
    const total = Math.min(4 * rules.span, score(best) + extra);
    const attempts = new Map();
    for (const state of [a, b]) {
      // Preserve multiple failures even when the clock rounds to the same millisecond.
      const counts = new Map();
      for (const t of state.attempts) {
        const event = t.id + ":" + t.time;
        counts.set(event, (counts.get(event) || 0) + 1);
        const key = t.failed ? event + ":" + counts.get(event) : t.id;
        if (!attempts.has(key) || attempts.get(key).time < t.time) attempts.set(key, t);
      }
    }
    const merged = {start, hits, level: Math.floor(total / rules.span), xp: total % rules.span,
      attempts: [...attempts.values()].sort((x, y) => x.time - y.time)};
    const until = Math.max(deadline(a), deadline(b));
    if (until) merged.blockedUntil = until;
    return merged;
  }

  function apply({chapters, practice}) {
    const updates = new Map();
    chapters.forEach((entry, i) => {
      if (!entry) return;
      const [current, finished, scores] = entry;
      const key = layout[i][0];
      const s = read(key) || {};
      s.completed ??= {};
      for (const [j, char] of [...scores].entries()) {
        if (char !== "-") s.completed[j] = Math.max(s.completed[j] ?? 0, parseInt(char, 36));
      }
      s.xp = Object.values(s.completed).reduce((sum, n) => sum + n, 0);
      s.current = current;
      s.finished = !!finished;
      updates.set(key, JSON.stringify(s));
    });
    updates.set(practiceKey, JSON.stringify(mergePractice(read(practiceKey) || rules.initial(), practice)));
    const previous = new Map();
    try {
      for (const [key, value] of updates) {
        const old = storage.getItem(key);
        storage.setItem(key, value);
        previous.set(key, old);
      }
    } catch (error) {
      for (const [key, old] of previous) {
        if (old === null) storage.removeItem(key);
        else storage.setItem(key, old);
      }
      throw error;
    }
  }
  return {encode, receiver, apply};
}

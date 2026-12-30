const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const qr = require("../template/vendor/qrcode.js");
const scan = require("../template/vendor/jsQR.js");
const {progressTransfer, chapterStats} = vm.runInThisContext(
  ["counts", "progression", "transfer"].map(name =>
    fs.readFileSync("template/js/" + name + ".js", "utf8")).join("\n") +
    "\n;({progressTransfer, chapterStats})"
);
const key = "familiarizer:practice:v1";
function device(initial = {}) {
  const data = structuredClone(initial);
  const storage = {
    getItem: k => JSON.stringify(data[k]) ?? null,
    setItem: (k, v) => { data[k] = JSON.parse(v); },
    removeItem: k => { delete data[k]; }
  };
  return {data, storage, ...progressTransfer(chapterStats, id => chapterStats[id].key || id, storage)};
}

function roundTrip(text) {
  const code = qr(0, "M");
  code.addData(text);
  code.make();
  const n = code.getModuleCount();
  const size = (n + 8) * 4;
  const pixels = new Uint8ClampedArray(size * size * 4).fill(255);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!code.isDark(y, x)) continue;
    for (let i = 0; i < 4; i++) {
      const start = (((y + 4) * 4 + i) * size + (x + 4) * 4) * 4;
      pixels.fill(0, start, start + 16);
    }
  }
  return scan(pixels, size, size).data;
}

test("QR merges points and position, keeps answers private and local drafts intact", async () => {
  const sample = {current: 4, completed: {0: 0, 1: 15}, records: ["private"], states: {text: "private"}};
  const frames = await device({sample}).encode();
  assert.deepEqual(frames, await device({sample: {current: 4, completed: sample.completed}}).encode());
  const b = device({sample: {completed: {2: 10}, states: {text: "local"}}});
  const {data} = await b.receiver()(roundTrip(frames[0]));
  b.apply(data);
  b.apply(data);
  assert.deepEqual(b.data.sample, {current: 4, completed: {0: 0, 1: 15, 2: 10},
    states: {text: "local"}, xp: 25, finished: false});
});

test("same-cycle practice merges once, including independent failures", async () => {
  const start = Date.now() - 100;
  const activity = i => ({level: 1, start, xp: 1, hits: ["sample/" + i],
    attempts: [{id: "sample/" + i, failed: false, time: start + i},
      {id: "sample/0", failed: true, time: start + i}]});
  const a = device({[key]: activity(1)}), b = device({[key]: activity(2)});
  a.data[key].attempts.push({...a.data[key].attempts[1]});
  const {data} = await b.receiver()((await a.encode())[0]);
  b.apply(data);
  b.apply(data);
  assert.equal(b.data[key].xp, 2);
  assert.equal(b.data[key].attempts.length, 5);
  assert.equal(b.data[key].hits.length, 2);
});

test("large transfers scan in any order and reject damaged codes", async () => {
  const start = Date.now() - 8640000;
  const attempts = Array.from({length: 134}, (_, i) => ({
    id: "sample/" + (i % 19), time: start + i * 61817, failed: true
  }));
  const a = device({[key]: {start, level: 4, xp: 0, hits: [], attempts}});
  const frames = await a.encode();
  assert.ok(frames.length > 1);
  const b = device(), receive = b.receiver();
  await assert.rejects(receive("unrelated"));
  await assert.rejects(receive(frames[0].replace("FAM1", "FAM2")));
  let result;
  for (const frame of frames.reverse()) result = await receive(roundTrip(frame));
  b.apply(result.data);
  assert.deepEqual(b.data[key], {...a.data[key], blockedUntil: attempts[67].time + 86400000});
});

test("a failed write rolls back earlier chapters", async () => {
  const b = device();
  const {data} = await b.receiver()((await device({sample: {completed: {1: 10}}}).encode())[0]);
  const write = b.storage.setItem;
  b.storage.setItem = (k, v) => {
    if (k === key) throw new Error("quota");
    write(k, v);
  };
  assert.throws(() => b.apply(data), /quota/);
  assert.deepEqual(b.data, {});
});

const day = 86400000;
const rules = progression(694 / 31);
function locked(start, level) {
  return {start, level, xp: 0, hits: [], attempts: Array.from({length: rules.limit(level)}, (_, i) =>
    ({id: "sample/0", time: start + 1000 + i, failed: true}))};
}
async function send(source, target) {
  const receive = target.receiver();
  for (const frame of await source.encode()) {
    const {data} = await receive(frame);
    if (data) target.apply(data);
  }
}

test("a higher allowance cannot clear a lock in either direction or on a second transfer", async () => {
  const start = Date.now() - 3600000;
  const low = locked(start, 1);
  const high = {...rules.initial(), level: 4, start};
  for (const [a, b] of [[low, high], [high, low]]) {
    const target = device({[key]: b});
    await send(device({[key]: a}), target);
    const copy = device();
    await send(target, copy);
    const s = copy.data[key];
    assert.equal(s.level, 4);
    assert.equal(rules.remaining(s), 0);
    const first = start + day + 1000;
    assert.equal(rules.availability(s).first, first);
    assert.equal(rules.attempt(s, "sample/1", true, first - 1), false);
    assert.equal(rules.attempt(s, "sample/1", true, first), true);
  }
});

test("week-old scans expire attempts and apply missed days, including on replay", async t => {
  const start = Date.now() - 3600000;
  t.mock.method(Date, "now", () => start + 3600000);
  const frames = await device({[key]: locked(start, 3)}).encode();
  const target = device();
  async function replay() {
    const receive = target.receiver();
    for (const frame of frames) {
      const {data} = await receive(frame);
      if (data) target.apply(data);
    }
  }
  await replay();
  await replay();
  assert.equal(target.data[key].attempts.length, rules.limit(3));
  assert.equal(rules.remaining(target.data[key]), 0);
  Date.now.mock.mockImplementation(() => start + 7 * day + 3600000);
  await replay();
  assert.equal(target.data[key].level, 1);
  assert.equal(target.data[key].xp, 0);
  assert.equal(target.data[key].attempts.length, 0);
  assert.equal(rules.remaining(target.data[key]), rules.limit(1));
});

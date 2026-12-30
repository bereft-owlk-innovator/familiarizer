const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const {progression, medal} = vm.runInNewContext(
  fs.readFileSync("template/js/progression.js", "utf8") + "\n({progression, medal})"
);
const day = 86400000;
const rules = progression(694 / 31);

test("round the minimum up and each maximum down", () => {
  assert.equal(rules.goal, 23);
  assert.deepEqual([1,2,3,4].map(rules.limit), [33,50,67,134]);
});

test("each failure uses a slot, repeated successes earn one hit per window", () => {
  const s = rules.initial();
  assert.equal(rules.attempt(s, "a/0", false, 0), false);
  assert.equal(rules.attempt(s, "a/0", true, 1), true);
  assert.equal(rules.attempt(s, "a/0", true, 2), false);
  assert.equal(s.attempts.length, 2);
  assert.equal(s.xp, 1);
  rules.advance(s, day);
  assert.equal(s.xp, 0);
  assert.equal(s.attempts.length, 1);
  rules.advance(s, day + 1);
  assert.equal(s.attempts.length, 0);
  assert.equal(rules.attempt(s, "a/0", true, day + 1), true);
});

test("rolling cap blocks submissions until the first expiration", () => {
  const s = rules.initial();
  for (let i = 0; i < 33; i++) rules.attempt(s, i, false, i);
  assert.equal(rules.attempt(s, 33, true, day - 1), false);
  assert.equal(s.attempts.length, 33);
  assert.equal(rules.availability(s).first, day);
  assert.equal(rules.availability(s).half, day + 16);
  assert.equal(rules.attempt(s, 33, true, day), true);
  assert.equal(s.attempts.length, 33);
});

test("three successful days per level, max four, one loss per missed day", () => {
  const s = rules.initial();
  for (let d = 0; d < 12; d++) {
    for (let i = 0; i < rules.goal; i++) rules.attempt(s, i, true, d * day);
    assert.equal(s.level, Math.min(4, 1 + Math.floor((d + 1) / 3)));
  }
  rules.advance(s, 14 * day);
  assert.equal(s.level, 2);
  for (let i = 0; i < rules.goal; i++) rules.attempt(s, i, true, 14 * day);
  rules.advance(s, 15 * day);
  assert.equal(s.xp, rules.goal);
  rules.advance(s, 16 * day);
  assert.equal(s.level, 1);
  assert.equal(s.xp, 0);
});

test("the last slot can level up without locking", () => {
  const s = rules.initial();
  s.xp = rules.span - 1;
  for (let i = 0; i < 33; i++) rules.attempt(s, i, i === 32, i);
  assert.equal(s.level, 2);
  assert.equal(s.xp, 0);
  assert.equal(rules.limit(s.level) - s.attempts.length, 17);
});

test("unlock estimates account for a level loss before attempts expire", () => {
  const s = rules.initial();
  s.level = 2;
  s.start = 0;
  for (let i = 0; i < 50; i++) rules.attempt(s, i, false, i + 1);
  assert.equal(rules.availability(s).first, day + 18);
  assert.equal(rules.availability(s).half, day + 34);
});

test("strict medal cutoffs", () => {
  assert.deepEqual([60,61,80,81,100].map(n => medal(n,100)), ["","🥉","🥉","🥈","🥇"]);
});

test("repeated mistakes on one task can lock the site and expire separately", () => {
  const s = rules.initial();
  for (let i = 0; i < 33; i++) rules.attempt(s, "same", false, i);
  assert.equal(s.attempts.length, 33);
  assert.equal(rules.attempt(s, "same", true, 34), false);
  assert.equal(s.hits.length, 0);
  assert.equal(rules.availability(s).half, day + 16);
  assert.equal(rules.attempt(s, "same", true, day), true);
  assert.equal(s.attempts.length, 33);
  assert.equal(s.xp, 1);
});

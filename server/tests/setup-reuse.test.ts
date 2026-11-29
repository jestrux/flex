import { setupShared, setupStep, writesOver } from "../setup-reuse.mts";
import assert from "node:assert/strict";
// run: cd pipeline && npx tsx ../server/tests/setup-reuse.test.ts
const ttl = 600_000, now = 1_000_000_000;
const step = (o: Partial<Parameters<typeof setupStep>[0]>) => setupStep({ writes: false, bg: false, ttl, now, ...o });

// a frame that reads: a result within ttl is reused (another view, another signal), an old one run again
assert.equal(step({}), "run");
assert.equal(step({ done: { at: now - 1000 } }), "reuse");
assert.equal(step({ done: { at: now - ttl - 1 } }), "run");
assert.equal(step({ done: { at: now - 1000 }, bg: true, asked: true }), "reuse");
// its failure: said again for 15 s live, for ttl in the background (a check's captures are background ones)
assert.equal(step({ failed: { at: now - 10_000 } }), "failed");
assert.equal(step({ failed: { at: now - 20_000 } }), "run");
assert.equal(step({ failed: { at: now - 20_000 }, bg: true }), "failed");
assert.equal(step({ failed: { at: now - 20_000 }, bg: true, asked: true }), "failed");
assert.equal(step({ failed: { at: now - ttl - 1 }, bg: true }), "run");

// a frame that writes: never another view's result, however fresh
assert.equal(step({ writes: true, done: { at: now - 1 } }), "run");
assert.equal(step({ writes: true, done: { at: now - 1 }, bg: true }), "run");
assert.equal(step({ writes: true, done: { at: now - 1 }, bg: true, asked: true }), "run");
// its failure: each capture a check asks for is its own try; live, a reload tries again; only an idle board's
// background says it again (a failing command that writes not run over and over)
assert.equal(step({ writes: true, failed: { at: now - 1 } }), "run");
assert.equal(step({ writes: true, failed: { at: now - 1 }, bg: true, asked: true }), "run");
assert.equal(step({ writes: true, failed: { at: now - 1 }, bg: true }), "failed");
assert.equal(step({ writes: true, failed: { at: now - ttl - 1 }, bg: true }), "run");

// a run is shared (joined while it runs, its result kept) only by frames that read
assert.equal(setupShared(false), true);
assert.equal(setupShared(true), false);

// "writes" merges down: a level that says it wins, one that doesn't inherits
assert.equal(writesOver({}, false), false);
assert.equal(writesOver({ writes: true }, false), true);
assert.equal(writesOver({}, true), true);
assert.equal(writesOver({ writes: false }, true), false);
assert.equal(writesOver({ writes: "yes" }, false), false);
assert.equal(writesOver(null, true), true);
assert.equal(writesOver(undefined, false), false);
console.log("setup-reuse ok");

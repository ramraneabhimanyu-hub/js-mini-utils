import test from "node:test";
import assert from "node:assert/strict";
import { createEmitter } from "../src/eventEmitter.mjs";

test("createEmitter supports on, emit, and unsubscribe", () => {
  const emitter = createEmitter();
  const received = [];
  const unsub = emitter.on("tick", (v) => received.push(v));

  assert.equal(emitter.emit("tick", 1), true);
  assert.equal(emitter.emit("tick", 2), true);
  assert.equal(emitter.listenerCount("tick"), 1);

  unsub();
  assert.equal(emitter.emit("tick", 3), false);
  assert.equal(emitter.listenerCount("tick"), 0);
  assert.deepEqual(received, [1, 2]);
});

test("createEmitter once fires handler only once", () => {
  const emitter = createEmitter();
  const received = [];
  emitter.once("ready", (v) => received.push(v));

  emitter.emit("ready", "go");
  emitter.emit("ready", "again");

  assert.deepEqual(received, ["go"]);
  assert.equal(emitter.listenerCount("ready"), 0);
});

test("createEmitter removeAllListeners clears events", () => {
  const emitter = createEmitter();
  emitter.on("a", () => {});
  emitter.on("b", () => {});

  emitter.removeAllListeners("a");
  assert.equal(emitter.listenerCount("a"), 0);
  assert.equal(emitter.listenerCount("b"), 1);

  emitter.removeAllListeners();
  assert.equal(emitter.listenerCount("b"), 0);
});
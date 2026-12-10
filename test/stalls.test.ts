import { test } from "node:test";
import assert from "node:assert/strict";
import { book, release } from "../src/stalls.ts";

test("a vendor can book a free stall", () => {
  const next = book([], "A1", "sub-1", "Nimal", "kola kenda");
  assert.equal(next.length, 1);
  assert.equal(next[0].stallId, "A1");
});

test("a taken stall cannot be booked again", () => {
  const one = book([], "A1", "sub-1", "Nimal", "x");
  assert.throws(() => book(one, "A1", "sub-2", "Kamala", "y"), /already taken/);
});

test("each ThunderID user gets one stall", () => {
  const one = book([], "A1", "sub-1", "Nimal", "x");
  assert.throws(() => book(one, "B2", "sub-1", "Nimal", "y"), /already have a stall/);
});

test("release frees only your own stall", () => {
  let b = book([], "A1", "sub-1", "Nimal", "x");
  b = book(b, "A2", "sub-2", "Kamala", "y");
  b = release(b, "sub-1");
  assert.deepEqual(b.map((x) => x.stallId), ["A2"]);
});

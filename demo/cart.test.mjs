import { test } from "node:test";
import assert from "node:assert/strict";
import { applyDiscount } from "./cart.mjs";

test("applies a 10% discount", () => {
  assert.equal(applyDiscount(20, 10), 18);
});

test("rejects a negative or over-100 discount", () => {
  assert.throws(() => applyDiscount(20, -1), RangeError);
  assert.throws(() => applyDiscount(20, 101), RangeError);
});

test("keeps the total with no discount", () => {
  assert.equal(applyDiscount(19.99, 0), 19.99);
});

test("rounds the discounted total to cents", () => {
  assert.equal(applyDiscount(19.99, 10), 17.99);
});

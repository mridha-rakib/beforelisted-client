import assert from "node:assert/strict";
import { test } from "node:test";

import { scopeAfterMatch } from "../lib/scope";

test("a successful match displays Upcoming (M) for an All Market request", () => {
  assert.equal(scopeAfterMatch("All Market"), "Upcoming (M)");
  assert.equal(scopeAfterMatch("Upcoming (M)"), "Upcoming (M)");
  assert.equal(scopeAfterMatch("Upcoming"), "Upcoming");
});

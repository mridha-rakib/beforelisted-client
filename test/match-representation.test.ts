import assert from "node:assert/strict";
import { test } from "node:test";

import { disallowOwnerRepresentation } from "../lib/match-representation";

test("All Market disables owner representation even when displayed as Upcoming (M)", () => {
  assert.equal(disallowOwnerRepresentation("All Market", "Upcoming (M)"), true);
  assert.equal(disallowOwnerRepresentation("All Market", "All Market"), true);
});

test("Upcoming requests retain owner representation, including matched display", () => {
  assert.equal(disallowOwnerRepresentation("Upcoming", "Upcoming (M)"), false);
  assert.equal(disallowOwnerRepresentation("Upcoming", "Upcoming"), false);
});

test("an old API with ambiguous matched scope fails closed", () => {
  assert.equal(disallowOwnerRepresentation(undefined, "Upcoming (M)"), true);
  assert.equal(disallowOwnerRepresentation(undefined, "Upcoming"), false);
});

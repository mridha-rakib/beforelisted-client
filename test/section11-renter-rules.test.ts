import assert from "node:assert/strict";
import { test } from "node:test";
import { isValidRenterRegistrationName } from "../lib/registrationName";
import { isValidRegistrationPhone } from "../lib/registrationPhone";
import { disallowOwnerRepresentation } from "../lib/match-representation";
import { safeCategoryIconUrl, categoryDefaultIcon } from "../lib/moving-discount-icons";

test("registration business rules accept multipart names and reject absent contact data", () => {
  assert.equal(isValidRenterRegistrationName("Alex van der Example"), true);
  assert.equal(isValidRenterRegistrationName("Alex"), false);
  assert.equal(isValidRegistrationPhone(""), false);
});

test("agent representation follows stored scope rather than its display label", () => {
  assert.equal(disallowOwnerRepresentation("All Market", "Upcoming (M)"), true);
  assert.equal(disallowOwnerRepresentation("Upcoming", "Upcoming (M)"), false);
});

test("category defaults remain available when an unsafe image URL is rejected", () => {
  assert.equal(safeCategoryIconUrl("javascript:alert(1)"), null);
  assert.equal(categoryDefaultIcon("Internet & TV"), "wifi");
});

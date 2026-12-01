import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("renter signup keeps validation, Buyer Interest and Section 8 copy", () => {
  const source = readFileSync("app/(auth)/signup/SignupForm.tsx", "utf8");
  for (const text of ["isValidRenterRegistrationName", "isValidRegistrationPhone", "buyerSpecialistNeeded", "Takes Less Than 2 Minutes To Complete", "<strong>Upcoming Sales</strong>"]) assert.ok(source.includes(text));
});

test("request submission retains Buyer Interest and confirmation dialog", () => {
  const source = readFileSync("app/(site)/Request-Submlsslon-Page/page.tsx", "utf8");
  assert.ok(source.includes("buyerSpecialistNeeded"));
  assert.ok(source.includes("SuccessModal"));
  assert.ok(source.includes("<strong>Upcoming Sales</strong>"));
});

test("dashboard retains direct renter search and owner-representation rule without All Market notes", () => {
  const source = readFileSync("app/agent/dashboard/page.tsx", "utf8");
  for (const text of ["directRenters: showOwnReferrals", "disallowOwnerRepresentation"]) assert.ok(source.includes(text));
  for (const text of ["ShareNotesDialog", "shareEventId"]) assert.ok(!source.includes(text));
});

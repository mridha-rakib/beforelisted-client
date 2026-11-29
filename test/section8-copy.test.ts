import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("renter-facing copy and checkbox bindings remain present", () => {
  const signup = readFileSync("app/(auth)/signup/SignupForm.tsx", "utf8");
  const request = readFileSync("app/(site)/Request-Submlsslon-Page/page.tsx", "utf8");
  const discounts = readFileSync("app/renter/moving-discounts/page.tsx", "utf8");
  assert.match(signup, /Takes Less Than 2 Minutes To Complete/);
  assert.match(discounts, /Your BeforeListed perks: discount codes to save on your move\./);
  for (const source of [signup, request]) {
    assert.match(source, /I would like to know more about <strong>Upcoming Sales<\/strong> service\./);
    assert.match(source, /setBuyerSpecialistNeeded\(checked\)/);
    assert.match(source, /setPurchaseTimeline\(""\)/);
  }
});

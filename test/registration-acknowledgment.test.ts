import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isRegistrationAcknowledgmentMissing,
  REGISTRATION_ACKNOWLEDGMENT_REQUIRED_MESSAGE,
} from "../lib/registrationAcknowledgment";

test("registered agents must explicitly acknowledge their own renter before matching", () => {
  for (const confirmed of [false, undefined, null]) {
    assert.equal(isRegistrationAcknowledgmentMissing(true, confirmed), true);
  }
  assert.equal(isRegistrationAcknowledgmentMissing(true, true), false);
});

test("other matching agents are not blocked by the registered-agent checkbox", () => {
  assert.equal(isRegistrationAcknowledgmentMissing(false, false), false);
  assert.equal(isRegistrationAcknowledgmentMissing(false, undefined), false);
});

test("the blocking message directs agents to the required dashboard checkbox", () => {
  assert.equal(
    REGISTRATION_ACKNOWLEDGMENT_REQUIRED_MESSAGE,
    "Please confirm the renter has signed the registration by checking the acknowledgment box in the Renter Requests tab of your dashboard before matching.",
  );
});

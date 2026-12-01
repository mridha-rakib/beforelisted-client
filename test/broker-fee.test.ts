import assert from "node:assert/strict";
import { test } from "node:test";

import { BROKER_FEE_OPTIONS, isBrokerFeeSelectionMissing } from "../lib/brokerFee";

test("a broker fee must be selected before confirming any match", () => {
  for (const value of [undefined, null, "", "   "]) {
    assert.equal(isBrokerFeeSelectionMissing(value), true);
  }
  for (const value of BROKER_FEE_OPTIONS) {
    assert.equal(isBrokerFeeSelectionMissing(value), false);
  }
});

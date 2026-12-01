// NOT EXECUTED. Synthetic view-state fixtures; no production request records.
import assert from "node:assert/strict";
import test from "node:test";
import { dashboardScopeDisplay } from "../lib/dashboard-scope-display";

test("Requests displays the server-derived matched scope without rewriting raw scope", () => {
  const request = Object.freeze({ scopeLabel: "All Market", matchScopeLabel: "Upcoming (M)" });
  assert.equal(dashboardScopeDisplay(request, false), "Upcoming (M)");
  assert.equal(request.scopeLabel, "All Market");
});
test("Find Matches retains raw scope despite a matched-scope label", () => {
  assert.equal(dashboardScopeDisplay({ scopeLabel: "All Market", matchScopeLabel: "Upcoming (M)" }, true), "All Market");
});
test("Requests respects viewer-specific Upcoming and owner-only All Market server results", () => {
  assert.equal(dashboardScopeDisplay({ scopeLabel: "All Market", matchScopeLabel: "Upcoming" }, false), "Upcoming");
  assert.equal(dashboardScopeDisplay({ scopeLabel: "All Market", matchScopeLabel: "All Market" }, false), "All Market");
});
test("missing server presentation uses current scope without guessing a match", () => {
  assert.equal(dashboardScopeDisplay({ scopeLabel: "All Market" }, false), "All Market");
  assert.equal(dashboardScopeDisplay({ scopeLabel: "Upcoming", matchScopeLabel: "" }, false), "Upcoming");
});

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

// Section 10 (All Market Agent Notes) was removed from this release at the
// client's request; it is preserved on archive/phase-10-section-10-agent-notes.

test("the share notes modal is not part of this release", () => {
  assert.equal(existsSync("components/agent/ShareNotesDialog.tsx"), false);
});

test("both agent lists share every scope through the ordinary toggle without notes", () => {
  for (const path of ["app/agent/dashboard/page.tsx", "app/agent/matches/page.tsx"]) {
    const source = readFileSync(path, "utf8");
    assert.match(source, /\/pre-market\/\$\{apiRequestId\}\/toggle-share`/);
    assert.match(source, /onClick=\{\(\) => handleToggleShare\(req\)\}/);
    for (const removed of ["ShareNotesDialog", "setShareNotesTarget", "shareEventId", "Share Notes About the Renter", "Agent Notes"]) {
      assert.ok(!source.includes(removed), `${path} still contains ${removed}`);
    }
  }
});

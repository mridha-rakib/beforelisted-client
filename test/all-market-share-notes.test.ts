import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("share dialog starts empty, is bounded, and Cancel cannot call Share", () => {
  const dialog = readFileSync("components/agent/ShareNotesDialog.tsx", "utf8");
  assert.match(dialog, /useState\(""\)/);
  assert.match(dialog, /maxLength=\{350\}/);
  assert.match(dialog, /notes\.length\} \/ 350/);
  assert.match(dialog, /onClick=\{onCancel\}/);
  assert.match(dialog, /Share Notes About the Renter/);
});

test("both agent lists open the modal only for private All Market shares", () => {
  for (const path of ["app/agent/dashboard/page.tsx", "app/agent/matches/page.tsx"]) {
    const source = readFileSync(path, "utf8");
    assert.match(source, /request\.isPrivateVisibility && \(request\.raw\?\.persistedScope \?\? request\.raw\?\.scope\) === "All Market"/);
    assert.match(source, /setShareNotesTarget\(request\)/);
    assert.match(source, /onCancel=\{\(\) => setShareNotesTarget\(null\)\}/);
    assert.match(source, /shareEventId: share\.eventId, notes: share\.notes/);
  }
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { categoryDefaultIcon, safeCategoryIconUrl } from "../lib/moving-discount-icons";

test("existing categories have appropriate defaults and other categories retain a fallback", () => {
  assert.equal(categoryDefaultIcon("Moving Companies"), "truck");
  assert.equal(categoryDefaultIcon(" Internet & TV "), "wifi");
  assert.equal(categoryDefaultIcon("Other"), "tag");
});

test("only HTTP(S) category image URLs are accepted", () => {
  assert.equal(safeCategoryIconUrl("https://storage.example/icon.png"), "https://storage.example/icon.png");
  assert.equal(safeCategoryIconUrl("javascript:alert(1)"), null);
  assert.equal(safeCategoryIconUrl("data:image/svg+xml,<svg/>"), null);
  assert.equal(safeCategoryIconUrl(undefined), null);
});

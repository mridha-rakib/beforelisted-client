import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { loadBuyerPreferences, restoreBuyerPreferences } from "../lib/buyerPreferences";

const originalFetch = globalThis.fetch;
const signal = () => new AbortController().signal;
afterEach(() => { globalThis.fetch = originalFetch; });

test("loads the latest saved buying preferences without browser caching", async () => {
  const controller = new AbortController();
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://api.example.invalid/renter/profile");
    assert.equal(options?.cache, "no-store");
    assert.equal(options?.signal, controller.signal);
    return Response.json({ data: { questionnaire: {
      buyerSpecialistNeeded: true, purchaseTimeline: " 12+ months ",
    } } });
  };
  assert.deepEqual(await loadBuyerPreferences("https://api.example.invalid", "fixture", controller.signal), {
    buyerSpecialistNeeded: true, purchaseTimeline: "12+ months",
  });
});

test("keeps an explicitly unchecked preference unchecked", async () => {
  globalThis.fetch = async () => Response.json({ data: { questionnaire: {
    buyerSpecialistNeeded: false, purchaseTimeline: "0–3 months",
  } } });
  assert.deepEqual(await loadBuyerPreferences("", "fixture", signal()), {
    buyerSpecialistNeeded: false, purchaseTimeline: "",
  });
});

test("a valid profile without saved answers starts unchecked", async () => {
  globalThis.fetch = async () => Response.json({ data: { userId: "renter-1" } });
  assert.deepEqual(await loadBuyerPreferences("", "fixture", signal()), {
    buyerSpecialistNeeded: false, purchaseTimeline: "",
  });
});

test("HTTP failures cannot turn into unchecked defaults", async () => {
  globalThis.fetch = async () => Response.json({ data: {} }, { status: 500 });
  await assert.rejects(loadBuyerPreferences("", "fixture", signal()), /Could not load/);
});

test("application errors and missing profiles cannot turn into unchecked defaults", async () => {
  for (const data of [{ success: false, data: {} }, { success: true }]) {
    globalThis.fetch = async () => Response.json(data);
    await assert.rejects(loadBuyerPreferences("", "fixture", signal()), /Could not load/);
  }
});

test("network errors and cancelled profile loads propagate to the form", async () => {
  for (const error of [new Error("offline"), new DOMException("Cancelled", "AbortError")]) {
    globalThis.fetch = async () => { throw error; };
    await assert.rejects(loadBuyerPreferences("", "fixture", signal()), value => value === error);
  }
});

test("a profile response arriving after a user edit cannot restore the old timeline", async () => {
  let respond!: (response: Response) => void;
  globalThis.fetch = () => new Promise<Response>((resolve) => { respond = resolve; });
  let edited = false;
  let timeline = "0–3 months";
  const pending = restoreBuyerPreferences("", "fixture", signal(), {
    isEdited: () => edited,
    onRestore: (preferences) => { timeline = preferences.purchaseTimeline; },
  });
  edited = true;
  timeline = "12+ months";
  respond(Response.json({ data: { questionnaire: {
    buyerSpecialistNeeded: true, purchaseTimeline: "0–3 months",
  } } }));
  await pending;
  assert.equal(timeline, "12+ months");
});

test("a cancelled form ignores its profile response even if fetch completes", async () => {
  let respond!: (response: Response) => void;
  globalThis.fetch = () => new Promise<Response>((resolve) => { respond = resolve; });
  const controller = new AbortController();
  let restored = false;
  const pending = restoreBuyerPreferences("", "fixture", controller.signal, {
    isEdited: () => false,
    onRestore: () => { restored = true; },
  });
  controller.abort();
  respond(Response.json({ data: { questionnaire: {
    buyerSpecialistNeeded: true, purchaseTimeline: "0–3 months",
  } } }));
  await pending;
  assert.equal(restored, false);
});

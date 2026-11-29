import assert from "node:assert/strict";
import { test } from "node:test";
import { loadNotifications } from "../lib/notifications";

test("notification loading preserves authentication, errors, and cancellation", async (t) => {
  const originalFetch = globalThis.fetch;
  try {
    await t.test("loads the list and unread count with the session and abort signal", async () => {
      const controller = new AbortController();
      const requests: string[] = [];
      globalThis.fetch = async (input, options) => {
        requests.push(String(input));
        assert.equal(options?.signal, controller.signal);
        assert.equal((options?.headers as Record<string, string>).Authorization, "Bearer test-session");
        const data = String(input).endsWith("/unread-count")
          ? { unreadCount: 2 }
          : { notifications: [{ _id: "notification-1", title: "Match", message: "A match is available." }] };
        return Response.json({ success: true, data });
      };
      const result = await loadNotifications("test-session", controller.signal);
      assert.equal(result.notifications[0]._id, "notification-1");
      assert.equal(result.unreadCount, 2);
      assert.equal(requests.length, 2);
    });
    await t.test("rejects list HTTP failures and unread-count application errors", async () => {
      for (const failingEndpoint of ["/user", "/unread-count"]) {
        globalThis.fetch = async (input) => String(input).endsWith(failingEndpoint)
          ? Response.json({ success: false, message: "Please sign in again." }, { status: failingEndpoint === "/user" ? 401 : 200 })
          : Response.json({ success: true, data: {} });
        await assert.rejects(loadNotifications(null, new AbortController().signal), /Please sign in again/);
      }
    });
    await t.test("propagates cancellation and network failures", async () => {
      for (const failure of [new DOMException("Aborted", "AbortError"), new Error("Offline")]) {
        globalThis.fetch = async () => { throw failure; };
        await assert.rejects(loadNotifications(null, new AbortController().signal), (error) => error === failure);
      }
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

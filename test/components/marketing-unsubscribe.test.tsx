import { expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import MarketingUnsubscribePage from "../../app/marketing/unsubscribe/page";

const api = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@/lib/apiClient", () => ({ API_BASE_URL: "https://api.example", apiFetch: api.request }));

it("posts the opaque fragment token without a session and shows approved confirmation", async () => {
  window.history.replaceState(null, "", "/marketing/unsubscribe#token=synthetic-opaque-token");
  api.request.mockResolvedValue({ ok: true });
  render(<MarketingUnsubscribePage />);
  const confirm = await screen.findByRole("button", { name: "Confirm unsubscribe" });
  expect(api.request).not.toHaveBeenCalled();
  fireEvent.click(confirm);
  expect(await screen.findByRole("heading", { name: "You've been unsubscribed" })).toBeTruthy();
  expect(api.request).toHaveBeenCalledWith("https://api.example/renter/marketing/unsubscribe", expect.objectContaining({ method: "POST", credentials: "omit", body: JSON.stringify({ token: "synthetic-opaque-token" }) }));
  expect(window.location.hash).toBe("");
  expect(screen.getByText(/You'll still receive emails about your account/)).toBeTruthy();
});

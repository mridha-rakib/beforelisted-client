// Regression coverage for browser-QA finding D-01: renter registration is
// referral-only, so /signup/renter without a referral code must explain that
// instead of letting the renter submit into a raw API validation error.
import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SignupForm, { RENTER_REFERRAL_REQUIRED_MESSAGE } from "../../app/(auth)/signup/SignupForm";

const referral = vi.hoisted(() => ({ code: null as string | null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/hooks/useReferralCode", () => ({ useReferralCode: () => referral.code }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/link", () => ({ default: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));

afterEach(() => {
  referral.code = null;
});

function fillValidRenter(container: HTMLElement) {
  fireEvent.change(screen.getByPlaceholderText("Name"), { target: { value: "Riley Example" } });
  fireEvent.change(container.querySelector("input[type=email]")!, { target: { value: "renter@example.com" } });
  fireEvent.change(screen.getByPlaceholderText("Phone no"), { target: { value: "2125550123" } });
  fireEvent.change(container.querySelector("input[type=password]")!, { target: { value: "password123" } });
  // The terms checkbox is the last checkbox in the form.
  fireEvent.click(screen.getAllByRole("checkbox").at(-1)!);
}

it("explains the referral requirement and blocks submission without a referral code", () => {
  const fetchSpy = vi.fn();
  vi.stubGlobal("fetch", fetchSpy);
  const { container } = render(<SignupForm role="renter" />);
  expect(screen.getByRole("status").textContent).toBe(RENTER_REFERRAL_REQUIRED_MESSAGE);
  fillValidRenter(container);
  const submit = screen.getByRole("button", { name: "Continue" }) as HTMLButtonElement;
  expect(submit.disabled).toBe(true);
  fireEvent.submit(container.querySelector("form")!);
  expect(fetchSpy).not.toHaveBeenCalledWith(expect.stringContaining("/renter/register"), expect.anything());
  expect(screen.getAllByText(RENTER_REFERRAL_REQUIRED_MESSAGE).length).toBeGreaterThan(0);
});

it("allows referral sign-up and sends the referral code", async () => {
  referral.code = "AGT-ABCDEFGH";
  const fetchSpy = vi.fn().mockResolvedValue({ ok: false, json: async () => ({ success: false, message: "Synthetic stop" }) });
  vi.stubGlobal("fetch", fetchSpy);
  const { container } = render(<SignupForm role="renter" />);
  expect(screen.queryByRole("status")).toBeNull();
  fillValidRenter(container);
  expect((screen.getByRole("button", { name: "Continue" }) as HTMLButtonElement).disabled).toBe(false);
  fireEvent.submit(container.querySelector("form")!);
  await screen.findByText("Synthetic stop");
  const registerCall = fetchSpy.mock.calls.find(([url]) => String(url).endsWith("/renter/register"));
  expect(JSON.parse(registerCall![1].body).referralCode).toBe("AGT-ABCDEFGH");
});

import { expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import OtpVerifyPage from "../../app/(auth)/otp-verify/page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), useSearchParams: () => new URLSearchParams("email=renter%40example.invalid&delivery=failed") }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/link", () => ({ default: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));

it("keeps failed-delivery guidance visible and rejects incomplete OTP before a provider request", () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  render(<OtpVerifyPage />);
  expect(screen.getByText(/could not confirm delivery/i)).toBeTruthy();
  const inputs = screen.getAllByRole("textbox");
  fireEvent.change(inputs[0], { target: { value: "a" } });
  expect((inputs[0] as HTMLInputElement).value).toBe("");
  fireEvent.change(inputs[0], { target: { value: "1" } });
  expect(document.activeElement).toBe(inputs[1]);
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByText("Please enter the 4-digit code.")).toBeTruthy();
  expect(request).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

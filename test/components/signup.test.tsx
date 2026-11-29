import { expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SignupForm from "../../app/(auth)/signup/SignupForm";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/hooks/useReferralCode", () => ({ useReferralCode: () => null }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/link", () => ({ default: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));

it("shows purchase timeline only when renter selects Buyer Interest", () => {
  render(<SignupForm role="renter" />);
  expect(screen.queryByText("Purchase Timeline")).toBeNull();
  const buyer = screen.getByRole("checkbox", { name: /Upcoming Sales/i });
  fireEvent.click(buyer);
  expect(screen.getByText("Purchase Timeline")).toBeTruthy();
  fireEvent.click(buyer);
  expect(screen.queryByText("Purchase Timeline")).toBeNull();
});

it("rejects a single-word renter name before a registration request", () => {
  const { container } = render(<SignupForm role="renter" />);
  fireEvent.change(screen.getByPlaceholderText("Name"), { target: { value: "Alex" } });
  fireEvent.submit(container.querySelector("form")!);
  expect(screen.getByText("Please enter your full name.")).toBeTruthy();
});

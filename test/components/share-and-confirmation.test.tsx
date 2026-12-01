import { expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SuccessModal from "../../components/SuccessModal";

const navigation = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation }));

it("request confirmation closes and navigates to Moving Discounts", () => {
  const close = vi.fn();
  render(<SuccessModal isOpen onClose={close} showMovingDiscountsMessage buttonLabel="Go to My Dashboard" redirectPath="/renter/moving-discounts" />);
  expect(screen.getByText("Thank you for submitting your preferences.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Go to My Dashboard" }));
  expect(close).toHaveBeenCalledOnce();
  expect(navigation.push).toHaveBeenCalledWith("/renter/moving-discounts");
});

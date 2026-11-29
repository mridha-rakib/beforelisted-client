import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ShareNotesDialog from "../../components/agent/ShareNotesDialog";
import SuccessModal from "../../components/SuccessModal";

const navigation = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation }));

describe("All Market share notes interaction", () => {
  it("Cancel sends nothing and a newly opened dialog has empty notes", () => {
    const share = vi.fn().mockResolvedValue(true);
    const cancel = vi.fn();
    const first = render(<ShareNotesDialog busy={false} error={null} onCancel={cancel} onShare={share} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Weekends only" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(cancel).toHaveBeenCalledOnce();
    expect(share).not.toHaveBeenCalled();
    first.unmount();
    render(<ShareNotesDialog busy={false} error={null} onCancel={cancel} onShare={share} />);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("");
    expect(screen.getByText("0 / 350")).toBeTruthy();
  });

  it("Share passes the note snapshot and stable event identity", () => {
    const share = vi.fn().mockResolvedValue(false);
    render(<ShareNotesDialog busy={false} error={null} onCancel={vi.fn()} onShare={share} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "x".repeat(350) } });
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(share.mock.calls[0][0]).toHaveLength(350);
    expect(share.mock.calls[0][1]).toBe(share.mock.calls[1][1]);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).maxLength).toBe(350);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "x".repeat(351) } });
    expect((screen.getByRole("button", { name: "Share" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

it("request confirmation closes and navigates to Moving Discounts", () => {
  const close = vi.fn();
  render(<SuccessModal isOpen onClose={close} showMovingDiscountsMessage buttonLabel="Go to My Dashboard" redirectPath="/renter/moving-discounts" />);
  expect(screen.getByText("Thank you for submitting your preferences.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Go to My Dashboard" }));
  expect(close).toHaveBeenCalledOnce();
  expect(navigation.push).toHaveBeenCalledWith("/renter/moving-discounts");
});

import { expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import MovingDiscounts from "../../app/renter/moving-discounts/page";

vi.mock("react-redux", () => ({ useSelector: (select: (state: unknown) => unknown) => select({ auth: { accessToken: "synthetic" } }) }));
vi.mock("embla-carousel-react", () => ({ default: () => [null, undefined] }));

function mockCategories(iconUrl?: string) {
  const fetch = vi.fn().mockImplementation(async (url: string) => ({
    ok: true,
    json: async () => ({ success: true, data: url.includes("/categories")
      ? { categories: [
          { _id: "moving", title: "Moving Companies", slug: "moving", isActive: true, order: 1, iconUrl },
          { _id: "internet", title: "Internet & TV", slug: "internet", isActive: true, order: 2 },
          { _id: "other", title: "Other", slug: "other", isActive: true, order: 3 },
        ] }
      : url.includes("/settings") ? { disclaimer: "" } : { items: [], pagination: { page: 1, pageSize: 10, total: 0, totalPages: 1 } } }),
  }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

it("renders category defaults and keeps filtering available without an uploaded icon", async () => {
  const fetch = mockCategories();
  render(<MovingDiscounts />);
  const moving = await screen.findAllByRole("button", { name: "Moving Companies" });
  const internet = screen.getAllByRole("button", { name: "Internet & TV" });
  const other = screen.getAllByRole("button", { name: "Other" });
  for (const button of moving) expect(button.querySelector("svg.lucide-truck")).toBeTruthy();
  for (const button of internet) expect(button.querySelector("svg.lucide-wifi")).toBeTruthy();
  for (const button of other) expect(button.querySelector("svg.lucide-tag")).toBeTruthy();
  fireEvent.click(moving[0]);
  await waitFor(() => expect(fetch.mock.calls.some(([url]) => String(url).includes("categoryId=moving"))).toBe(true));
  expect(await screen.findByRole("heading", { name: "Moving Companies" })).toBeTruthy();
});

it("replaces a failed category image with its own default and preserves the filter button", async () => {
  mockCategories("https://storage.example.invalid/moving.png");
  render(<MovingDiscounts />);
  const buttons = await screen.findAllByRole("button", { name: "Moving Companies" });
  for (const button of buttons) {
    const image = button.querySelector("img");
    expect(image?.getAttribute("src")).toBe("https://storage.example.invalid/moving.png");
    expect(image?.getAttribute("aria-hidden")).toBe("true");
    expect(image?.getAttribute("alt")).toBe("");
    fireEvent.error(image!);
    expect(button.querySelector("img")).toBeNull();
    expect(button.querySelector("svg.lucide-truck")).toBeTruthy();
    expect(within(button).getByText("Moving Companies")).toBeTruthy();
  }
  fireEvent.click(buttons[0]);
  expect(await screen.findByRole("heading", { name: "Moving Companies" })).toBeTruthy();
});

it.each(["javascript:alert(1)", "data:image/svg+xml,<svg/>"])("never renders unsafe category image URL %s", async iconUrl => {
  mockCategories(iconUrl);
  render(<MovingDiscounts />);
  for (const button of await screen.findAllByRole("button", { name: "Moving Companies" })) {
    expect(button.querySelector("img")).toBeNull();
    expect(button.querySelector("svg.lucide-truck")).toBeTruthy();
  }
});

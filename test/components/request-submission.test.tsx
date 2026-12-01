import { expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import RequestPage from "../../app/(site)/Request-Submlsslon-Page/page";
const fixture = vi.hoisted(() => ({ state: { auth: { accessToken: "synthetic", role: "Renter", sessionReady: true, user: { _id: "renter", fullName: "Synthetic Renter", phone: "+12125550123" }, renter: { registrationType: "agent_referral" }, referrer: null }, preferences: { movingDate: { earliest: "2099-01-01", latest: "2099-02-01" }, priceRange: { min: 1000, max: 2500 }, locations: [{ borough: "Manhattan", neighborhoods: ["Chelsea"] }], bedrooms: ["1BR"], bathrooms: ["1"], unitFeatures: [], buildingFeatures: [], petPolicy: [], guarantor: [], preferences: [] } }, dispatch: vi.fn(), push: vi.fn(), request: vi.fn() }));
vi.mock("react-redux", () => ({ useDispatch: () => fixture.dispatch, useSelector: (select: (s: unknown) => unknown) => select(fixture.state) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: fixture.push, replace: vi.fn() }) }));
vi.mock("next/dynamic", () => ({ default: () => () => null }));
vi.mock("@/components/LocationModal", () => ({ default: () => null }));
vi.mock("@/lib/buyerPreferences", () => ({ restoreBuyerPreferences: async (_a: unknown, _b: unknown, _c: unknown, options: { onRestore: (p: unknown) => void }) => options.onRestore({ buyerSpecialistNeeded: false, purchaseTimeline: "" }) }));

it("validates scope/registration before posting and displays provider rejection", async () => {
  vi.stubGlobal("fetch", fixture.request);
  fixture.request.mockResolvedValue({ ok: false, json: async () => ({ success: false, message: "Synthetic request rejected" }) });
  const { container } = render(<RequestPage />);
  await waitFor(() => expect((screen.getByRole("button", { name: "Save Request & Send to Agent" }) as HTMLButtonElement).disabled).toBe(false));
  fireEvent.submit(container.querySelector("form")!);
  expect(screen.getByText("Please select one market scope option.")).toBeTruthy();
  expect(fixture.request).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("radio", { name: /Rentals Not Publicly Advertised Only/ }));
  const agreement = container.querySelector('[data-validation-field="agreement"] input[type="checkbox"]:last-of-type');
  // The explicit registration acknowledgement has a label separate from share consent.
  const checkboxes = container.querySelectorAll('[data-validation-field="agreement"] input[type="checkbox"]');
  expect(agreement).toBeTruthy();
  fireEvent.click(checkboxes[checkboxes.length - 1]);
  fireEvent.submit(container.querySelector("form")!);
  expect(await screen.findByText("Synthetic request rejected")).toBeTruthy();
  expect(JSON.parse(fixture.request.mock.calls[0][1].body)).toMatchObject({ scope: "Upcoming", buyerInterest: { buyerSpecialistNeeded: false }, priceRange: { max: 2500 } });
  vi.unstubAllGlobals();
});

it("posts the buyer timeline, prevents a second click while pending and opens confirmation", async () => {
  let finish!: (value: unknown) => void;
  fixture.request.mockReset().mockReturnValue(new Promise(resolve => { finish = resolve; }));
  vi.stubGlobal("fetch", fixture.request);
  const { container } = render(<RequestPage />);
  await waitFor(() => expect((screen.getByRole("button", { name: "Save Request & Send to Agent" }) as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(screen.getByRole("checkbox", { name: /Upcoming Sales/ }));
  const timeline = container.querySelector('[data-validation-field="purchaseTimeline"] select') ?? screen.getAllByRole("combobox").find(el => Array.from((el as HTMLSelectElement).options).some(o => o.value === "0–3 months"));
  expect(timeline).toBeTruthy();
  const select = timeline as HTMLSelectElement;
  fireEvent.change(select, { target: { value: select.options[1].value } });
  fireEvent.click(screen.getByRole("radio", { name: /Rentals Not Publicly Advertised Only/ }));
  const boxes = container.querySelectorAll('[data-validation-field="agreement"] input[type="checkbox"]');
  fireEvent.click(boxes[boxes.length - 1]);
  fireEvent.click(screen.getByRole("button", { name: "Save Request & Send to Agent" }));
  expect((screen.getByRole("button", { name: "Submitting..." }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Submitting..." }));
  expect(fixture.request).toHaveBeenCalledOnce();
  expect(JSON.parse(fixture.request.mock.calls[0][1].body).buyerInterest).toMatchObject({ buyerSpecialistNeeded: true, purchaseTimeline: select.options[1].value });
  finish({ ok: true, json: async () => ({ success: true }) });
  fireEvent.click(await screen.findByRole("button", { name: "Go to My Dashboard" }));
  expect(fixture.push).toHaveBeenCalledWith("/renter/moving-discounts");
  vi.unstubAllGlobals();
});

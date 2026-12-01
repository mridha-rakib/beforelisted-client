import { expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import RequestDetail from "../../app/agent/dashboard/[id]/page";
import Dashboard from "../../app/agent/dashboard/page";
import { getEmptyFilters } from "../../app/agent/requestNavigation";
const state = vi.hoisted(() => ({ dispatch: vi.fn(), fetch: vi.fn(), auth: { accessToken: "synthetic", user: { _id: "agent" }, agentProfile: { hasGrantAccess: true } } }));
vi.mock("react-redux", () => ({ useDispatch: () => state.dispatch, useSelector: (select: (s: unknown) => unknown) => select({ auth: state.auth }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }), useParams: () => ({ id: "request" }), useSearchParams: () => new URLSearchParams() }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/hooks/useHydrated", () => ({ useHydrated: () => true }));
vi.mock("@/components/agent/OpportunityDetailsTextarea", () => ({ default: ({ value, onChange }: { value: string; onChange: (s: string) => void }) => <textarea aria-label="Opportunity message" value={value} onChange={event => onChange(event.target.value)} /> }));
vi.mock("@/components/modals/FilterModals", () => ({ default: () => null }));

const base = { _id: "request", requestId: "R-SYNTHETIC", requestName: "Synthetic request", isActive: true, scope: "Upcoming", persistedScope: "Upcoming", visibility: "SHARED", shareConsent: true, status: "Open", listingStatus: "Available", canRequestAccess: true, registrationDisclosureConfirmed: true, referralAgentId: "agent", locations: [], bedrooms: ["1BR"], bathrooms: ["1"], priceRange: { min: 1000, max: 2000 } };

it("Requests renders the API-derived matched scope while preserving All Market request data", async () => {
  sessionStorage.clear();
  const request = { ...base, scope: "All Market", persistedScope: "All Market", matchScope: "Upcoming (M)" };
  state.fetch.mockReset().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: [request], pagination: { currentPage: 1, totalPages: 1, totalItems: 1, hasNext: false, hasPrev: false } }) });
  vi.stubGlobal("fetch", state.fetch);
  render(<Dashboard />);
  await screen.findByText("Synthetic request");
  expect(await screen.findByText("Upcoming (M)", { exact: true })).toBeTruthy();
  expect(request.scope).toBe("All Market");
  expect(request.persistedScope).toBe("All Market");
});

it.each(["Upcoming", "All Market"])("single match follows stored %s scope despite its display label", async scope => {
  sessionStorage.clear();
  state.fetch.mockReset().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: { ...base, scope: "Upcoming (M)", persistedScope: scope } }) });
  vi.stubGlobal("fetch", state.fetch);
  render(<RequestDetail />);
  fireEvent.click(await screen.findByRole("button", { name: "Match Request" }));
  const owner = screen.getByRole("radio", { name: "I intend to represent the owner" }) as HTMLInputElement;
  expect(owner.disabled).toBe(scope === "All Market");
  fireEvent.click(screen.getByRole("radio", { name: "I intend to represent the renter" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Opportunity message" }), { target: { value: "Synthetic apartment opportunity" } });
  const fee = screen.getByRole("combobox") as HTMLSelectElement;
  fireEvent.change(fee, { target: { value: fee.options[1].value } });
  expect((screen.getByRole("textbox", { name: "Opportunity message" }) as HTMLTextAreaElement).value).toBe("Synthetic apartment opportunity");
  vi.unstubAllGlobals();
});

it("Direct Renters is sent to the server in match-search and bulk selection respects All Market", async () => {
  sessionStorage.clear();
  sessionStorage.setItem("agent-dashboard-list-state", JSON.stringify({ page: 1, showOwnReferrals: false, isMatchResultsMode: true, matchSearchFilters: getEmptyFilters() }));
  state.fetch.mockReset().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: [{ ...base, scope: "Upcoming (M)", persistedScope: "All Market" }], pagination: { currentPage: 1, totalPages: 1, totalItems: 1, hasNext: false, hasPrev: false } }) });
  vi.stubGlobal("fetch", state.fetch);
  render(<Dashboard />);
  await screen.findByText("Synthetic request");
  fireEvent.click(screen.getByRole("button", { name: "Direct Renters" }));
  await waitFor(() => expect(state.fetch.mock.calls.some(call => typeof call[1]?.body === "string" && JSON.parse(call[1].body).directRenters === true)).toBe(true));
  fireEvent.click(await screen.findByRole("checkbox", { name: "Select Synthetic request" }));
  fireEvent.click(screen.getByRole("button", { name: "Match Checked" }));
  expect((screen.getByRole("radio", { name: "I intend to represent the owner" }) as HTMLInputElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("radio", { name: "I intend to represent the renter" }));
  expect(screen.getByRole("textbox", { name: "Opportunity message" })).toBeTruthy();
  vi.unstubAllGlobals();
});

it("surfaces a matching API rejection without rendering a successful result", async () => {
  sessionStorage.clear();
  state.fetch.mockReset().mockResolvedValue({ ok: false, json: async () => ({ success: false, message: "Synthetic access rejected" }) });
  vi.stubGlobal("fetch", state.fetch);
  render(<RequestDetail />);
  expect(await screen.findByText("Synthetic access rejected")).toBeTruthy();
  expect(screen.queryByRole("radio", { name: "I intend to represent the owner" })).toBeNull();
  vi.unstubAllGlobals();
});

const postResponse = (ok: boolean, data: unknown) => ({ ok, json: async () => data });
const matchPosts = () => state.fetch.mock.calls.filter(call => call[1]?.method === "POST" && /\/(?:match|match-checked)$/.test(String(call[0])));

function chooseRepresentation(owner = false) {
  fireEvent.click(screen.getByRole("radio", { name: owner ? "I intend to represent the owner" : "I intend to represent the renter" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Opportunity message" }), { target: { value: "Synthetic apartment opportunity" } });
  fireEvent.change(screen.getByRole("combobox", { name: /Broker Fee/ }), { target: { value: "One Month Rent" } });
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  if (!owner) {
    fireEvent.click(screen.getByRole("checkbox", { name: /Confirm Full-Service Full-Market Representation|I confirm the above/ }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm & Send" }));
  }
}

it.each([
  ["Upcoming", false], ["Upcoming", true], ["All Market", false],
] as const)("single %s POST preserves message and fee (owner=%s)", async (scope, owner) => {
  sessionStorage.clear();
  state.fetch.mockReset().mockImplementation(async (_url, options) => options?.method === "POST"
    ? postResponse(true, { success: true, message: "Synthetic match accepted", data: {} })
    : postResponse(true, { success: true, data: { ...base, scope, persistedScope: scope } }));
  vi.stubGlobal("fetch", state.fetch);
  render(<RequestDetail />);
  fireEvent.click(await screen.findByRole("button", { name: "Match Request" }));
  chooseRepresentation(owner);
  expect(await screen.findByText("Synthetic match accepted")).toBeTruthy();
  expect(matchPosts()).toHaveLength(1);
  expect(String(matchPosts()[0][0])).toMatch(/\/pre-market\/agent\/request\/match$/);
  expect(JSON.parse(matchPosts()[0][1].body)).toEqual({ representation_type: owner ? "owner_representation" : "renter_representation", opportunityDetails: "Synthetic apartment opportunity", brokerFee: "One Month Rent" });
});

it.each(["http", "result", "network"])("single POST %s failure does not become a successful match", async failure => {
  sessionStorage.clear();
  state.fetch.mockReset().mockImplementation(async (_url, options) => {
    if (options?.method !== "POST") return postResponse(true, { success: true, data: base });
    if (failure === "network") throw new Error("Synthetic match rejected");
    return postResponse(failure === "result", { success: false, message: "Synthetic match rejected" });
  });
  vi.stubGlobal("fetch", state.fetch);
  render(<RequestDetail />);
  fireEvent.click(await screen.findByRole("button", { name: "Match Request" }));
  chooseRepresentation();
  expect(await screen.findByText("Synthetic match rejected")).toBeTruthy();
  expect(matchPosts()).toHaveLength(1);
  expect(screen.queryByText("Match request created.")).toBeNull();
  expect((screen.getByRole("button", { name: "Match Request" }) as HTMLButtonElement).disabled).toBe(false);
});

it.each(["success", "partial", "http", "result", "network"])("bulk POST %s updates only acknowledged matches", async outcome => {
  sessionStorage.clear();
  sessionStorage.setItem("agent-dashboard-list-state", JSON.stringify({ page: 1, showOwnReferrals: false, isMatchResultsMode: true, matchSearchFilters: getEmptyFilters() }));
  const rows = [base, { ...base, _id: "request-two", requestId: "R-SYNTHETIC-TWO", requestName: "Second synthetic request" }];
  state.fetch.mockReset().mockImplementation(async url => {
    if (!String(url).endsWith("/match-checked")) return postResponse(true, { success: true, data: rows, pagination: { currentPage: 1, totalPages: 1, totalItems: 2, hasNext: false, hasPrev: false } });
    if (outcome === "network") throw new Error("Synthetic bulk rejected");
    if (outcome === "http" || outcome === "result") return postResponse(outcome === "result", { success: false, message: "Synthetic bulk rejected" });
    return postResponse(true, { success: true, data: { matched: [{ requestId: "request" }, ...(outcome === "success" ? [{ requestId: "request-two" }] : [])], failed: outcome === "partial" ? [{ requestId: "request-two", message: "Synthetic item rejected" }] : [] } });
  });
  vi.stubGlobal("fetch", state.fetch);
  render(<Dashboard />);
  fireEvent.click(await screen.findByRole("checkbox", { name: "Select Synthetic request" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Select Second synthetic request" }));
  fireEvent.click(screen.getByRole("button", { name: "Match Checked" }));
  chooseRepresentation();
  await waitFor(() => expect(matchPosts()).toHaveLength(1));
  expect(JSON.parse(matchPosts()[0][1].body)).toMatchObject({ requestIds: ["request", "request-two"], representation_type: "renter_representation", opportunityDetails: "Synthetic apartment opportunity", brokerFee: "One Month Rent" });
  if (["http", "result", "network"].includes(outcome)) {
    expect(await screen.findByText("Synthetic bulk rejected")).toBeTruthy();
    expect(screen.queryByText("Matched", { exact: true })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Select Synthetic request" })).toHaveProperty("checked", true);
  } else {
    await waitFor(() => expect(screen.queryByRole("button", { name: "Confirm & Send" })).toBeNull());
    const firstRow = screen.getByText("Synthetic request").closest("tr");
    expect(firstRow).toBeTruthy();
    expect(within(firstRow!).getByText("Matched", { exact: true })).toBeTruthy();
    const secondRow = screen.getByText("Second synthetic request").closest("tr");
    if (outcome === "partial") {
      expect(await screen.findByText(/Second synthetic request: Synthetic item rejected/)).toBeTruthy();
      expect(within(secondRow!).queryByText("Matched", { exact: true })).toBeNull();
    } else {
      expect(within(secondRow!).getByText("Matched", { exact: true })).toBeTruthy();
    }
  }
});

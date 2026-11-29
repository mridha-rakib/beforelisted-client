import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import AgentProfile from "../../app/agent/profile/page";
const fixture = vi.hoisted(() => ({ profile: { secondaryEmail: "copy@example.invalid", secondaryEmailIsCrm: true }, dispatch: vi.fn() }));
vi.mock("react-redux", () => ({ useDispatch: () => fixture.dispatch, useSelector: (select: (s: unknown) => unknown) => select({ auth: { accessToken: "synthetic" }, agentProfile: { profile: fixture.profile, status: "succeeded", error: null } }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next/image", () => ({ default: () => null }));
it("displays an Admin-managed secondary address as text without an edit field", () => {
  const { rerender } = render(<AgentProfile />);
  expect(screen.getByText("copy@example.invalid")).toBeTruthy();
  expect(screen.queryByDisplayValue("copy@example.invalid")).toBeNull();
  expect(screen.queryByRole("checkbox", { name: /CRM/ })).toBeNull();
  fixture.profile.secondaryEmail = "";
  rerender(<AgentProfile />);
  expect(screen.getByText("Secondary Email").parentElement?.textContent).toContain("Not provided");
});

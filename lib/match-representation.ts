// The displayed scope can be Upcoming (M) even when the stored scope is All Market.
export function disallowOwnerRepresentation(
  persistedScope?: string | null,
  displayedScope?: string | null,
): boolean {
  if (persistedScope) return persistedScope === "All Market";
  // Fail closed on an ambiguous matched scope from an older API response.
  return displayedScope === "All Market" || displayedScope === "Upcoming (M)";
}

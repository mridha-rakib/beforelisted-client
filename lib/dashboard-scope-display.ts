/** Display only: never use the matched label for filtering or authorization. */
export function dashboardScopeDisplay(
  request: { scopeLabel: string; matchScopeLabel?: string },
  findMatches: boolean,
): string {
  return findMatches ? request.scopeLabel : request.matchScopeLabel || request.scopeLabel;
}

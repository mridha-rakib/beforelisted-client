export type BuyerPreferences = {
  buyerSpecialistNeeded: boolean;
  purchaseTimeline: string;
};

export async function loadBuyerPreferences(
  apiBaseUrl: string | undefined,
  accessToken: string,
  signal: AbortSignal,
): Promise<BuyerPreferences> {
  const response = await fetch(`${apiBaseUrl}/renter/profile`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
    signal,
  });
  const data = await response.json();
  if (!response.ok || data?.success === false || !data?.data) {
    throw new Error("Could not load saved buying preferences");
  }
  const questionnaire = data.data.questionnaire;
  const buyerSpecialistNeeded = questionnaire?.buyerSpecialistNeeded === true;
  return {
    buyerSpecialistNeeded,
    purchaseTimeline:
      buyerSpecialistNeeded && typeof questionnaire?.purchaseTimeline === "string"
        ? questionnaire.purchaseTimeline.trim()
        : "",
  };
}

export async function restoreBuyerPreferences(
  apiBaseUrl: string | undefined,
  accessToken: string,
  signal: AbortSignal,
  options: {
    isEdited: () => boolean;
    onRestore: (preferences: BuyerPreferences) => void;
  },
): Promise<void> {
  const preferences = await loadBuyerPreferences(apiBaseUrl, accessToken, signal);
  // Read these guards after the request finishes: a user edit or cancellation
  // may happen while the saved profile is still being fetched.
  if (!signal.aborted && !options.isEdited()) {
    options.onRestore(preferences);
  }
}

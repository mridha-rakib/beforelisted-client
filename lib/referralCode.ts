export const REFERRAL_CODE_CHANGED_EVENT = "referral-code-changed";

const REFERRAL_CODE_STORAGE_KEY = "saved_referral_code";

const normalizeReferralCode = (value: string | null | undefined) => {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const saveReferralCode = (value: string | null | undefined) => {
  if (typeof window === "undefined") return null;
  const normalized = normalizeReferralCode(value);
  if (!normalized) return null;
  try {
    if (window.localStorage.getItem(REFERRAL_CODE_STORAGE_KEY) !== normalized) {
      window.localStorage.setItem(REFERRAL_CODE_STORAGE_KEY, normalized);
      window.dispatchEvent(new Event(REFERRAL_CODE_CHANGED_EVENT));
    }
  } catch {
    // URL referral codes still work when browser storage is unavailable.
  }
  return normalized;
};

export const getSavedReferralCode = () => {
  if (typeof window === "undefined") return null;
  try {
    return normalizeReferralCode(window.localStorage.getItem(REFERRAL_CODE_STORAGE_KEY));
  } catch {
    return null;
  }
};

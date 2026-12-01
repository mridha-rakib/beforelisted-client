"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  getSavedReferralCode,
  saveReferralCode,
  REFERRAL_CODE_CHANGED_EVENT,
} from "@/lib/referralCode";

const getServerSnapshot = () => null;
const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  window.addEventListener(REFERRAL_CODE_CHANGED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(REFERRAL_CODE_CHANGED_EVENT, onChange);
  };
};

export function useReferralCode(referralFromUrl: string | null) {
  const saved = useSyncExternalStore(subscribe, getSavedReferralCode, getServerSnapshot);
  useEffect(() => {
    if (referralFromUrl) saveReferralCode(referralFromUrl);
  }, [referralFromUrl]);
  return referralFromUrl?.trim() || saved;
}

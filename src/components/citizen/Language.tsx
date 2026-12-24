"use client";

import { useStored, type Lang } from "@/lib/phone";

/** English unless the person picked Urdu on this phone. */
export const useLang = (): Lang => (useStored("cp_lang") === "ur" ? "ur" : "en");

/** Picks the text for the chosen language: t("Send report", "رپورٹ بھیجیں"). */
export function useT() {
  const lang = useLang();
  return (en: string, ur: string) => (lang === "ur" ? ur : en);
}

/** The same choice for text inside a server component. */
export const T = ({ en, ur }: { en: string; ur: string }) => useT()(en, ur);

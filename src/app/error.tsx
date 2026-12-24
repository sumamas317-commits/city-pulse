"use client";

import { RotateCw } from "lucide-react";
import { useEffect } from "react";
import { CallButtons, Frame } from "@/components/citizen/Frame";
import { T } from "@/components/citizen/Language";

/** Shown when a page fails. The call buttons need nothing from the server, so they still work here. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <Frame>
      <main className="grid gap-6 pt-6 text-center">
        <div><h1 className="text-[22px] font-bold"><T en="This page could not open" ur="یہ صفحہ نہیں کھل سکا" /></h1><p className="text-mute"><T en="Check your internet and try again." ur="انٹرنیٹ دیکھیں اور دوبارہ کوشش کریں۔" /></p></div>
        <button type="button" onClick={retry} className="flex h-14 items-center justify-center gap-3 rounded-full bg-orange text-[17px] font-bold leading-none"><RotateCw size={18} aria-hidden /><T en="Try again" ur="دوبارہ کوشش کریں" /></button>
        <CallButtons />
      </main>
    </Frame>
  );
}

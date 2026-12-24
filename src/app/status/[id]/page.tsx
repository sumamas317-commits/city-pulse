import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { DemoNote, Frame, CallButtons } from "@/components/citizen/Frame";
import { T } from "@/components/citizen/Language";
import { StatusView } from "@/components/citizen/StatusView";
import { getStore } from "@/server/store";

export const metadata: Metadata = { title: "Report status" };

export default function Page({ params }: PageProps<"/status/[id]">) {
  return (
    <Suspense fallback={<Frame back><p role="status" className="py-20 text-center text-[18px]"><T en="Opening your report" ur="رپورٹ کھل رہی ہے" /></p></Frame>}>
      <Status params={params} />
    </Suspense>
  );
}

async function Status({ params }: Pick<PageProps<"/status/[id]">, "params">) {
  await connection();
  const incident = await getStore().getIncident((await params).id);
  if (incident) return <StatusView key={incident.id} initial={incident} />;
  return (
    <Frame back>
      <main className="grid gap-6 pt-6 text-center">
        <h1 className="text-[22px] font-bold"><T en="This report was not found" ur="یہ رپورٹ نہیں ملی" /></h1>
        <Link href="/" className="flex h-14 items-center justify-center gap-3 rounded-full bg-orange text-[17px] font-bold leading-none"><T en="New report" ur="نئی رپورٹ کریں" /></Link>
        <CallButtons />
      </main>
      <DemoNote />
    </Frame>
  );
}

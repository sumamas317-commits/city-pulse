import type { Metadata } from "next";
import { SeverityTag } from "@/components/Bits";
import { LiveMap } from "@/components/LiveMap";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "Live map" };

export default function Page() {
  return (
    <>
      <PageTitle title="Live map" text="Every open incident in Karachi. A shaded square is 1 km wide: red has a high severity incident, yellow has only low or medium ones, and green had incidents that are now resolved." />
      <div className="relative isolate h-[calc(100dvh-19rem)] min-h-96 overflow-hidden rounded-[28px] shadow-card lg:h-[calc(100dvh-15rem)]">
        <LiveMap />
        <div className="absolute left-3 top-3 z-[1000] flex gap-4 rounded-full bg-card px-4 py-2.5 shadow-card">
          <SeverityTag severity="high" /><SeverityTag severity="medium" /><SeverityTag severity="low" />
        </div>
      </div>
    </>
  );
}

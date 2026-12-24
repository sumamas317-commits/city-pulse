import type { Metadata } from "next";
import { IncidentsView } from "@/components/IncidentsView";
import { PageTitle } from "@/components/PageTitle";

export const metadata: Metadata = { title: "Incidents" };

export default function Page() {
  return (
    <>
      <PageTitle title="Incidents" text="Open incidents come first, most severe at the top. Select one to see it and change its status." />
      <IncidentsView />
    </>
  );
}

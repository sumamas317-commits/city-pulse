import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { TeamsView } from "@/components/TeamsView";

export const metadata: Metadata = { title: "Teams" };

export default function Page() {
  return (
    <>
      <PageTitle title="Teams" text="One report can alert several departments at once. These are the open incidents each one is part of." />
      <TeamsView />
    </>
  );
}

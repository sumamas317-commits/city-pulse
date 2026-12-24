import type { Metadata } from "next";
import { ReportFlow } from "@/components/citizen/ReportFlow";

export const metadata: Metadata = { title: "Report" };

export default function Page() {
  return <ReportFlow />;
}

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { LogoMark } from "@/components/Logo";
import { Shell } from "@/components/Shell";
import { getSession } from "@/server/auth";
import { getStore } from "@/server/store";

export default function ControlLayout({ children }: LayoutProps<"/control">) {
  return (
    <Suspense fallback={<div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading"><LogoMark className="size-20" /></div>}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

/** Null when the database does not answer: the control room still opens, marked offline, and fills in when it can. */
async function firstIncidents() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("No answer in 5 seconds")), 5000); });
  try {
    return await Promise.race([getStore().listIncidents(), late]);
  } catch (error) {
    console.error("Could not read incidents:", error instanceof Error ? error.message : error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function Gate({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const [incidents, jar] = await Promise.all([firstIncidents(), cookies()]);
  return <Shell session={session} initial={incidents} wideMenu={jar.get("cp_menu")?.value !== "small"}>{children}</Shell>;
}

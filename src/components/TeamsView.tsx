"use client";

import { isOpen } from "@/lib/display";
import { DEPARTMENTS } from "@/lib/routing";
import Link from "next/link";
import { Card } from "./Card";
import { useControl } from "./ControlProvider";

export function TeamsView() {
  const { incidents } = useControl();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
      {DEPARTMENTS.map(({ slug, name, handles }, i) => {
        const open = incidents.filter((x) => isOpen(x) && x.departments.includes(name));
        const waiting = open.filter((x) => x.status === "new").length;
        return (
          <li key={name}>
            <Card className="h-full p-5 sm:p-6" delay={i * 0.04}>
              <h2 className="text-[20px] font-bold leading-tight"><Link href={`/control/departments/${slug}`} className="underline-offset-4 hover:underline">{name}</Link></h2>
              <p className="pt-0.5 text-[14px] text-mute">{handles}</p>
              <dl className="grid grid-cols-2 gap-2 pt-5 text-[14px] font-semibold">
                <div className={`rounded-2xl p-3.5 ${waiting ? "bg-orange" : "bg-canvas"}`}><dt>Waiting</dt><dd className="text-[26px] font-bold leading-tight">{waiting}</dd></div>
                <div className="rounded-2xl bg-lime p-3.5"><dt>Team sent</dt><dd className="text-[26px] font-bold leading-tight">{open.length - waiting}</dd></div>
              </dl>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

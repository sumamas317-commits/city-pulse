import { Phone } from "lucide-react";
import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { HELPLINES } from "@/lib/helplines";

export const metadata: Metadata = { title: "Helplines" };

export default function Page() {
  return (
    <>
      <PageTitle title="Helplines" text="These open the phone dialer and reach the real services. Do not call them while testing." />
      <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        {HELPLINES.map(({ name, number, text }, i) => (
          <li key={number}>
            <a href={`tel:${number}`} className="group flex items-center gap-4 rounded-[28px] bg-card p-5 shadow-card sm:p-6">
              <span className="min-w-0 flex-1">
                <span className="block text-[18px] font-bold">{name}</span>
                <span className="block text-[14px] text-mute">{text}</span>
                <span className="block pt-3 text-[34px] font-bold leading-none tabular-nums">{number}</span>
              </span>
              <span className={`grid size-14 place-items-center rounded-full transition-transform group-hover:scale-110 ${i % 2 ? "bg-lime" : "bg-orange"}`}><Phone size={22} /></span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

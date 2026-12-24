import { DEPARTMENTS } from "./routing";
import type { Role } from "./types";

/** One login for the operator and one for each department. Citizens need no account (SRS NFR-7). */
export const ACCOUNTS: { id: string; role: Role; name: string; about: string }[] = [
  { id: "operator", role: "operator", name: "Operator", about: "Control room, every incident" },
  ...DEPARTMENTS.map((d) => ({ id: d.slug, role: d.name, name: d.name, about: d.handles })),
];

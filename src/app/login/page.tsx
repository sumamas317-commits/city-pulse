import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { demoLogin, getSession } from "@/server/auth";

export const metadata: Metadata = { title: "Staff login" };

export default function Page() {
  return <Suspense><Login /></Suspense>;
}

async function Login() {
  await connection();
  if (await getSession()) redirect("/control");
  return <LoginForm demo={demoLogin()} />;
}

import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Urbanist } from "next/font/google";
import "./globals.css";

const urbanist = Urbanist({ variable: "--font-urbanist", subsets: ["latin"] });
const nastaliq = Noto_Nastaliq_Urdu({ variable: "--font-nastaliq", subsets: ["arabic"], preload: false });

export const metadata: Metadata = {
  title: { default: "City Pulse", template: "%s | City Pulse" },
  description: "One button to report any emergency or city problem in Karachi.",
};

export const viewport: Viewport = { themeColor: "#eeeeea", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${urbanist.variable} ${nastaliq.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}

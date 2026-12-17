import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
// Tall, condensed display face: reads like stamped plate numbers and gym signage.
// Self-hosted so the build never depends on Google's CSS response for this family.
const display = localFont({
  src: [
    { path: "../fonts/big-shoulders-700.woff2", weight: "700", style: "normal" },
    { path: "../fonts/big-shoulders-800.woff2", weight: "800", style: "normal" },
    { path: "../fonts/big-shoulders-900.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-shoulders",
  display: "swap",
  fallback: ["Impact", "Arial Narrow", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Trainrr | Book Certified Personal Trainers Near You",
  description:
    "On-demand certified personal trainers for 1-on-1 home and gym sessions in Bengaluru.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${figtree.variable} ${display.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/lib/site";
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

const DESCRIPTION =
  "Book verified personal trainers for 1-on-1 sessions at home, at the gym, in the park or online in Bengaluru.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Trainrr | Book verified personal trainers in Bengaluru",
    template: "%s | Trainrr",
  },
  description: DESCRIPTION,
  applicationName: "Trainrr",
  openGraph: {
    type: "website",
    siteName: "Trainrr",
    locale: "en_IN",
    url: "/",
    title: "Trainrr | Book verified personal trainers in Bengaluru",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Trainrr | Book verified personal trainers in Bengaluru",
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#edefe8",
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

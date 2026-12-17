import type { Metadata } from "next";
import { Big_Shoulders, Figtree } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
// Tall, condensed display face: reads like stamped plate numbers and gym signage.
const display = Big_Shoulders({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-shoulders",
  adjustFontFallback: false,
  display: "swap",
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

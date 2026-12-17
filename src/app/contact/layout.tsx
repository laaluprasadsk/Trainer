import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a booking, payment or coaching with Trainrr? Send us a message.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

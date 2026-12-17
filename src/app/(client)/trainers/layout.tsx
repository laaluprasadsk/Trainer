import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Find a personal trainer",
  description:
    "Browse verified personal trainers in Bengaluru by area, goal and price, and book an open slot.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

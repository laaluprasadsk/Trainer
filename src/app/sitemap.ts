import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

const PAGES = [
  ["", 1],
  ["/trainers", 0.9],
  ["/how-it-works", 0.7],
  ["/onboarding", 0.7],
  ["/about", 0.6],
  ["/contact", 0.5],
  ["/register", 0.5],
  ["/login", 0.3],
  ["/terms", 0.2],
  ["/privacy", 0.2],
  ["/cancellation-refunds", 0.2],
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = PAGES.map(([path, priority]) => ({
    url: `${SITE_URL}${path}`,
    priority,
  }));
  try {
    const trainers = await prisma.trainerProfile.findMany({
      where: {
        verificationStatus: "APPROVED",
        isPublished: true,
        user: { status: "ACTIVE" },
      },
      select: { slug: true },
    });
    return [
      ...pages,
      ...trainers.map((t) => ({
        url: `${SITE_URL}/trainers/${t.slug}`,
        priority: 0.8,
      })),
    ];
  } catch {
    return pages;
  }
}

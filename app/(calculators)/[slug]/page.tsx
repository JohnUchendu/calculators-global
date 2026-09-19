// app/(calculators)/[slug]/page.tsx
// ← This file stays as a SERVER COMPONENT (no "use client")

import { notFound } from "next/navigation";
import { getGeoBySlug, type GeoKey } from "@/lib/geo";
import { getAllSlugs } from "@/lib/constants";

import CalculatorClient from "./CalculatorClient";   // ← New client wrapper

// Generate all static routes at build time (for SEO + sitemap)
export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

// Optional: Make it fully static
export const dynamicParams = false;   // or true if you want fallback

export default async function CalculatorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const geo = getGeoBySlug(slug);
  const baseSlug = geo.key !== "global"
    ? slug.replace(geo.urlSuffix, "")
    : slug;

  // Registry moved to client side (or keep simple lookup here)
  if (!baseSlug) {
    notFound();
  }

  return <CalculatorClient baseSlug={baseSlug} geoKey={geo.key} />;
}
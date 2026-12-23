// ─────────────────────────────────────────────
//  Blog registry
//  All post metadata lives here.
//  Content lives in /content/blog/[slug].mdx
//  Adding a new post = add entry here + create MDX file
// ─────────────────────────────────────────────

export type BlogCategory =
  | "Mortgages & Property"
  | "Savings & Interest"
  | "Loans & Debt"
  | "Retirement & Planning"
  | "Income & Salary"
  | "Everyday Finance";

export type BlogCountry =
  | "Global"
  | "Nigeria"
  | "United Kingdom"
  | "United States"
  | "Canada"
  | "Australia"
  | "Ireland"
  | "Belgium"
  | "Switzerland"
  | "Poland";

export interface BlogPost {
  slug:             string;
  title:            string;
  excerpt:          string;        // 1–2 sentences — used in cards + meta description
  category:         BlogCategory;
  countries:        BlogCountry[]; // which countries this post targets
  publishedAt:      string;        // ISO date string "2026-03-01"
  updatedAt?:       string;
  readingTime:      number;        // minutes
  relatedCalcs:     string[];      // tool slugs from constants.ts
  featuredImage?:   string;        // /images/blog/[slug].jpg
  author:           string;
}

// ── Post registry ─────────────────────────────
// Posts appear on the blog index in this order.

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "car-loan-term-and-extra-payments",
    title: "48 or 60 months for a car loan?",
    excerpt: "Compare required payments, total interest and the effect of paying an extra $100 each month.",
    category: "Loans & Debt",
    countries: ["Global"],
    publishedAt: "2026-12-23",
    readingTime: 2,
    relatedCalcs: ["car-loan-calculator", "loan-calculator"],
    author: "MoneyToolsLab",
  },
  {
    slug: "loan-fees-and-cash-received",
    title: "How a personal loan fee changes the cash you receive",
    excerpt: "Reconcile a loan offer with your bank deposit and compare the cost of flat and percentage fees.",
    category: "Loans & Debt",
    countries: ["Global"],
    publishedAt: "2026-12-23",
    readingTime: 2,
    relatedCalcs: ["personal-loan-calculator", "loan-calculator"],
    author: "MoneyToolsLab",
  },
  {
    slug:        "how-rising-interest-rates-affect-mortgages-2026",
    title: "How a mortgage rate change affects your monthly budget",
    excerpt: "Compare payments on a 25-year balance at two illustrative rates and check what changes at renewal.",
    category:    "Mortgages & Property",
    countries: ["Global"],
    publishedAt: "2026-03-01",
    readingTime: 2,
    updatedAt: "2026-12-23",
    relatedCalcs:["mortgage-calculator", "loan-calculator", "emi-calculator"],
    author:      "MoneyToolsLab",
  },
  {
    slug:        "compound-interest-vs-simple-interest",
    title: "Compound vs simple interest on the same deposit",
    excerpt: "Follow a deposit through year two and compare ten years of annual compounding with cash payouts.",
    category:    "Savings & Interest",
    countries: ["Global"],
    publishedAt: "2026-04-01",
    readingTime: 2,
    updatedAt: "2026-12-23",
    relatedCalcs:["compound-interest-calculator", "simple-interest-calculator", "savings-calculator"],
    author:      "MoneyToolsLab",
  },
  {
    slug:        "how-much-should-you-save-each-month-50-30-20-rule",
    title: "How to adapt the 50/30/20 budget to your bills",
    excerpt: "Start with take-home income and work out when you could reach a savings goal.",
    category:    "Savings & Interest",
    countries: ["Global"],
    publishedAt: "2026-05-01",
    readingTime: 2,
    updatedAt: "2026-12-23",
    relatedCalcs:["savings-calculator", "retirement-savings-calculator"],
    author:      "MoneyToolsLab",
  },
  {
    slug:        "personal-loan-vs-mortgage-which-to-choose",
    title: "Personal loan or mortgage top-up for a repair?",
    excerpt: "Compare the cost of borrowing the same amount over three and ten years, including the risks of refinancing.",
    category:    "Loans & Debt",
    countries: ["Global"],
    publishedAt: "2026-06-01",
    readingTime: 2,
    updatedAt: "2026-12-23",
    relatedCalcs:["personal-loan-calculator", "mortgage-calculator", "loan-calculator"],
    author:      "MoneyToolsLab",
  },
  {
    slug:        "car-loan-vs-personal-loan-buying-a-car",
    title: "Car loan or personal loan when buying a car?",
    excerpt: "Compare a dealer rate with a cash discount and see how a fee can reverse the result.",
    category:    "Loans & Debt",
    countries: ["Global"],
    publishedAt: "2026-07-01",
    readingTime: 2,
    updatedAt: "2026-12-23",
    relatedCalcs:["car-loan-calculator", "personal-loan-calculator", "emi-calculator"],
    author:      "MoneyToolsLab",
  },
];

// ── Helpers ───────────────────────────────────

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getAllBlogSlugs(): { slug: string }[] {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export function getPostsByCategory(category: BlogCategory): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.category === category);
}

export function getRelatedPosts(slug: string, limit = 3): BlogPost[] {
  const current = getPostBySlug(slug);
  if (!current) return [];
  return BLOG_POSTS
    .filter((p) => p.slug !== slug && p.category === current.category)
    .slice(0, limit);
}

/**
 * Returns blog posts that link to a given calculator tool slug.
 * Used by SeoContent.tsx to show "Further reading" on calculator pages.
 */
export function getPostsForTool(toolSlug: string, limit = 3): BlogPost[] {
  return BLOG_POSTS
    .filter((p) => p.relatedCalcs.includes(toolSlug))
    .slice(0, limit);
}

export const BLOG_CATEGORY_COLORS: Record<BlogCategory, { bg: string; text: string }> = {
  "Mortgages & Property":    { bg: "bg-blue-50",   text: "text-blue-700"   },
  "Savings & Interest":      { bg: "bg-green-50",  text: "text-green-700"  },
  "Loans & Debt":            { bg: "bg-amber-50",  text: "text-amber-700"  },
  "Retirement & Planning":   { bg: "bg-purple-50", text: "text-purple-700" },
  "Income & Salary":         { bg: "bg-rose-50",   text: "text-rose-700"   },
  "Everyday Finance":        { bg: "bg-teal-50",   text: "text-teal-700"   },
};

export const BLOG_COUNTRY_FLAGS: Partial<Record<BlogCountry, string>> = {
  "Nigeria":        "🇳🇬",
  "United Kingdom": "🇬🇧",
  "United States":  "🇺🇸",
  "Canada":         "🇨🇦",
  "Australia":      "🇦🇺",
  "Ireland":        "🇮🇪",
  "Belgium":        "🇧🇪",
  "Switzerland":    "🇨🇭",
  "Poland":         "🇵🇱",
  "Global":         "🌍",
};
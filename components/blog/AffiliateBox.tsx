// ─────────────────────────────────────────────
//  AffiliateBox
//  Renders a "recommended partners" section.
//
//  IMPORTANT: every `href` below is a "#" placeholder. Replace each one
//  with your real, approved affiliate tracking link once you're accepted
//  into a program — see the research notes shared alongside this file for
//  which networks/programs fit each calculator and how to apply. Until
//  you fill these in, the box renders but the links go nowhere.
//
//  Usage in MDX or JSX:
//  <AffiliateBox type="mortgage" country="uk" />
// ─────────────────────────────────────────────

interface AffiliateProduct {
  name:        string;
  description: string;
  cta:         string;
  href:        string;   // ← replace with your real affiliate link
  badge?:      string;   // e.g. "Best rate", "Most popular"
}

export type AffiliateType =
  | "mortgage"
  | "personal-loan"
  | "car-loan"
  | "savings"
  | "investment"
  | "retirement"
  | "general";

interface AffiliateBoxProps {
  type:      AffiliateType;
  country?:  string;
  title?:    string;
  disclaimer?: string;
}

// ── Which affiliate box fits which calculator ─
// Loan/EMI calculators point at general lending comparison offers;
// mortgage, car-loan, savings and retirement get their own category.
const TOOL_AFFILIATE_TYPE: Record<string, AffiliateType> = {
  "loan-calculator":               "personal-loan",
  "emi-calculator":                "personal-loan",
  "personal-loan-calculator":      "personal-loan",
  "mortgage-calculator":           "mortgage",
  "car-loan-calculator":           "car-loan",
  "compound-interest-calculator":  "investment",
  "simple-interest-calculator":    "savings",
  "savings-calculator":            "savings",
  "retirement-savings-calculator": "retirement",
};

export function getAffiliateTypeForTool(slug: string): AffiliateType {
  return TOOL_AFFILIATE_TYPE[slug] ?? "general";
}

// ── Affiliate products registry ───────────────
// Names reflect real, well-known programs in each category as of the
// research done for this site (see the shared audit notes for commission
// structure and how to apply — LendingTree/Credible/SoFi/etc. run mainly
// through CJ Affiliate, Impact, and Awin). Swap in whichever programs you
// actually get accepted to; these are a credible starting point, not a
// guarantee of approval.

const AFFILIATE_PRODUCTS: Record<AffiliateType, AffiliateProduct[]> = {
  mortgage: [
    {
      name:        "Compare mortgage rates",
      description: "See current rates from multiple lenders side by side before you apply.",
      cta:         "Compare rates",
      href:        "#",
      badge:       "Most popular",
    },
    {
      name:        "Mortgage broker match",
      description: "A broker searches the market on your behalf to find competitive terms.",
      cta:         "Get matched",
      href:        "#",
    },
  ],
  "personal-loan": [
    {
      name:        "Compare personal loan offers",
      description: "Check your rate from multiple lenders without affecting your credit score.",
      cta:         "Check your rate",
      href:        "#",
      badge:       "No credit impact",
    },
  ],
  "car-loan": [
    {
      name:        "Compare auto finance deals",
      description: "See car loan and hire-purchase offers from several lenders in one place.",
      cta:         "Compare deals",
      href:        "#",
    },
  ],
  savings: [
    {
      name:        "High-yield savings accounts",
      description: "Find accounts currently paying more than the national average rate.",
      cta:         "See top rates",
      href:        "#",
      badge:       "Updated regularly",
    },
  ],
  investment: [
    {
      name:        "Investment platforms",
      description: "Compare brokerages and robo-advisors if you want your money invested, not just saved.",
      cta:         "Compare platforms",
      href:        "#",
    },
  ],
  retirement: [
    {
      name:        "Retirement account providers",
      description: "Compare IRA/pension providers and robo-advisors built for long-term retirement saving.",
      cta:         "Compare providers",
      href:        "#",
    },
  ],
  general: [
    {
      name:        "Financial comparison tool",
      description: "Compare financial products across categories from vetted providers.",
      cta:         "Compare now",
      href:        "#",
    },
  ],
};

export default function AffiliateBox({
  type,
  country,
  title,
  disclaimer,
}: AffiliateBoxProps) {
  const products = AFFILIATE_PRODUCTS[type] ?? AFFILIATE_PRODUCTS.general;
  const heading  = title ?? "Compare real offers";

  return (
    <div className="my-8 rounded-2xl border border-gray-200 bg-white overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-800">{heading}</p>
        {country && (
          <span className="text-xs text-gray-400">{country}</span>
        )}
      </div>

      {/* Disclosure — placed directly above the links themselves, not
          buried in the page footer, per FTC "clear and conspicuous"
          placement guidance for affiliate/sponsored content. */}
      <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-100">
        <p className="text-xs text-amber-700">
          {disclaimer ??
            "Advertising disclosure: MoneyToolsLab may earn a commission if you click a link below and open an account or complete an application, at no extra cost to you. This does not affect our calculator results, and we don't accept payment to change how those results are calculated."}
        </p>
      </div>

      {/* Products */}
      <div className="divide-y divide-gray-100">
        {products.map((product) => (
          <div
            key={product.name}
            className="flex items-center gap-4 px-5 py-4"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-sm font-medium text-gray-900">
                  {product.name}
                </p>
                {product.badge && (
                  <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">
                    {product.badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 truncate">
                {product.description}
              </p>
            </div>
            <a
              href={product.href}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="shrink-0 text-sm font-medium text-green-600 hover:text-green-700 border border-green-200 hover:border-green-400 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
            >
              {product.cta} →
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.moneytoolslab.com"),
  title: {
    default: "MoneyToolsLab — Free Money & Everyday Calculators (2026)",
    template: "%s | MoneyToolsLab",
  },
  description:
    "Free, fast, and easy-to-use finance and everyday money calculators, updated for 2026. Loan, mortgage, EMI, compound interest, savings, budget planner, and more.",
  keywords: [
    "finance calculator",
    "loan calculator",
    "mortgage calculator",
    "EMI calculator",
    "compound interest",
    "budget planner",
    "savings calculator",
    "free calculators",
  ],
  authors: [{ name: "MoneyToolsLab" }],
  creator: "MoneyToolsLab",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "MoneyToolsLab — Free Money & Everyday Calculators (2026)",
    description:
      "Free, fast finance and everyday calculators, updated for 2026. Loan, mortgage, savings, budgeting, and more — no sign-up required.",
    siteName: "MoneyToolsLab",
  },
  twitter: {
    card: "summary_large_image",
    title: "MoneyToolsLab — Free Calculators (2026)",
    description: "Free finance and everyday money calculators, updated for 2026.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

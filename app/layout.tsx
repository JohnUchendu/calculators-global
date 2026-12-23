import Measurement from "@/components/Measurement";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.moneytoolslab.com"),
  title: {
    default: "MoneyToolsLab — Free Money & Everyday Calculators",
    template: "%s | MoneyToolsLab",
  },
  description:
    "Free, fast, and easy-to-use finance and everyday money calculators. Loan, mortgage, EMI, compound interest, savings, and more.",
  keywords: [
    "finance calculator",
    "loan calculator",
    "mortgage calculator",
    "EMI calculator",
    "compound interest",
    "savings calculator",
    "free calculators",
  ],
  authors: [{ name: "MoneyToolsLab" }],
  creator: "MoneyToolsLab",
  other: {
    "google-adsense-account": "ca-pub-5567288325611826",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "MoneyToolsLab — Free Money & Everyday Calculators",
    description:
      "Free, fast finance and everyday calculators. Loan, mortgage, savings, retirement, and more — no sign-up required.",
    siteName: "MoneyToolsLab",
  },
  twitter: {
    card: "summary_large_image",
    title: "MoneyToolsLab — Free Calculators",
    description: "Free finance and everyday money calculators.",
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
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>{children}<Measurement /></body>
    </html>
  );
}

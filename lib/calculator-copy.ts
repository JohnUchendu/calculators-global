import type { Tool } from "@/lib/constants";
import type { GeoConfig } from "@/lib/geo";

// Keep metadata, on-page headings and regional wording consistent.
export function getCalculatorCopy(tool: Tool, geo: GeoConfig) {
  const region =
    geo.key === "global"
      ? ""
      : geo.key === "uk"
        ? " UK"
        : geo.key === "us"
          ? " US"
          : ` ${geo.label}`;
  const names: Record<string, string> = {
    "car-loan-calculator":
      geo.key === "us"
        ? "Auto Loan Calculator"
        : geo.key === "uk"
          ? "Car Finance Calculator"
          : "Car Loan Calculator",
  };
  const name = names[tool.slug] ?? tool.title;
  const headings: Record<string, string> = {
    "car-loan-calculator": `${name}${region}`,
    "loan-calculator": `Loan Calculator${region}`,
    "personal-loan-calculator": `Personal Loan Calculator${region}`,
  };
  const heading = headings[tool.slug] ?? `${name}${region}`;
  const suffixes: Record<string, string> = {
    "car-loan-calculator":
      geo.key === "global" ? "Auto Loan Payments" : "Monthly Car Payments",
    "loan-calculator": "Monthly Payments & Interest",
    "personal-loan-calculator": "Monthly Repayments",
    "mortgage-calculator": "Monthly Payments",
    "emi-calculator": "Monthly Loan Payments",
    "compound-interest-calculator": "Growth & Contributions",
    "simple-interest-calculator": "Interest Earned",
    "savings-calculator": "Monthly Deposits & Growth",
    "retirement-savings-calculator": "Estimate Your Savings",
  };
  const descriptions: Record<string, string> = {
    "car-loan-calculator":
      "Estimate monthly car payments, total interest and financing cost. Include trade-in, tax and fees. Compare terms and view your balance.",
    "loan-calculator":
      "Calculate monthly payments, total interest and total repayment. Compare terms and see how extra payments affect your payoff date.",
    "personal-loan-calculator":
      "Estimate monthly personal loan repayments, total interest and total cost. Enter the loan amount, annual interest rate and repayment term.",
  };
  const description = descriptions[tool.slug] ?? tool.description;
  const localDescription =
    geo.key === "global"
      ? description
      : `${description} For ${geo.key === "uk" || geo.key === "us" ? "the " : ""}${geo.label} in ${geo.currency}.`;
  return {
    heading,
    title: suffixes[tool.slug]
      ? `${heading} – ${suffixes[tool.slug]}`
      : heading,
    description: localDescription,
  };
}

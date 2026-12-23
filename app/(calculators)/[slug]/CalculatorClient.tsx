// app/(calculators)/[slug]/CalculatorClient.tsx
"use client";

import LoanPlanner from "@/components/calculator/LoanPlanner";
import {
  EmiCalculatorGeo,
  MortgageCalculatorGeo,
  CompoundInterestCalculatorGeo,
  SimpleInterestCalculatorGeo,
  SavingsCalculatorGeo,
  RetirementSavingsCalculatorGeo,
} from "@/components/calculator/GeoCalculatorPage";
import { GeoKey } from "@/lib/geo";

type CalcComponent = React.ComponentType<{ geoKey: GeoKey }>;

const CALCULATOR_REGISTRY: Record<string, CalcComponent> = {
  "loan-calculator": ({ geoKey }) => (
    <LoanPlanner geoKey={geoKey} slug="loan-calculator" />
  ),
  "emi-calculator": EmiCalculatorGeo,
  "mortgage-calculator": MortgageCalculatorGeo,
  "personal-loan-calculator": ({ geoKey }) => (
    <LoanPlanner geoKey={geoKey} slug="personal-loan-calculator" />
  ),
  "car-loan-calculator": ({ geoKey }) => (
    <LoanPlanner geoKey={geoKey} slug="car-loan-calculator" />
  ),
  "compound-interest-calculator": CompoundInterestCalculatorGeo,
  "simple-interest-calculator": SimpleInterestCalculatorGeo,
  "savings-calculator": SavingsCalculatorGeo,
  "retirement-savings-calculator": RetirementSavingsCalculatorGeo,
};

export default function CalculatorClient({
  baseSlug,
  geoKey,
}: {
  baseSlug: string;
  geoKey: GeoKey;
}) {
  const Calculator = CALCULATOR_REGISTRY[baseSlug];

  if (!Calculator) {
    return <div>Calculator not found</div>; // or throw notFound() but since it's client, better to handle gracefully
  }

  return <Calculator geoKey={geoKey} />;
}

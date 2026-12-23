// ─────────────────────────────────────────────
//  SEO utilities
//  generateMetadata, structured content blocks,
//  FAQ data, internal links — all in one place.
// ─────────────────────────────────────────────

import { formatGeo, type GeoConfig } from "@/lib/geo";
import { calculateLoanSummary } from "@/lib/calculators/loan";

export interface FaqItem {
  q: string;
  a: string;
}

export interface SeoContent {
  intro: string; // 1 paragraph — what it is
  howItWorks: string; // 1 paragraph — how to use it
  example: string; // 1 paragraph — worked example
  faqs: FaqItem[]; // 2–4 FAQs
  relatedSlugs: string[]; // internal links to show
}

export const RELATED_TOOLS: Record<string, string[]> = {
  "loan-calculator": [
    "emi-calculator",
    "mortgage-calculator",
    "compound-interest-calculator",
    "savings-calculator",
  ],
  "emi-calculator": [
    "loan-calculator",
    "personal-loan-calculator",
    "car-loan-calculator",
    "simple-interest-calculator",
  ],
  "mortgage-calculator": [
    "loan-calculator",
    "compound-interest-calculator",
    "savings-calculator",
    "retirement-savings-calculator",
  ],
  "personal-loan-calculator": ["loan-calculator", "emi-calculator"],
  "car-loan-calculator": [
    "loan-calculator",
    "emi-calculator",
    "personal-loan-calculator",
    "savings-calculator",
  ],
  "compound-interest-calculator": [
    "simple-interest-calculator",
    "savings-calculator",
    "retirement-savings-calculator",
  ],
  "simple-interest-calculator": [
    "compound-interest-calculator",
    "loan-calculator",
    "savings-calculator",
  ],
  "savings-calculator": [
    "compound-interest-calculator",
    "retirement-savings-calculator",
  ],
  "retirement-savings-calculator": [
    "savings-calculator",
    "compound-interest-calculator",
  ],
};

import {
  calculateCompoundInterest,
  calculateSimpleInterest,
} from "@/lib/calculators/interest";
import {
  calculateSavings,
  calculateRetirement,
} from "@/lib/calculators/savings";

export function getSeoContent(slug: string, geo: GeoConfig): SeoContent {
  const d = geo.defaults;
  const fmt = (amount: number) => formatGeo(amount, geo);
  const relatedSlugs = RELATED_TOOLS[slug];
  const car = slug === "car-loan-calculator";
  const regional = {
    global:
      "Use a single currency throughout. The dollar sign is illustrative and no exchange rate is applied.",
    nigeria:
      "For a naira quote, ask whether interest is calculated on the original amount or a reducing balance. Convert a monthly reducing rate to a nominal annual percentage by multiplying by 12.",
    uk: car
      ? "For a UK hire purchase quote, include financed arrangement fees. A PCP deal with an optional final balloon needs a separate calculation."
      : "For a sterling quote, distinguish the contractual rate from a representative APR that includes fees. For a fixed introductory period, rerun the balance when it ends.",
    us: car
      ? "Use your dealer’s itemized out-the-door price. If your state gives a trade-in credit, set the tax rate to zero and put the actual tax in fees. Avoid counting title fees twice."
      : "For a US quote, compare principal and interest separately from escrow and origination costs. A disclosed APR can include charges outside the note rate.",
    canada:
      "For a Canadian nominal rate compounded semi-annually, convert it to a monthly equivalent first. For example, enter 5.926% for a 6% rate, using 1200 × ((1 + 0.06/2)^(1/6) − 1).",
  }[geo.key];
  if (
    [
      "loan-calculator",
      "personal-loan-calculator",
      "emi-calculator",
      "mortgage-calculator",
      "car-loan-calculator",
    ].includes(slug)
  ) {
    const mortgage = slug === "mortgage-calculator";
    const personal = slug === "personal-loan-calculator";
    const termMonths = mortgage
      ? 360
      : car || slug === "emi-calculator"
        ? 60
        : personal
          ? 24
          : 36;
    const annualRate = mortgage
      ? d.mortgageRate
      : car
        ? d.carLoanRate
        : personal
          ? d.personalLoanRate
          : d.annualRate;
    const principal = mortgage
      ? d.propertyValue - d.downPayment
      : d.loanAmount * (car ? 2 : 1);
    const result = calculateLoanSummary({ principal, annualRate, termMonths });
    const intro = {
      "car-loan-calculator":
        "Start with the agreed purchase price. Add financed fees and sales tax, then subtract cash down and positive trade-in equity. Vehicle cost includes the value surrendered in trade plus cash and repayments.",
      "personal-loan-calculator":
        "Compare the amount you receive with the amount you owe. If a fee is withheld, enter the full principal and compare the repayments with the smaller cash payout.",
      "loan-calculator":
        "Compare a shorter contract with a longer one. Add a recurring payment to see how much interest you could save and when the balance reaches zero.",
      "emi-calculator":
        "An equated monthly instalment combines interest on the outstanding debt with principal repayment. As the balance falls, more of each instalment pays down the debt.",
      "mortgage-calculator":
        "Subtract your deposit from the property price to find the mortgage balance. Loan-to-value equals that balance divided by the property price. Budget separately for taxes, insurance and maintenance.",
    }[slug]!;
    return {
      relatedSlugs,
      intro,
      howItWorks:
        "Enter the amount, nominal annual rate and term. With monthly rate r = annual percentage / 1200 and n payments, payment = principal × r / (1 − (1 + r)⁻ⁿ). At zero interest divide principal by n. Payments occur at month-end. " +
        regional,
      example:
        (car
          ? "A vehicle priced at " +
            fmt(d.loanAmount * 2.5) +
            " with " +
            fmt(d.loanAmount / 2) +
            " down and no other charges leaves "
          : "Borrowing ") +
        fmt(principal) +
        " at an illustrative " +
        annualRate +
        "% for " +
        termMonths +
        " months gives about " +
        fmt(result.monthlyPayment) +
        " per month and " +
        fmt(result.totalInterest) +
        " interest. Total repayment is about " +
        fmt(result.totalPayment) +
        ".",
      faqs: [
        {
          q: "Why might a quote differ?",
          a: "The model uses a fixed rate and equal monthly intervals. Daily accrual, variable rates, upfront charges and rounding each payment can change the total.",
        },
        car || personal || slug === "loan-calculator"
          ? {
              q: "What happens to extra payments?",
              a: "They reduce principal immediately after each scheduled instalment. The last payment is capped at the amount owed. Check for prepayment charges.",
            }
          : {
              q: "Can I use a flat interest rate?",
              a: "No. This formula charges interest on the remaining balance. A flat rate applies to the original principal throughout.",
            },
      ],
    };
  }

  const saving = slug === "savings-calculator";
  const retirement = slug === "retirement-savings-calculator";
  const simple = slug === "simple-interest-calculator";
  const principal = d.savings;
  const annualRate = retirement ? 7 : d.annualRate;
  const years = retirement ? 30 : simple ? 3 : 10;
  const monthlyContribution = simple ? 0 : d.monthlyContribution;
  const inputs = { principal, annualRate, years, monthlyContribution };
  const amount = simple
    ? calculateSimpleInterest(inputs).totalAmount
    : retirement
      ? calculateRetirement({
          currentAge: 35,
          retirementAge: 65,
          currentSavings: principal,
          monthlyContribution,
          annualReturn: annualRate,
          inflationRate: 3,
          desiredMonthlyIncome: d.retirementMonthlyIncome,
          retirementDuration: 25,
        }).projectedNestEgg
      : saving
        ? calculateSavings({ ...inputs, initialDeposit: principal }).futureValue
        : calculateCompoundInterest({ ...inputs, frequency: "monthly" })
            .totalAmount;
  const context = {
    global: "Keep deposits and withdrawals in the same currency.",
    us: "If your US bank quotes APY, convert it to a nominal rate for monthly compounding. A 5% APY corresponds to about 4.89% nominal.",
    uk: "For a UK savings account quoting AER, use annual compounding or convert to monthly nominal using 1200 × ((1 + AER/100)^(1/12) − 1).",
    nigeria:
      "For a naira fixed deposit, check the maturity date and whether the bank pays interest out or rolls it into the next term. Model a payout as simple interest.",
    canada:
      "When comparing Canadian GICs, check whether interest is paid out or reinvested. Run each renewal separately if the rate changes and keep the balance in CAD.",
  }[geo.key];
  return {
    relatedSlugs,
    intro: simple
      ? "Simple interest accrues only on your starting principal. It suits a single deposit with interest paid out."
      : retirement
        ? "Estimate the savings available at retirement and compare them with the cost of funding your chosen income. The projection assumes steady returns."
        : saving
          ? "Separate what you save each month from what the account earns. Try a smaller deposit to see how much of the final balance depends on contributions."
          : "Compare how often earned interest joins your starting balance. Holding the nominal rate fixed while changing frequency changes the effective annual return.",
    howItWorks:
      (simple
        ? "Multiply principal by annual percentage divided by 100 and by years. Add that interest to principal for the total."
        : "Enter the initial balance, monthly deposit, rate and time horizon. Each month, multiply the previous balance by one plus the monthly rate, then add the deposit. " +
          (retirement
            ? "The income target rises with inflation until retirement. The spending estimate uses annual withdrawals and an approximate real return."
            : saving
              ? "The rate is the annual percentage divided by 1200."
              : "For n periods a year and annual decimal rate r, the monthly equivalent is (1 + r/n)^(n/12) − 1.")) +
      " " +
      context,
    example:
      "Start with " +
      fmt(principal) +
      (simple ? "" : " and add " + fmt(monthlyContribution) + " each month") +
      " at an illustrative " +
      annualRate +
      "% for " +
      years +
      " years" +
      (simple ? "" : " with monthly compounding") +
      ". The estimated balance is " +
      fmt(amount) +
      ".",
    faqs: [
      {
        q: "Is the result guaranteed?",
        a: "No. The rate stays constant in the example. Taxes, fees and changes in purchasing power can reduce what the balance buys.",
      },
      {
        q: "How can I check the estimate?",
        a: simple
          ? "Double the term with the same rate. Interest should double while the original deposit stays fixed."
          : "Set the return to zero. The balance should equal your initial amount plus the number of months times the monthly deposit.",
      },
    ],
  };
}

// ─────────────────────────────────────────────
//  Loan calculation library
//  All 5 loan tools (Loan, EMI, Personal, Car,
//  Mortgage) import from this file.
// ─────────────────────────────────────────────

// ── Core types ───────────────────────────────

export interface LoanInputs {
  principal: number;      // loan amount
  annualRate: number;     // annual interest rate as a percentage, e.g. 7.5
  extraMonthly?: number;
  termMonths: number;     // loan duration in months
}

export interface LoanSummary {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  totalPrincipal: number;
  effectiveRate: number;  // monthly rate used
}

export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface MortgageInputs extends LoanInputs {
  propertyValue: number;
  downPayment: number;    // as a dollar amount
}

export interface MortgageSummary extends LoanSummary {
  loanToValue: number;    // LTV percentage
  downPaymentPct: number;
}

// ── Core EMI formula ─────────────────────────
//
//        P × r × (1 + r)^n
// EMI = ─────────────────────
//         (1 + r)^n − 1
//
// Where:
//   P = principal
//   r = monthly interest rate (annual / 12 / 100)
//   n = number of months

function valid({ principal, annualRate, termMonths, extraMonthly = 0 }: LoanInputs) {
  return Number.isFinite(principal) && principal > 0 &&
    Number.isFinite(annualRate) && annualRate >= 0 && annualRate <= 100 &&
    Number.isInteger(termMonths) && termMonths > 0 && termMonths <= 600 &&
    Number.isFinite(extraMonthly) && extraMonthly >= 0;
}

export function calculateMonthlyPayment(inputs: LoanInputs): number {
  if (!valid(inputs)) return 0;
  const { principal, annualRate, termMonths } = inputs;
  const r = annualRate / 1200;
  // Avoid subtracting nearly equal numbers for very small rates.
  return r ? principal * r / -Math.expm1(-termMonths * Math.log1p(r)) : principal / termMonths;
}

export function generateAmortization(inputs: LoanInputs): AmortizationRow[] {
  if (!valid(inputs)) return [];
  const payment = calculateMonthlyPayment(inputs) + (inputs.extraMonthly ?? 0);
  const rows: AmortizationRow[] = [];
  let balance = inputs.principal;
  for (let month = 1; month <= inputs.termMonths && balance > 0; month++) {
    const interest = balance * (inputs.annualRate / 1200);
    const principal = month === inputs.termMonths || payment >= balance + interest - 1e-8
      ? balance : payment - interest;
    balance -= principal;
    rows.push({ month, interest, principal, balance, payment: principal + interest });
  }
  return rows;
}

export function calculateLoanSummary(inputs: LoanInputs): LoanSummary {
  const rows = generateAmortization(inputs);
  const totalInterest = rows.reduce((sum, row) => sum + row.interest, 0);
  const totalPrincipal = rows.length ? inputs.principal : 0;
  return {
    monthlyPayment: rows[0]?.payment ?? 0,
    totalPayment: totalPrincipal + totalInterest,
    totalInterest, totalPrincipal,
    effectiveRate: rows.length ? inputs.annualRate / 1200 : 0,
  };
}

export interface YearlyAmortizationRow {
  year: number;
  totalPayment: number;
  totalPrincipal: number;
  totalInterest: number;
  closingBalance: number;
}

export function generateYearlyAmortization(inputs: LoanInputs): YearlyAmortizationRow[] {
  const monthly = generateAmortization(inputs);
  const yearly: YearlyAmortizationRow[] = [];

  for (let yearIdx = 0; ; yearIdx++) {
    const start = yearIdx * 12;
    const end   = start + 12;
    const slice = monthly.slice(start, end);
    if (slice.length === 0) break;

    yearly.push({
      year:           yearIdx + 1,
      totalPayment:   slice.reduce((s, r) => s + r.payment, 0),
      totalPrincipal: slice.reduce((s, r) => s + r.principal, 0),
      totalInterest:  slice.reduce((s, r) => s + r.interest, 0),
      closingBalance: slice[slice.length - 1].balance,
    });
  }

  return yearly;
}

// ── Mortgage-specific ─────────────────────────

export function calculateMortgage(inputs: MortgageInputs): MortgageSummary {
  const { propertyValue, downPayment } = inputs;
  const loanInputs: LoanInputs = {
    principal: inputs.principal,
    annualRate: inputs.annualRate,
    termMonths: inputs.termMonths,
  };

  const base = calculateLoanSummary(loanInputs);
  const ltv  = propertyValue > 0 ? (inputs.principal / propertyValue) * 100 : 0;
  const dpPct = propertyValue > 0 ? (downPayment / propertyValue) * 100 : 0;

  return {
    ...base,
    loanToValue:    ltv,
    downPaymentPct: dpPct,
  };
}

// ── Helper: convert years ↔ months ───────────

export function yearsToMonths(years: number): number {
  return Math.round(years * 12);
}

export function monthsToYears(months: number): number {
  return months / 12;
}

// ── Common select options ─────────────────────

export const LOAN_TERM_OPTIONS = [
  { value: "12",  label: "1 year"   },
  { value: "24",  label: "2 years"  },
  { value: "36",  label: "3 years"  },
  { value: "48",  label: "4 years"  },
  { value: "60",  label: "5 years"  },
  { value: "72",  label: "6 years"  },
  { value: "84",  label: "7 years"  },
  { value: "96",  label: "8 years"  },
  { value: "108", label: "9 years"  },
  { value: "120", label: "10 years" },
  { value: "180", label: "15 years" },
  { value: "240", label: "20 years" },
  { value: "300", label: "25 years" },
  { value: "360", label: "30 years" },
];

export const MORTGAGE_TERM_OPTIONS = [
  { value: "60",  label: "5 years"  },
  { value: "120", label: "10 years" },
  { value: "180", label: "15 years" },
  { value: "240", label: "20 years" },
  { value: "300", label: "25 years" },
  { value: "360", label: "30 years" },
];
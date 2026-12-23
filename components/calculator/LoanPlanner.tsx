"use client";

import { useState } from "react";
import { CalculatorShell, CalculatorLayout } from "@/components/calculator";
import { getToolBySlug } from "@/lib/constants";
import { GEO_CONFIGS, type GeoKey } from "@/lib/geo";
import {
  calculateLoanSummary,
  generateAmortization,
  generateYearlyAmortization,
} from "@/lib/calculators/loan";

export default function LoanPlanner({
  slug,
  geoKey,
}: {
  slug: string;
  geoKey: GeoKey;
}) {
  const car = slug === "car-loan-calculator";
  const personal = slug === "personal-loan-calculator";
  const tool = getToolBySlug(slug)!;
  const geo = GEO_CONFIGS[geoKey];
  const d = geo.defaults;
  const defaults = {
    price: String(d.loanAmount * (car ? 2.5 : 1)),
    deposit: String(car ? d.loanAmount / 2 : 0),
    trade: "0",
    fees: "0",
    tax: "0",
    extra: "0",
    rate: String(
      car ? d.carLoanRate : personal ? d.personalLoanRate : d.annualRate,
    ),
    months: car ? "60" : personal ? "24" : "36",
  };
  const [values, setValues] = useState(defaults);
  const [frequency, setFrequency] = useState<"Monthly" | "Yearly" | null>(null);
  const [message, setMessage] = useState("");
  const formatter = new Intl.NumberFormat(geo.locale, {
    style: "currency",
    currency: geo.currency,
  });
  const money = (value: number) => formatter.format(value);
  const upfront = Number(values.deposit) + Number(values.trade);
  const tax = (Number(values.price) * Number(values.tax)) / 100;
  const principal =
    Math.round(
      (Number(values.price) + tax + Number(values.fees) - upfront) * 100,
    ) / 100;
  const termMonths = Number(values.months);
  const inputs = {
    principal,
    termMonths,
    annualRate: Number(values.rate),
    extraMonthly: Number(values.extra),
  };
  type Key = keyof typeof defaults;
  function limit(key: Key) {
    if (key === "months") return 600;
    if (key === "rate" || key === "tax") return 100;
    return 1e12;
  }
  function invalid(key: Key) {
    const n = Number(values[key]);
    return (
      !values[key].trim() ||
      !Number.isFinite(n) ||
      n < 0 ||
      n > limit(key) ||
      (key === "months" && (!Number.isInteger(n) || n < 1)) ||
      (key === "price" && n <= 0)
    );
  }
  const valid = !(Object.keys(values) as Key[]).some(invalid) && principal >= 0;
  function field(key: Key, label: string) {
    return (
      <label className="block text-sm font-medium text-gray-700">
        {label}
        <input
          type="number"
          min={key === "months" ? 1 : 0}
          max={limit(key)}
          step={key === "months" ? 1 : "any"}
          value={values[key]}
          aria-invalid={invalid(key)}
          className="mt-1 block w-full rounded-lg border border-gray-300 p-2 focus:ring-2 focus:ring-blue-600 aria-invalid:border-red-600"
          onChange={(e) => {
            setValues({ ...values, [key]: e.target.value });
            setMessage("");
          }}
        />
      </label>
    );
  }
  const rows = valid ? generateAmortization(inputs) : [];
  const summary = calculateLoanSummary(inputs);
  const cost = summary.totalPayment + upfront;
  const details = [
    ["Monthly payment including extra", summary.monthlyPayment],
    ["Loan amount", principal],
    ["Total interest", summary.totalInterest],
    ["Total repayment", summary.totalPayment],
    ...(car
      ? [
          ["Sales tax", tax],
          ["Total vehicle cost including trade-in", cost],
        ]
      : []),
  ] as [string, number][];
  const report = [
    tool.title + " (" + geo.currency + ")",
    values.rate + "% annually over " + termMonths + " months",
    ...details.map(([name, value]) => name + ": " + money(value)),
    "Payoff in " + rows.length + " months",
    "https://www.moneytoolslab.com/" + slug + geo.urlSuffix,
  ].join("\n");
  const button =
    "rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100";
  const schedule =
    frequency === "Yearly"
      ? generateYearlyAmortization(inputs).map((row) => ({
          month: row.year,
          payment: row.totalPayment,
          principal: row.totalPrincipal,
          interest: row.totalInterest,
          balance: row.closingBalance,
        }))
      : rows;
  return (
    <CalculatorShell tool={tool} geoKey={geoKey}>
      <CalculatorLayout
        inputs={
          <>
            <p className="text-sm">
              Amounts in {geo.currency}. Replace sample rates with your quote.
            </p>
            {field("price", car ? "Vehicle purchase price" : "Loan amount")}
            {car && (
              <>
                {field("deposit", geoKey === "uk" ? "Deposit" : "Down payment")}
                {field("trade", "Net trade-in value")}
                {field("tax", "Sales tax (%)")}
                {field("fees", "Financed fees")}
                <p className="text-sm">
                  Tax applies to the full price before trade-in. Use zero for
                  tax-inclusive prices. For a different tax base, enter the
                  quoted tax amount with fees instead.
                </p>
              </>
            )}
            {field("rate", "Annual interest rate (%)")}
            {field("months", "Term (months)")}
            {field("extra", "Extra monthly principal")}
            <button
              className={button}
              onClick={() => {
                setValues(defaults);
                setMessage("");
                setFrequency(null);
              }}
            >
              Reset
            </button>
          </>
        }
        results={
          !valid ? (
            <p role="alert">
              Enter a positive price or loan, whole months from 1 to 600, rates
              from 0 to 100% and nonnegative amounts up to one trillion. Credits
              cannot exceed the purchase cost.
            </p>
          ) : (
            <>
              <div
                aria-live="polite"
                className="rounded-xl bg-blue-950 p-5 text-white"
              >
                {details.map(([name, value], i) => (
                  <div
                    key={name}
                    className="mb-3 flex flex-wrap justify-between gap-1"
                  >
                    <span>{name}</span>
                    <strong className={i === 0 ? "text-xl" : ""}>
                      {money(value)}
                    </strong>
                  </div>
                ))}
                <p>
                  {rows.length
                    ? "Paid off in " +
                      rows.length +
                      " months. Final payment " +
                      money(rows[rows.length - 1].payment)
                    : "No financing needed."}
                </p>
              </div>
              <button
                className={button}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(report);
                    setMessage("Copied results to share.");
                  } catch {
                    setMessage(report);
                  }
                }}
              >
                Copy results to share
              </button>
              <p
                role="status"
                className="whitespace-pre-line break-words text-sm"
              >
                {message}
              </p>
              {rows.length > 0 && (
                <>
                  <h2 className="font-semibold">Remaining loan balance</h2>
                  <svg
                    viewBox="0 0 300 100"
                    role="img"
                    aria-label={
                      "Balance falls from " +
                      money(principal) +
                      " to zero over " +
                      rows.length +
                      " months"
                    }
                  >
                    <polyline
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="3"
                      points={
                        "2,2 " +
                        rows
                          .map(
                            (row) =>
                              2 +
                              (row.month / rows.length) * 296 +
                              "," +
                              (98 - (row.balance / principal) * 96),
                          )
                          .join(" ")
                      }
                    />
                  </svg>
                  <div className="flex justify-between text-xs">
                    <span>Start · {money(principal)}</span>
                    <span>
                      Month {rows.length} · {money(0)}
                    </span>
                  </div>
                  <h2 className="font-semibold">
                    Compare terms with the same extra payment
                  </h2>
                  {Array.from(new Set([24, 36, 48, 60, 72, termMonths]))
                    .sort((a, b) => a - b)
                    .map((months) => {
                      const option = calculateLoanSummary({
                        ...inputs,
                        termMonths: months,
                      });
                      return (
                        <p className="border-b pb-2 text-sm" key={months}>
                          <strong>{months} months</strong> ·{" "}
                          {money(option.monthlyPayment)}/month ·{" "}
                          {money(option.totalInterest)} interest
                        </p>
                      );
                    })}
                </>
              )}
            </>
          )
        }
        below={
          valid &&
          rows.length > 0 && (
            <section>
              <h2 className="mb-3 font-semibold">Amortization schedule</h2>
              {(["Monthly", "Yearly"] as const).map((mode) => (
                <button
                  key={mode}
                  className={button + " mr-2 aria-pressed:bg-blue-200"}
                  aria-pressed={frequency === mode}
                  onClick={() => setFrequency(frequency === mode ? null : mode)}
                >
                  {mode}
                </button>
              ))}
              {frequency && (
                <div tabIndex={0} className="mt-3 max-h-96 overflow-auto">
                  <table className="w-full text-right text-sm">
                    <thead className="sticky top-0 bg-gray-100">
                      <tr>
                        {[
                          frequency === "Monthly" ? "Month" : "Year",
                          "Payment",
                          "Principal",
                          "Interest",
                          "Balance",
                        ].map((label) => (
                          <th scope="col" className="p-2" key={label}>
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {schedule.map((row) => (
                        <tr key={row.month}>
                          <th scope="row">{row.month}</th>
                          {[
                            row.payment,
                            row.principal,
                            row.interest,
                            row.balance,
                          ].map((value, i) => (
                            <td className="p-2" key={i}>
                              {money(value)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )
        }
      />
    </CalculatorShell>
  );
}

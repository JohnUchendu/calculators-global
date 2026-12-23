import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateLoanSummary,
  generateAmortization,
  generateYearlyAmortization,
} from "../lib/calculators/loan.ts";
import {
  calculateCompoundInterest,
  calculateSimpleInterest,
  generateCompoundGrowthTable,
} from "../lib/calculators/interest.ts";
import {
  calculateSavings,
  calculateRetirement,
} from "../lib/calculators/savings.ts";

const loan = { principal: 24000, annualRate: 6, termMonths: 60 };
const near = (a, b) =>
  assert.ok(Math.abs(a - b) < 0.005, a + " differs from " + b);

test("car quotes match published comparisons", () => {
  near(calculateLoanSummary(loan).monthlyPayment, 463.99);
  near(calculateLoanSummary(loan).totalInterest, 3839.23);
  near(
    calculateLoanSummary({ ...loan, termMonths: 48 }).totalInterest,
    3054.75,
  );
  near(
    calculateLoanSummary({
      ...loan,
      principal: 25000,
      annualRate: 5,
      termMonths: 48,
    }).totalInterest,
    2635.15,
  );
});
test("extra principal shortens term and caps final payment", () => {
  const extra = { ...loan, extraMonthly: 100 };
  const rows = generateAmortization(extra);
  assert.equal(rows.length, 48);
  near(rows[0].interest, 120);
  near(rows[0].principal, 443.99);
  near(calculateLoanSummary(extra).totalInterest, 3052.64);
  assert.equal(rows.at(-1).balance, 0);
  assert.ok(rows.at(-1).payment < rows[0].payment);
  near(
    generateYearlyAmortization(extra).reduce((s, r) => s + r.totalPrincipal, 0),
    24000,
  );
  near(
    calculateLoanSummary({ ...loan, extraMonthly: 30000 }).totalPayment,
    24120,
  );
});
test("zero and near zero rates", () => {
  for (const annualRate of [0, 1e-12]) {
    const summary = calculateLoanSummary({ ...loan, annualRate });
    near(summary.monthlyPayment, 400);
    near(summary.totalInterest, 0);
    assert.ok(summary.totalInterest >= 0);
  }
});
test("invalid terms and amounts do not produce negative interest", () => {
  for (const invalid of [
    { principal: -1 },
    { annualRate: NaN },
    { termMonths: 0 },
    { termMonths: 1.1 },
    { termMonths: Infinity },
    { extraMonthly: -1 },
  ]) {
    assert.deepEqual(generateAmortization({ ...loan, ...invalid }), []);
    assert.equal(
      calculateLoanSummary({ ...loan, ...invalid }).totalInterest,
      0,
    );
  }
});
test("interest and contribution timing agree across growth tables", () => {
  const inputs = {
    principal: 1000,
    annualRate: 5,
    years: 10,
    frequency: "annually",
  };
  near(calculateSimpleInterest(inputs).totalAmount, 1500);
  near(calculateCompoundInterest(inputs).totalAmount, 1628.89);
  for (const frequency of ["daily", "monthly", "annually"]) {
    const scenario = { ...inputs, frequency, monthlyContribution: 100 };
    near(
      calculateCompoundInterest(scenario).totalAmount,
      generateCompoundGrowthTable(scenario).at(-1).balance,
    );
  }
  near(
    calculateSavings({
      initialDeposit: 900,
      monthlyContribution: 400,
      annualRate: 0,
      years: 1,
    }).futureValue,
    5700,
  );
});
test("retirement contributions and purchasing power at zero nominal return", () => {
  const result = calculateRetirement({
    currentAge: 35,
    retirementAge: 65,
    currentSavings: 1000,
    monthlyContribution: 100,
    annualReturn: 0,
    inflationRate: 3,
    desiredMonthlyIncome: 1000,
    retirementDuration: 25,
  });
  near(result.projectedNestEgg, 37000);
  assert.ok(result.requiredNestEgg > result.inflationAdjustedIncome * 12 * 25);
});

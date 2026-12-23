
"use client";

import { useState, useMemo } from "react";
import {
  CalculatorShell,
  CalculatorLayout,
  InputField,
  SliderInput,
  SelectField,
  ResultCard,
  ResetButton,
  InfoBox,
} from "@/components/calculator";
import {
  calculateLoanSummary,
  calculateMortgage,
  MORTGAGE_TERM_OPTIONS,
} from "@/lib/calculators/loan";
import {
  calculateSimpleInterest,
  calculateCompoundInterest,
  COMPOUND_FREQUENCY_OPTIONS,
  type CompoundFrequency,
} from "@/lib/calculators/interest";
import {
  calculateSavings,
  calculateRetirement,
} from "@/lib/calculators/savings";
import { formatPercent } from "@/lib/formatters";
import { getToolBySlug } from "@/lib/constants";
import { GEO_CONFIGS, formatGeo, type GeoKey } from "@/lib/geo";

export function EmiCalculatorGeo({ geoKey }: { geoKey: GeoKey }) {
  const tool = getToolBySlug("emi-calculator")!;
  const geo  = GEO_CONFIGS[geoKey];
  const d    = geo.defaults;

  const [principal,  setPrincipal]  = useState(String(d.loanAmount));
  const [rate,       setRate]       = useState(String(d.annualRate));
  const [termMonths, setTermMonths] = useState("60");

  const inputs = useMemo(() => ({ principal: parseFloat(principal)||0, annualRate: parseFloat(rate)||0, termMonths: parseInt(termMonths)||0 }), [principal, rate, termMonths]);
  const summary = useMemo(() => calculateLoanSummary(inputs), [inputs]);
  const fmt = (v: number) => formatGeo(v, geo);

  return (
    <CalculatorShell tool={tool} geoKey={geoKey}>
      <CalculatorLayout
        inputs={
          <>
            <InputField label="Loan / principal amount" value={principal} onChange={setPrincipal} prefix={geo.currencySymbol} min={0} />
            <SliderInput label="Annual interest rate" value={parseFloat(rate)||0} onChange={(v)=>setRate(String(v))} min={0} max={50} step={0.1} suffix="%" />
            <SliderInput label="Loan tenure (months)" value={parseInt(termMonths)||0} onChange={(v)=>setTermMonths(String(v))} min={6} max={360} step={6} formatValue={(v)=>{const y=Math.floor(v/12);const m=v%12;return y===0?`${m}mo`:m===0?`${y}yr`:`${y}yr ${m}mo`;}} />
            <div className="flex justify-end"><ResetButton onReset={() => { setPrincipal(String(d.loanAmount)); setRate(String(d.annualRate)); setTermMonths("60"); }} /></div>
          </>
        }
        results={
          <>
            <ResultCard title="EMI Summary" items={[
              { label: "Monthly EMI",         value: fmt(summary.monthlyPayment), highlight: true },
              { label: "Principal amount",    value: fmt(summary.totalPrincipal)  },
              { label: "Total interest",      value: fmt(summary.totalInterest)   },
              { label: "Total amount payable",value: fmt(summary.totalPayment)    },
            ]} />
            <InfoBox variant="info" title={geo.key === "global" ? "About interest rates" : `Rates in ${geo.label}`}>{geo.seo.rateNote}</InfoBox>
          </>
        }
      />
    </CalculatorShell>
  );
}

// ── Mortgage Calculator Geo ───────────────────

export function MortgageCalculatorGeo({ geoKey }: { geoKey: GeoKey }) {
  const tool = getToolBySlug("mortgage-calculator")!;
  const geo  = GEO_CONFIGS[geoKey];
  const d    = geo.defaults;

  const [propertyValue, setPropertyValue] = useState(String(d.propertyValue));
  const [downPayment,   setDownPayment]   = useState(String(d.downPayment));
  const [rate,          setRate]          = useState(String(d.mortgageRate));
  const [termMonths,    setTermMonths]    = useState("360");

  const loanAmount = useMemo(() => Math.max((parseFloat(propertyValue)||0)-(parseFloat(downPayment)||0),0), [propertyValue, downPayment]);
  const mortgageInputs = useMemo(() => ({ principal: loanAmount, annualRate: parseFloat(rate)||0, termMonths: parseInt(termMonths)||0, propertyValue: parseFloat(propertyValue)||0, downPayment: parseFloat(downPayment)||0 }), [loanAmount, rate, termMonths, propertyValue, downPayment]);
  const summary = useMemo(() => calculateMortgage(mortgageInputs), [mortgageInputs]);
  const fmt = (v: number) => formatGeo(v, geo);

  return (
    <CalculatorShell tool={tool} geoKey={geoKey}>
      <CalculatorLayout
        inputs={
          <>
            <InputField label="Property value"  value={propertyValue} onChange={setPropertyValue} prefix={geo.currencySymbol} />
            <InputField label="Down payment"    value={downPayment}   onChange={setDownPayment}   prefix={geo.currencySymbol} />
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
              <p className="text-xs text-gray-400 mb-0.5">Mortgage amount</p>
              <p className="text-sm font-semibold text-gray-800">{fmt(loanAmount)}</p>
            </div>
            <SliderInput label="Annual interest rate" value={parseFloat(rate)||0} onChange={(v)=>setRate(String(v))} min={0} max={30} step={0.001} suffix="%" />
            <SelectField label="Mortgage term" value={termMonths} onChange={setTermMonths} options={MORTGAGE_TERM_OPTIONS} />
            <div className="flex justify-end"><ResetButton onReset={() => { setPropertyValue(String(d.propertyValue)); setDownPayment(String(d.downPayment)); setRate(String(d.mortgageRate)); setTermMonths("360"); }} /></div>
          </>
        }
        results={Number(downPayment) > Number(propertyValue) || Number(propertyValue) <= 0
          ? <p role="alert">Enter a positive property value and a deposit no larger than the property value.</p>
          : <>
            <ResultCard title="Mortgage Summary" items={[
              { label: "Monthly payment", value: fmt(summary.monthlyPayment), highlight: true },
              { label: "Total payment",   value: fmt(summary.totalPayment)   },
              { label: "Total interest",  value: fmt(summary.totalInterest)  },
              { label: "LTV ratio",       value: `${summary.loanToValue.toFixed(1)}%`, sublabel: "Loan divided by property value" },
            ]} />
            <div className="bg-white border border-gray-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Loan-to-value ratio</p>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
                <div className={`h-full rounded-full transition-all ${summary.loanToValue > 80 ? "bg-amber-400" : "bg-green-500"}`}
                  style={{ width: `${Math.min(summary.loanToValue, 100)}%` }} />
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>0%</span>
                <span className={`font-semibold ${summary.loanToValue > 80 ? "text-amber-600" : "text-green-600"}`}>{summary.loanToValue.toFixed(1)}% LTV</span>
                <span>100%</span>
              </div>
              {summary.loanToValue > 80 && (
                <p className="text-xs text-amber-600 mt-2">⚠️ Check whether your lender charges mortgage insurance. It is excluded here.</p>
              )}
            </div>
            <InfoBox variant="info" title="Mortgage assumptions">{geo.seo.rateNote}</InfoBox>
          </>
        }
      />
    </CalculatorShell>
  );
}

// ── Compound Interest Calculator Geo ──────────

export function CompoundInterestCalculatorGeo({ geoKey }: { geoKey: GeoKey }) {
  const tool = getToolBySlug("compound-interest-calculator")!;
  const geo  = GEO_CONFIGS[geoKey];
  const d    = geo.defaults;

  const [principal,    setPrincipal]    = useState(String(d.savings));
  const [rate,         setRate]         = useState(String(d.annualRate));
  const [years,        setYears]        = useState("10");
  const [frequency,    setFrequency]    = useState<CompoundFrequency>("monthly");
  const [contribution, setContribution] = useState(String(d.monthlyContribution));

  const inputs = useMemo(() => ({ principal: parseFloat(principal)||0, annualRate: parseFloat(rate)||0, years: parseInt(years)||0, frequency, monthlyContribution: parseFloat(contribution)||0 }), [principal, rate, years, frequency, contribution]);
  const result = useMemo(() => calculateCompoundInterest(inputs), [inputs]);
  const fmt = (v: number) => formatGeo(v, geo);

  return (
    <CalculatorShell tool={tool} geoKey={geoKey}>
      <CalculatorLayout
        inputs={
          <>
            <InputField label="Initial deposit"       value={principal}    onChange={setPrincipal}    prefix={geo.currencySymbol} />
            <InputField label="Monthly contribution"  value={contribution} onChange={setContribution} prefix={geo.currencySymbol} />
            <SliderInput label="Annual interest rate" value={parseFloat(rate)||0} onChange={(v)=>setRate(String(v))} min={0} max={30} step={0.1} suffix="%" />
            <SliderInput label="Time period"          value={parseInt(years)||0} onChange={(v)=>setYears(String(v))} min={1} max={50} step={1} formatValue={(v)=>`${v}yr`} />
            <SelectField label="Compounding frequency" value={frequency} onChange={(v)=>setFrequency(v as CompoundFrequency)} options={COMPOUND_FREQUENCY_OPTIONS} />
            <div className="flex justify-end"><ResetButton onReset={()=>{ setPrincipal(String(d.savings)); setRate(String(d.annualRate)); setYears("10"); setFrequency("monthly"); setContribution(String(d.monthlyContribution)); }} /></div>
          </>
        }
        results={
          <>
            <ResultCard title="Growth Summary" items={[
              { label: "Future value",         value: fmt(result.totalAmount),       highlight: true, sublabel: `after ${years} years` },
              { label: "Total interest earned",value: fmt(result.totalInterest)      },
              { label: "Total contributions",  value: fmt(result.totalContributions) },
              { label: "Effective annual rate",value: `${result.effectiveAnnualRate.toFixed(3)}%` },
            ]} />
          </>
        }
      />
    </CalculatorShell>
  );
}

// ── Savings Calculator Geo ────────────────────

export function SavingsCalculatorGeo({ geoKey }: { geoKey: GeoKey }) {
  const tool = getToolBySlug("savings-calculator")!;
  const geo  = GEO_CONFIGS[geoKey];
  const d    = geo.defaults;

  const [initialDeposit,      setInitialDeposit]      = useState(String(d.savings));
  const [monthlyContribution, setMonthlyContribution] = useState(String(d.monthlyContribution));
  const [rate,                setRate]                = useState(String(d.annualRate));
  const [years,               setYears]               = useState("10");

  const inputs = useMemo(() => ({ initialDeposit: parseFloat(initialDeposit)||0, monthlyContribution: parseFloat(monthlyContribution)||0, annualRate: parseFloat(rate)||0, years: parseInt(years)||0 }), [initialDeposit, monthlyContribution, rate, years]);
  const result = useMemo(() => calculateSavings(inputs), [inputs]);
  const fmt = (v: number) => formatGeo(v, geo);

  return (
    <CalculatorShell tool={tool} geoKey={geoKey}>
      <CalculatorLayout
        inputs={
          <>
            <InputField label="Initial deposit"       value={initialDeposit}      onChange={setInitialDeposit}      prefix={geo.currencySymbol} />
            <InputField label="Monthly contribution"  value={monthlyContribution} onChange={setMonthlyContribution} prefix={geo.currencySymbol} />
            <SliderInput label="Annual interest rate" value={parseFloat(rate)||0} onChange={(v)=>setRate(String(v))} min={0} max={20} step={0.1} suffix="%" />
            <SliderInput label="Savings period"       value={parseInt(years)||0}  onChange={(v)=>setYears(String(v))} min={1} max={40} step={1} formatValue={(v)=>`${v}yr`} />
            <div className="flex justify-end"><ResetButton onReset={()=>{ setInitialDeposit(String(d.savings)); setMonthlyContribution(String(d.monthlyContribution)); setRate(String(d.annualRate)); setYears("10"); }} /></div>
          </>
        }
        results={
          <>
            <ResultCard title="Savings Projection" items={[
              { label: "Future balance",    value: fmt(result.futureValue),          highlight: true, sublabel: `after ${years} years` },
              { label: "Total deposited",   value: fmt(result.totalDeposited)        },
              { label: "Interest earned",   value: fmt(result.totalInterestEarned)   },
            ]} />
          </>
        }
      />
    </CalculatorShell>
  );
}

// ── Retirement Savings Calculator Geo ─────────

export function RetirementSavingsCalculatorGeo({ geoKey }: { geoKey: GeoKey }) {
  const tool = getToolBySlug("retirement-savings-calculator")!;
  const geo  = GEO_CONFIGS[geoKey];
  const d    = geo.defaults;

  const [currentAge,           setCurrentAge]           = useState("30");
  const [retirementAge,        setRetirementAge]        = useState("65");
  const [currentSavings,       setCurrentSavings]       = useState(String(d.savings));
  const [monthlyContribution,  setMonthlyContribution]  = useState(String(d.monthlyContribution));
  const [annualReturn,         setAnnualReturn]         = useState("7");
  const [inflationRate,        setInflationRate]        = useState("3");
  const [desiredMonthlyIncome, setDesiredMonthlyIncome] = useState(String(d.retirementMonthlyIncome));
  const [retirementDuration, setRetirementDuration]   = useState("25");

  const inputs = useMemo(() => ({
    currentAge: parseInt(currentAge)||0, retirementAge: parseInt(retirementAge)||0,
    currentSavings: parseFloat(currentSavings)||0, monthlyContribution: parseFloat(monthlyContribution)||0,
    annualReturn: parseFloat(annualReturn)||0, inflationRate: parseFloat(inflationRate)||0,
    desiredMonthlyIncome: parseFloat(desiredMonthlyIncome)||0, retirementDuration: parseInt(retirementDuration)||0,
  }), [currentAge, retirementAge, currentSavings, monthlyContribution, annualReturn, inflationRate, desiredMonthlyIncome, retirementDuration]);

  const result   = useMemo(() => calculateRetirement(inputs), [inputs]);
  const fmt = (v: number) => formatGeo(v, geo);
  const onTrack  = result.shortfall <= 0;

  return (
    <CalculatorShell tool={tool} geoKey={geoKey}>
      <CalculatorLayout
        inputs={
          <>
            <div className="grid grid-cols-2 gap-3">
              <SliderInput label="Current age"    value={parseInt(currentAge)||0}    onChange={(v)=>setCurrentAge(String(v)) }    min={18} max={Math.min(70, Number(retirementAge)-1)} step={1} formatValue={(v)=>`${v}yrs`} />
              <SliderInput label="Retirement age" value={parseInt(retirementAge)||0} onChange={(v)=>setRetirementAge(String(v))} min={Math.max(40, Number(currentAge)+1)} max={80} step={1} formatValue={(v)=>`${v}yrs`} />
            </div>
            <InputField label="Current savings"                  value={currentSavings}       onChange={setCurrentSavings}       prefix={geo.currencySymbol} />
            <InputField label="Monthly contribution"             value={monthlyContribution}  onChange={setMonthlyContribution}  prefix={geo.currencySymbol} />
            <InputField label="Desired monthly retirement income" value={desiredMonthlyIncome} onChange={setDesiredMonthlyIncome} prefix={geo.currencySymbol} />
            <SliderInput label="Years in retirement" value={Number(retirementDuration)} onChange={v=>setRetirementDuration(String(v))} min={1} max={60} step={1} suffix=" years" />
            <div className="grid grid-cols-2 gap-3">
              <SliderInput label="Annual return"  value={parseFloat(annualReturn)||0}  onChange={(v)=>setAnnualReturn(String(v))}  min={0} max={15} step={0.5} suffix="%" />
              <SliderInput label="Inflation rate" value={parseFloat(inflationRate)||0} onChange={(v)=>setInflationRate(String(v))} min={0} max={10} step={0.5} suffix="%" />
            </div>
            <div className="flex justify-end"><ResetButton onReset={()=>{ setRetirementDuration("25"); setCurrentAge("30"); setRetirementAge("65"); setAnnualReturn("7"); setInflationRate("3"); setCurrentSavings(String(d.savings)); setMonthlyContribution(String(d.monthlyContribution)); setDesiredMonthlyIncome(String(d.retirementMonthlyIncome)); }} /></div>
          </>
        }
        results={
          <>
            <div className={`rounded-xl px-4 py-3 border text-sm font-medium flex items-center gap-2 ${onTrack ? "bg-green-50 border-green-200 text-green-700" : "bg-amber-50 border-amber-200 text-amber-700"}`}>
              <span>{onTrack ? "✅" : "⚠️"}</span>
              {onTrack ? `Estimated surplus of ${fmt(Math.abs(result.shortfall))}` : `Shortfall of ${fmt(Math.abs(result.shortfall))}`}
            </div>
            <ResultCard title="Retirement Projection" items={[
              { label: "Projected nest egg",          value: fmt(result.projectedNestEgg),              highlight: true, sublabel: `at age ${retirementAge}` },
              { label: "Required nest egg",           value: fmt(result.requiredNestEgg)                },
              { label: "Required monthly saving",     value: fmt(result.requiredMonthlyContribution),   sublabel: "to hit target" },
              { label: "Inflation-adjusted income",   value: fmt(result.inflationAdjustedIncome)        },
            ]} />
          </>
        }
      />
    </CalculatorShell>
  );
}

// ── Personal Loan + Car Loan Geo ──────────────

export function SimpleInterestCalculatorGeo({ geoKey }: { geoKey: GeoKey }) {
  const tool = getToolBySlug("simple-interest-calculator")!;
  const geo  = GEO_CONFIGS[geoKey];
  const d    = geo.defaults;

  const [principal, setPrincipal] = useState(String(d.savings));
  const [rate,      setRate]      = useState(String(d.annualRate));
  const [years,     setYears]     = useState("3");

  const result = useMemo(() => calculateSimpleInterest({ principal: parseFloat(principal)||0, annualRate: parseFloat(rate)||0, years: parseFloat(years)||0 }), [principal, rate, years]);
  const fmt = (v: number) => formatGeo(v, geo);

  return (
    <CalculatorShell tool={tool} geoKey={geoKey}>
      <CalculatorLayout
        inputs={
          <>
            <InputField  label="Principal amount"     value={principal} onChange={setPrincipal} prefix={geo.currencySymbol} />
            <SliderInput label="Annual interest rate" value={parseFloat(rate)||0} onChange={(v)=>setRate(String(v))} min={0} max={50} step={0.1} suffix="%" />
            <SliderInput label="Time period"          value={parseFloat(years)||0} onChange={(v)=>setYears(String(v))} min={0.5} max={30} step={0.5} formatValue={(v)=>`${v}yr`} />
            <div className="flex justify-end"><ResetButton onReset={()=>{ setPrincipal(String(d.savings)); setRate(String(d.annualRate)); setYears("3"); }} /></div>
          </>
        }
        results={
          <ResultCard title="Simple Interest Result" items={[
            { label: "Total interest",      value: fmt(result.interest),     highlight: true },
            { label: "Total amount (P + I)",value: fmt(result.totalAmount)   },
            { label: "Principal",           value: fmt(result.principal)     },
            { label: "Rate applied",        value: formatPercent(parseFloat(rate)||0) },
          ]} />
        }
      />
    </CalculatorShell>
  );
}
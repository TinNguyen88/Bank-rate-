import { LoanInput, LoanSummary, ScheduleRow, PrepaymentRow } from '../types/bank';

export function calculateLoan(input: LoanInput): LoanSummary {
  const {
    amount,
    termMonths,
    graceMonths,
    loanType,
    rateMode,
    fixedRate,
    promoRate,
    promoMonths,
    refRate,
    margin,
    processingFeePct,
    insuranceFeePct,
    prepayPenaltyY1,
    prepayPenaltyY2,
    prepayPenaltyY3,
  } = input;

  const floatingRate = refRate + margin;

  // Monthly interest rates array for each month 1..termMonths
  const monthlyRates: number[] = [];
  const phaseLabels: ('grace' | 'promo' | 'float')[] = [];

  for (let i = 1; i <= termMonths; i++) {
    let ratePct = 0;
    let phase: 'grace' | 'promo' | 'float' = 'float';

    if (i <= graceMonths) {
      phase = 'grace';
    }

    if (rateMode === 'fixed') {
      ratePct = fixedRate;
      if (i > graceMonths) phase = 'promo';
    } else {
      if (i <= promoMonths) {
        ratePct = promoRate;
        if (i > graceMonths) phase = 'promo';
      } else {
        ratePct = floatingRate;
        if (i > graceMonths) phase = 'float';
      }
    }

    monthlyRates.push(ratePct / 100 / 12);
    phaseLabels.push(phase);
  }

  // Build Schedule
  const schedule: ScheduleRow[] = [];
  let balance = amount;
  const repayMonths = Math.max(1, termMonths - graceMonths);
  const equalPrincipal = amount / repayMonths;
  let currentAnnuityPayment = 0;

  const now = new Date();

  for (let i = 1; i <= termMonths; i++) {
    const monthlyRate = monthlyRates[i - 1];
    const appliedRatePct = monthlyRate * 12 * 100;
    const inGrace = i <= graceMonths;

    // Date string estimation
    const rowDate = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const monthYearStr = `Thg ${rowDate.getMonth() + 1}/${rowDate.getFullYear()}`;

    if (inGrace) {
      const interest = balance * monthlyRate;
      const principal = 0;
      const payment = interest;

      schedule.push({
        period: i,
        monthYearStr,
        payment,
        principal,
        interest,
        balance,
        phase: 'grace',
        appliedRatePct,
      });
    } else {
      // Need recompute annuity payment if rate changes or right after grace period ends
      const isFirstRepayMonth = i === graceMonths + 1;
      const isRateChangeMonth = i > 1 && monthlyRates[i - 1] !== monthlyRates[i - 2];
      const remainingN = termMonths - i + 1;

      if (loanType === 'annuity') {
        if (isFirstRepayMonth || isRateChangeMonth) {
          if (monthlyRate === 0) {
            currentAnnuityPayment = balance / remainingN;
          } else {
            const factor = Math.pow(1 + monthlyRate, remainingN);
            currentAnnuityPayment = (balance * monthlyRate * factor) / (factor - 1);
          }
        }

        const interest = balance * monthlyRate;
        let principal = currentAnnuityPayment - interest;

        if (i === termMonths || principal > balance) {
          principal = balance;
        }

        balance = Math.max(0, balance - principal);
        const payment = principal + interest;

        schedule.push({
          period: i,
          monthYearStr,
          payment,
          principal,
          interest,
          balance,
          phase: phaseLabels[i - 1],
          appliedRatePct,
        });
      } else if (loanType === 'declining') {
        const interest = balance * monthlyRate;
        let principal = i === termMonths ? balance : equalPrincipal;

        balance = Math.max(0, balance - principal);
        const payment = principal + interest;

        schedule.push({
          period: i,
          monthYearStr,
          payment,
          principal,
          interest,
          balance,
          phase: phaseLabels[i - 1],
          appliedRatePct,
        });
      } else {
        // Bullet Loan (Gốc trả cuối kỳ)
        const interest = balance * monthlyRate;
        let principal = i === termMonths ? balance : 0;

        balance = Math.max(0, balance - principal);
        const payment = principal + interest;

        schedule.push({
          period: i,
          monthYearStr,
          payment,
          principal,
          interest,
          balance,
          phase: phaseLabels[i - 1],
          appliedRatePct,
        });
      }
    }
  }

  // Summary Metrics
  const firstPayment = schedule[0]?.payment || 0;
  const totalPayment = schedule.reduce((sum, r) => sum + r.payment, 0);
  const totalInterest = schedule.reduce((sum, r) => sum + r.interest, 0);
  const avgPayment = totalPayment / termMonths;

  // Post promo first payment if promo mode is selected
  let postPromoFirstPayment: number | undefined = undefined;
  if (rateMode === 'promo' && promoMonths > 0 && promoMonths < termMonths) {
    const floatStartIndex = Math.max(graceMonths, promoMonths);
    if (schedule[floatStartIndex]) {
      postPromoFirstPayment = schedule[floatStartIndex].payment;
    }
  }

  const avgMonthlyInterestAmount = totalInterest / termMonths;
  const avgAnnualInterestAmount = avgMonthlyInterestAmount * 12;

  // Conversion rate based on initial principal
  const avgAnnualInterestRateOnInitial = (avgAnnualInterestAmount / amount) * 100;

  // Net disbursement after upfront fees
  const processingFeeAmount = (processingFeePct / 100) * amount;
  const insuranceFeeAmount = (insuranceFeePct / 100) * amount;
  const netDisbursement = amount - processingFeeAmount - insuranceFeeAmount;

  // Calculate APR / EIR using Internal Rate of Return (IRR)
  const payments = schedule.map(r => r.payment);
  const monthlyIRR = solveMonthlyIRR(netDisbursement, payments);
  const effectiveAPR = (Math.pow(1 + monthlyIRR, 12) - 1) * 100;

  // Prepayment Penalty Table
  const prepaymentTable: PrepaymentRow[] = [];
  const years = Math.floor(termMonths / 12);

  for (let y = 1; y <= years; y++) {
    const periodIdx = y * 12;
    if (periodIdx > termMonths) break;

    const row = schedule[periodIdx - 1];
    const bal = row ? row.balance : 0;

    let penaltyPct = 0;
    if (y === 1) penaltyPct = prepayPenaltyY1;
    else if (y === 2) penaltyPct = prepayPenaltyY2;
    else penaltyPct = prepayPenaltyY3;

    const penaltyAmount = (bal * penaltyPct) / 100;
    const totalToPay = bal + penaltyAmount;

    prepaymentTable.push({
      year: y,
      month: periodIdx,
      balance: bal,
      penaltyPct,
      penaltyAmount,
      totalToPay,
    });
  }

  return {
    firstPayment,
    postPromoFirstPayment,
    avgPayment,
    totalPrincipal: amount,
    totalInterest,
    totalPayment,
    avgAnnualInterestRateOnInitial,
    avgMonthlyInterestAmount,
    avgAnnualInterestAmount,
    effectiveAPR,
    netDisbursement,
    schedule,
    prepaymentTable,
  };
}

/**
 * Bisection solver for monthly Internal Rate of Return (IRR)
 */
function solveMonthlyIRR(netDisbursement: number, payments: number[]): number {
  function npv(r: number): number {
    let sum = -netDisbursement;
    for (let i = 0; i < payments.length; i++) {
      sum += payments[i] / Math.pow(1 + r, i + 1);
    }
    return sum;
  }

  let lo = 0.00001;
  let hi = 0.2; // up to 20% / month

  let flo = npv(lo);
  for (let iter = 0; iter < 100; iter++) {
    const mid = (lo + hi) / 2;
    const fmid = npv(mid);

    if (Math.abs(fmid) < 0.01) return mid;

    if ((flo > 0) === (fmid > 0)) {
      lo = mid;
      flo = fmid;
    } else {
      hi = mid;
    }
  }

  return (lo + hi) / 2;
}

export function formatVND(n: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(n)) + ' đ';
}

export function formatVNDShort(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1e9) {
    const val = n / 1e9;
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(val) + ' tỷ';
  }
  if (abs >= 1e6) {
    const val = n / 1e6;
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(val) + ' triệu';
  }
  return new Intl.NumberFormat('vi-VN').format(Math.round(n)) + ' đ';
}

export function formatPct(n: number): string {
  return (
    new Intl.NumberFormat('vi-VN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n) + '%'
  );
}

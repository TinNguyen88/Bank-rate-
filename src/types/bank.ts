export type LoanCategory = 'housing' | 'car' | 'business' | 'personal' | 'savings';

export type BankGroup = 'state' | 'private' | 'foreign';

export interface BankRateInfo {
  id: string;
  bankName: string;
  bankCode: string; // e.g. VCB, TCB, BIDV
  shortName: string;
  group: BankGroup;
  logoBg: string;
  logoColor: string;
  category: LoanCategory;
  
  // Rate details
  promoRate: number; // %/year
  promoMonths: number; // months fixed promo
  refRate: number; // reference rate %/year
  margin: number; // floating margin %/year
  floatingRate: number; // refRate + margin
  
  // Package terms
  maxTermMonths: number; // max term e.g. 420 months (35 years)
  maxLtv: number; // max loan to value e.g. 80%
  minLoanAmount: number; // in VND
  processingFeePct: number; // %
  insuranceFeePct: number; // %
  
  // Early repayment penalty by year
  prepayPenaltyY1: number;
  prepayPenaltyY2: number;
  prepayPenaltyY3: number;
  prepayPenaltyY4Onward: number;
  
  // Source attribution & transparency
  officialSource?: string;
  sourceUrl?: string;
  baseRateFormula?: string;
  verifiedDate?: string;

  // Extra features / highlights
  highlights: string[];
  specialOffer?: string;
  lastUpdated: string;
  isPopular?: boolean;
  isLowest?: boolean;
}

export type LoanType = 'annuity' | 'declining' | 'bullet';
export type RateMode = 'fixed' | 'promo';

export interface LoanInput {
  amount: number; // VND
  termMonths: number; // months
  graceMonths: number; // months
  loanType: LoanType;
  rateMode: RateMode;
  
  // Fixed rate mode
  fixedRate: number; // %/year
  
  // Promo rate mode
  promoRate: number; // %/year
  promoMonths: number; // months
  refRate: number; // %/year
  margin: number; // %/year
  
  // Fees
  processingFeePct: number; // %
  insuranceFeePct: number; // %
  
  // Prepayment fees
  prepayPenaltyY1: number;
  prepayPenaltyY2: number;
  prepayPenaltyY3: number;
  
  // Optional selected bank info
  selectedBankName?: string;
  selectedBankCode?: string;
}

export interface ScheduleRow {
  period: number;
  monthYearStr: string;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
  phase: 'grace' | 'promo' | 'float';
  appliedRatePct: number;
}

export interface PrepaymentRow {
  year: number;
  month: number;
  balance: number;
  penaltyPct: number;
  penaltyAmount: number;
  totalToPay: number;
}

export interface LoanSummary {
  firstPayment: number;
  postPromoFirstPayment?: number;
  avgPayment: number;
  totalPrincipal: number;
  totalInterest: number;
  totalPayment: number;
  avgAnnualInterestRateOnInitial: number;
  avgMonthlyInterestAmount: number;
  avgAnnualInterestAmount: number;
  effectiveAPR: number; // APR/EIR
  netDisbursement: number;
  schedule: ScheduleRow[];
  prepaymentTable: PrepaymentRow[];
}

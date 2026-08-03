import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { BankRateComparison } from './components/BankRateComparison';
import { LoanCalculator } from './components/LoanCalculator';
import { CalculationResults } from './components/CalculationResults';
import { ConsultationAdminModal } from './components/ConsultationAdminModal';
import {
  BankRateInfo,
  LoanCategory,
  BankGroup,
  LoanInput,
  LoanSummary,
} from './types/bank';
import { calculateLoan } from './utils/loanCalculator';
import { INITIAL_BANK_RATES } from './data/bankRatesData';
import { Building2, Sparkles, Heart, ShieldCheck } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'comparison' | 'calculator' | 'schedule'>('comparison');
  const [bankRates, setBankRates] = useState<BankRateInfo[]>(INITIAL_BANK_RATES);
  const [lastUpdated, setLastUpdated] = useState<string>('Hôm nay');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);

  // Filters for Comparison
  const [selectedCategory, setSelectedCategory] = useState<LoanCategory>('housing');
  const [selectedGroup, setSelectedGroup] = useState<BankGroup | 'all'>('all');

  // Applied Bank metadata
  const [appliedBank, setAppliedBank] = useState<{ code: string; name: string } | null>({
    code: 'VCB',
    name: 'Vietcombank (5.5%/năm)',
  });

  // Default Loan Input (Default 2 Billion VND for 20 years)
  const [loanInput, setLoanInput] = useState<LoanInput>({
    amount: 2000000000,
    termMonths: 240, // 20 years
    graceMonths: 0,
    loanType: 'annuity',
    rateMode: 'promo',
    fixedRate: 8.5,
    promoRate: 5.5,
    promoMonths: 12,
    refRate: 6.2,
    margin: 3.2,
    processingFeePct: 0.2,
    insuranceFeePct: 0.5,
    prepayPenaltyY1: 2.0,
    prepayPenaltyY2: 1.5,
    prepayPenaltyY3: 1.0,
  });

  // Calculated Loan Summary
  const [summary, setSummary] = useState<LoanSummary>(() => calculateLoan(loanInput));

  // Fetch initial bank rates from API endpoint
  useEffect(() => {
    fetchBankRates();
  }, []);

  const fetchBankRates = async () => {
    try {
      const res = await fetch('/api/bank-rates');
      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.length > 0) {
          setBankRates(json.data);
          if (json.lastUpdated) {
            const dateStr = new Date(json.lastUpdated).toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });
            setLastUpdated(dateStr);
          }
        }
      }
    } catch (err) {
      console.warn('Using local fallback bank rates dataset', err);
    }
  };

  const handleRefreshRates = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/bank-rates/refresh', { method: 'POST' });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setBankRates(json.data);
          const dateStr = new Date().toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });
          setLastUpdated(`Vừa đồng bộ lúc ${dateStr}`);
        }
      }
    } catch (err) {
      console.error('Failed to refresh live rates', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Re-calculate when user submits form
  const handleCalculate = () => {
    const res = calculateLoan(loanInput);
    setSummary(res);
  };

  // Handler for applying bank directly to calculator
  const handleApplyBankToCalculator = (bank: BankRateInfo) => {
    setLoanInput((prev) => ({
      ...prev,
      rateMode: 'promo',
      promoRate: bank.promoRate,
      promoMonths: bank.promoMonths,
      refRate: bank.refRate,
      margin: bank.margin,
      processingFeePct: bank.processingFeePct,
      insuranceFeePct: bank.insuranceFeePct,
      prepayPenaltyY1: bank.prepayPenaltyY1,
      prepayPenaltyY2: bank.prepayPenaltyY2,
      prepayPenaltyY3: bank.prepayPenaltyY3,
    }));

    setAppliedBank({
      code: bank.bankCode,
      name: `${bank.shortName} (${bank.promoRate}%/năm)`,
    });

    // Auto recalculate with new bank parameters
    const newSummary = calculateLoan({
      ...loanInput,
      rateMode: 'promo',
      promoRate: bank.promoRate,
      promoMonths: bank.promoMonths,
      refRate: bank.refRate,
      margin: bank.margin,
      processingFeePct: bank.processingFeePct,
      insuranceFeePct: bank.insuranceFeePct,
      prepayPenaltyY1: bank.prepayPenaltyY1,
      prepayPenaltyY2: bank.prepayPenaltyY2,
      prepayPenaltyY3: bank.prepayPenaltyY3,
    });
    setSummary(newSummary);

    // Switch to calculator tab and scroll smooth
    setActiveTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForm = () => {
    const resetInput: LoanInput = {
      amount: 2000000000,
      termMonths: 240,
      graceMonths: 0,
      loanType: 'annuity',
      rateMode: 'fixed',
      fixedRate: 8.5,
      promoRate: 6.5,
      promoMonths: 12,
      refRate: 6.5,
      margin: 3.5,
      processingFeePct: 0,
      insuranceFeePct: 0,
      prepayPenaltyY1: 2.0,
      prepayPenaltyY2: 1.5,
      prepayPenaltyY3: 1.0,
    };
    setLoanInput(resetInput);
    setAppliedBank(null);
    setSummary(calculateLoan(resetInput));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between">
      <div>
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          lastUpdated={lastUpdated}
          isRefreshing={isRefreshing}
          onRefreshRates={handleRefreshRates}
          onOpenAdminPortal={() => setIsAdminModalOpen(true)}
          appliedBankName={appliedBank?.name}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* TAB 1: Bank Rate Comparison */}
          {activeTab === 'comparison' && (
            <BankRateComparison
              bankRates={bankRates}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedGroup={selectedGroup}
              setSelectedGroup={setSelectedGroup}
              onApplyBankToCalculator={handleApplyBankToCalculator}
              isRefreshing={isRefreshing}
              onRefresh={handleRefreshRates}
            />
          )}

          {/* TAB 2: Interactive Loan Calculator */}
          {activeTab === 'calculator' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <LoanCalculator
                  input={loanInput}
                  setInput={setLoanInput}
                  onCalculate={handleCalculate}
                  onReset={handleResetForm}
                  appliedBankInfo={appliedBank}
                  onClearAppliedBank={() => setAppliedBank(null)}
                />
              </div>

              <div className="lg:col-span-7">
                <CalculationResults summary={summary} />
              </div>
            </div>
          )}

          {/* TAB 3: Full Payment Schedule & APR Analysis */}
          {activeTab === 'schedule' && (
            <div className="space-y-6">
              <CalculationResults summary={summary} />
            </div>
          )}
        </main>
      </div>

      {/* Consultation Requests Admin Portal Modal */}
      <ConsultationAdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
      />

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-xs mt-12 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
              ĐC
            </div>
            <span className="font-bold text-slate-200">ĐỊNH CƠ Loan Calculator</span>
            <span>• So sánh Lãi suất Ngân hàng Trực tuyến</span>
          </div>

          <div className="text-center md:text-right text-slate-400">
            <span>Phát triển bởi <strong>Nguyễn Trung Tín</strong></span>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React, { useState } from 'react';
import { LoanInput, LoanType, RateMode } from '../types/bank';
import { formatVNDShort } from '../utils/loanCalculator';
import {
  Calculator,
  Building2,
  ChevronDown,
  RotateCcw,
  Sparkles,
  Info,
  DollarSign,
  Calendar,
  Percent,
  Sliders,
  X,
  Check,
} from 'lucide-react';

interface LoanCalculatorProps {
  input: LoanInput;
  setInput: React.Dispatch<React.SetStateAction<LoanInput>>;
  onCalculate: () => void;
  onReset: () => void;
  appliedBankInfo?: { code: string; name: string } | null;
  onClearAppliedBank?: () => void;
}

export const LoanCalculator: React.FC<LoanCalculatorProps> = ({
  input,
  setInput,
  onCalculate,
  onReset,
  appliedBankInfo,
  onClearAppliedBank,
}) => {
  const [showFees, setShowFees] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Quick Amount presets in VND
  const AMOUNT_PRESETS = [
    { label: '500 Tr', value: 500000000 },
    { label: '1 Tỷ', value: 1000000000 },
    { label: '2 Tỷ', value: 2000000000 },
    { label: '3 Tỷ', value: 3000000000 },
    { label: '5 Tỷ', value: 5000000000 },
  ];

  // Quick Term presets in months
  const TERM_PRESETS = [
    { label: '5 năm', value: 60 },
    { label: '10 năm', value: 120 },
    { label: '15 năm', value: 180 },
    { label: '20 năm', value: 240 },
    { label: '25 năm', value: 300 },
    { label: '30 năm', value: 360 },
  ];

  const handleValidation = () => {
    if (!input.amount || input.amount <= 0) {
      setErrorMessage('Vui lòng nhập số tiền vay lớn hơn 0.');
      return false;
    }
    if (!input.termMonths || input.termMonths <= 0) {
      setErrorMessage('Vui lòng nhập thời hạn vay hợp lệ (tính bằng tháng).');
      return false;
    }
    if (input.graceMonths < 0 || input.graceMonths >= input.termMonths) {
      setErrorMessage('Thời gian ân hạn gốc phải nhỏ hơn thời hạn vay.');
      return false;
    }
    setErrorMessage(null);
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (handleValidation()) {
      onCalculate();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="p-5 sm:p-6 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Thông Tin Khoản Vay</h2>
            <p className="text-xs text-slate-300">
              Nhập các tham số tài chính hoặc chọn gói ngân hàng để tính chính xác
            </p>
          </div>
        </div>

        {appliedBankInfo && (
          <div className="flex items-center gap-2 bg-blue-900/60 border border-blue-500/40 px-3 py-1.5 rounded-xl text-xs">
            <Building2 className="w-4 h-4 text-amber-400" />
            <span>
              Áp dụng ngân hàng: <strong className="text-white">{appliedBankInfo.name}</strong>
            </span>
            {onClearAppliedBank && (
              <button
                onClick={onClearAppliedBank}
                className="ml-1 text-slate-400 hover:text-white transition"
                title="Bỏ ngân hàng đã chọn"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6">
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold p-3.5 rounded-xl">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* Loan Amount */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Số Tiền Cần Vay (VND)
            </label>
            {input.amount > 0 && (
              <span className="text-xs font-extrabold text-blue-600">
                ≈ {formatVNDShort(input.amount)}
              </span>
            )}
          </div>

          <div className="relative">
            <input
              type="number"
              value={input.amount || ''}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))
              }
              placeholder="Ví dụ: 2000000000 (2 tỷ)"
              step={10000000}
              min={0}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold text-base focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-[11px] text-slate-400 font-medium">Chọn nhanh:</span>
            {AMOUNT_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setInput((prev) => ({ ...prev, amount: preset.value }))}
                className={`px-2.5 py-1 text-xs rounded-lg font-semibold transition cursor-pointer ${
                  input.amount === preset.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Term & Grace Period */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Thời Hạn Vay (Tháng)
              </label>
              {input.termMonths > 0 && (
                <span className="text-xs font-bold text-slate-500">
                  = {(input.termMonths / 12).toFixed(1)} năm
                </span>
              )}
            </div>

            <input
              type="number"
              value={input.termMonths || ''}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, termMonths: parseInt(e.target.value) || 0 }))
              }
              placeholder="Ví dụ: 240 (20 năm)"
              min={1}
              max={420}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="flex items-center gap-1 flex-wrap pt-1">
              {TERM_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, termMonths: preset.value }))}
                  className={`px-2 py-0.5 text-[11px] rounded-md font-semibold transition cursor-pointer ${
                    input.termMonths === preset.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Ân Hạn Gốc (Tháng)
            </label>
            <input
              type="number"
              value={input.graceMonths}
              onChange={(e) =>
                setInput((prev) => ({ ...prev, graceMonths: parseInt(e.target.value) || 0 }))
              }
              placeholder="0"
              min={0}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-[11px] text-slate-400">
              Trong thời gian ân hạn chỉ trả lãi, chưa trả nợ gốc
            </p>
          </div>
        </div>

        {/* Loan Repayment Type */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Phương Thức Trả Nợ
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                type: 'annuity' as LoanType,
                label: 'Gốc + Lãi Trả Đều',
                desc: 'Annuity - Số tiền trả bằng nhau mỗi kỳ',
              },
              {
                type: 'declining' as LoanType,
                label: 'Gốc Trả Đều',
                desc: 'Declining - Lãi giảm dần theo dư nợ',
              },
              {
                type: 'bullet' as LoanType,
                label: 'Gốc Trả Cuối Kỳ',
                desc: 'Bullet - Chỉ trả lãi hàng tháng',
              },
            ].map((item) => {
              const isSelected = input.loanType === item.type;
              return (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, loanType: item.type }))}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-blue-50 border-blue-600 text-blue-900 font-bold shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs">{item.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1">{item.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rate Mechanism Selection */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Cơ Chế Lãi Suất
          </label>
          <div className="flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setInput((prev) => ({ ...prev, rateMode: 'fixed' }))}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                input.rateMode === 'fixed'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cố Định Suốt Kỳ
            </button>
            <button
              type="button"
              onClick={() => setInput((prev) => ({ ...prev, rateMode: 'promo' }))}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                input.rateMode === 'promo'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ưu Đãi + Thả Nổi (Thực tế Ngân hàng)
            </button>
          </div>

          {/* Rate Inputs */}
          {input.rateMode === 'fixed' ? (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Lãi suất theo dư nợ giảm dần (%/năm)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={input.fixedRate || ''}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, fixedRate: parseFloat(e.target.value) || 0 }))
                  }
                  placeholder="Ví dụ: 8.5"
                  step={0.1}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  %/năm
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Lãi suất ưu đãi (%/năm)
                  </label>
                  <input
                    type="number"
                    value={input.promoRate}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, promoRate: parseFloat(e.target.value) || 0 }))
                    }
                    step={0.1}
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-bold text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Thời gian ưu đãi (tháng)
                  </label>
                  <input
                    type="number"
                    value={input.promoMonths}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, promoMonths: parseInt(e.target.value) || 0 }))
                    }
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-bold text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Lãi tham chiếu cơ sở (%/năm)
                  </label>
                  <input
                    type="number"
                    value={input.refRate}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, refRate: parseFloat(e.target.value) || 0 }))
                    }
                    step={0.1}
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-bold text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">
                    Biên độ cộng thêm (%/năm)
                  </label>
                  <input
                    type="number"
                    value={input.margin}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, margin: parseFloat(e.target.value) || 0 }))
                    }
                    step={0.1}
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-bold text-sm"
                  />
                </div>
              </div>

              <div className="text-xs font-bold text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                👉 Lãi suất thả nổi ước tính sau ưu đãi ={' '}
                <strong>{(input.refRate + input.margin).toFixed(2)}% / năm</strong>
              </div>
            </div>
          )}
        </div>

        {/* Collapsible Options for Fees & Prepayment Penalty */}
        <div className="pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowFees(!showFees)}
            className="flex items-center justify-between w-full py-2 text-xs font-bold text-slate-700 hover:text-blue-600 transition"
          >
            <span className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-slate-500" />
              <span>Phí Vay & Phí Tất Toán Trước Hạn (Để tính APR thực tế)</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${showFees ? 'rotate-180' : ''}`}
            />
          </button>

          {showFees && (
            <div className="mt-3 space-y-4 p-4 bg-slate-50 rounded-xl border border-slate-200 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Phí thẩm định hồ sơ (% gốc)
                  </label>
                  <input
                    type="number"
                    value={input.processingFeePct}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        processingFeePct: parseFloat(e.target.value) || 0,
                      }))
                    }
                    step={0.1}
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Phí bảo hiểm khoản vay (% gốc)
                  </label>
                  <input
                    type="number"
                    value={input.insuranceFeePct}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        insuranceFeePct: parseFloat(e.target.value) || 0,
                      }))
                    }
                    step={0.1}
                    className="w-full mt-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Phí phạt tất toán trước hạn (% dư nợ còn lại)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400">Năm 1</span>
                    <input
                      type="number"
                      value={input.prepayPenaltyY1}
                      onChange={(e) =>
                        setInput((prev) => ({
                          ...prev,
                          prepayPenaltyY1: parseFloat(e.target.value) || 0,
                        }))
                      }
                      step={0.1}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Năm 2</span>
                    <input
                      type="number"
                      value={input.prepayPenaltyY2}
                      onChange={(e) =>
                        setInput((prev) => ({
                          ...prev,
                          prepayPenaltyY2: parseFloat(e.target.value) || 0,
                        }))
                      }
                      step={0.1}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Từ năm 3</span>
                    <input
                      type="number"
                      value={input.prepayPenaltyY3}
                      onChange={(e) =>
                        setInput((prev) => ({
                          ...prev,
                          prepayPenaltyY3: parseFloat(e.target.value) || 0,
                        }))
                      }
                      step={0.1}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Làm mới</span>
          </button>

          <button
            type="submit"
            className="flex-1 py-3.5 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-blue-600/30 transition transform active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2"
          >
            <Calculator className="w-5 h-5" />
            <span>TÍNH TOÁN KHOẢN VAY</span>
          </button>
        </div>
      </form>
    </div>
  );
};

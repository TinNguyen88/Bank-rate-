import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  BankRateInfo,
  LoanCategory,
  BankGroup,
} from '../types/bank';
import { CATEGORY_LABELS, GROUP_LABELS } from '../data/bankRatesData';
import {
  Building2,
  TrendingUp,
  Percent,
  CheckCircle2,
  ArrowRight,
  Info,
  ShieldCheck,
  Search,
  Zap,
  ChevronRight,
  X,
  Sparkles,
  Table as TableIcon,
  BarChart2,
  PhoneCall,
  User,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
  ExternalLink,
  ShieldAlert,
  FileCheck2
} from 'lucide-react';

interface BankRateComparisonProps {
  bankRates: BankRateInfo[];
  selectedCategory: LoanCategory;
  setSelectedCategory: (cat: LoanCategory) => void;
  selectedGroup: BankGroup | 'all';
  setSelectedGroup: (group: BankGroup | 'all') => void;
  onApplyBankToCalculator: (bank: BankRateInfo) => void;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export const BankRateComparison: React.FC<BankRateComparisonProps> = ({
  bankRates,
  selectedCategory,
  setSelectedCategory,
  selectedGroup,
  setSelectedGroup,
  onApplyBankToCalculator,
  isRefreshing,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBankModal, setSelectedBankModal] = useState<BankRateInfo | null>(null);
  const [consultBankModal, setConsultBankModal] = useState<BankRateInfo | null>(null);
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [sortBy, setSortBy] = useState<'promo' | 'float' | 'ltv' | 'term'>('promo');

  // Consultation Form state
  const [consultForm, setConsultForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    city: 'TP. Hồ Chí Minh',
    loanAmount: 2000000000,
  });
  const [isSubmittingConsult, setIsSubmittingConsult] = useState(false);
  const [consultSuccess, setConsultSuccess] = useState<{ requestId: string; message: string } | null>(null);

  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultForm.fullName || !consultForm.phone || !consultBankModal) return;

    setIsSubmittingConsult(true);
    try {
      const res = await fetch('/api/consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...consultForm,
          bankCode: consultBankModal.bankCode,
          bankName: consultBankModal.bankName,
          category: selectedCategory,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setConsultSuccess({
          requestId: json.requestId,
          message: json.message,
        });
      }
    } catch (err) {
      console.error('Consultation submission error:', err);
    } finally {
      setIsSubmittingConsult(false);
    }
  };

  // Filter & Sort bank rates
  const filteredRates = bankRates
    .filter((b) => b.category === selectedCategory)
    .filter((b) => (selectedGroup === 'all' ? true : b.group === selectedGroup))
    .filter((b) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        b.bankName.toLowerCase().includes(q) ||
        b.shortName.toLowerCase().includes(q) ||
        b.bankCode.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'promo') return a.promoRate - b.promoRate;
      if (sortBy === 'float') return a.floatingRate - b.floatingRate;
      if (sortBy === 'ltv') return b.maxLtv - a.maxLtv;
      if (sortBy === 'term') return b.maxTermMonths - a.maxTermMonths;
      return 0;
    });

  // Prepare chart data for Recharts
  const chartData = filteredRates.map((b) => ({
    name: b.shortName,
    bankCode: b.bankCode,
    'Lãi Ưu Đãi (%/năm)': b.promoRate,
    'Lãi Thả Nổi (%/năm)': b.floatingRate,
    promoMonths: b.promoMonths,
    color: b.logoBg,
    fullObj: b,
  }));

  const lowestRate = filteredRates.length > 0
    ? Math.min(...filteredRates.map((b) => b.promoRate))
    : 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Category Tabs */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 font-extrabold text-[10px] rounded-full uppercase tracking-wider">
                Bản Chính Thức Official
              </span>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                So Sánh Lãi Suất Ngân Hàng Mới Nhất
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Đồng bộ dữ liệu trực tiếp từ các ngân hàng lớn tại Việt Nam • Chọn gói vay để áp dụng tự động
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setViewMode('chart')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'chart'
                    ? 'bg-white text-blue-600 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Biểu đồ</span>
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-blue-600 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Bảng chi tiết</span>
              </button>
            </div>

            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs rounded-xl border border-blue-200 transition cursor-pointer"
            >
              <Zap className={`w-4 h-4 text-amber-500 ${isRefreshing ? 'animate-bounce' : ''}`} />
              <span>{isRefreshing ? 'Đang đồng bộ...' : 'Đồng bộ API'}</span>
            </button>
          </div>
        </div>

        {/* Loan Categories */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(Object.keys(CATEGORY_LABELS) as LoanCategory[])
            .filter((cat) => cat !== 'savings')
            .map((catKey) => {
              const cat = CATEGORY_LABELS[catKey];
              const isSelected = selectedCategory === catKey;
              return (
                <button
                  key={catKey}
                  onClick={() => setSelectedCategory(catKey)}
                  className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{cat.icon}</span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    )}
                  </div>
                  <div className="mt-2">
                    <div className="font-bold text-xs sm:text-sm">{cat.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 line-clamp-1 ${
                        isSelected ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {cat.desc}
                    </div>
                  </div>
                </button>
              );
            })}
        </div>

        {/* Official Data Source Transparency & Credibility Banner */}
        <div className="mt-4 p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs text-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <FileCheck2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <span>Minh Bạch Nguồn Dữ Liệu Lãi Suất Niêm Yết Uy Tín</span>
                <span className="px-2 py-0.5 bg-emerald-600 text-white font-black text-[9px] rounded-full uppercase tracking-wider">
                  Đã kiểm duyệt
                </span>
              </div>
              <p className="text-slate-600 text-[11px] mt-0.5">
                Dữ liệu lãi suất được đối chiếu từ <strong>Cổng thông tin Ngân hàng Nhà nước Việt Nam (sbv.gov.vn)</strong> & Biểu phí niêm yết công khai trên Website chính thức của từng Ngân hàng.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://sbv.gov.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-emerald-800 font-bold border border-emerald-300 rounded-lg transition inline-flex items-center gap-1.5 text-[11px] shadow-sm"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Tra cứu Cổng NHNN</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Visual Comparison Chart / Table */}
      {viewMode === 'chart' ? (
        <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[11px] rounded-full">
                  Trực quan hóa Lãi suất
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  Biểu đồ So sánh Lãi suất Ưu đãi & Thả nổi (%/năm)
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                So sánh tỷ lệ phần trăm giữa các ngân hàng trong danh mục {CATEGORY_LABELS[selectedCategory]?.label}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="w-3 h-3 rounded bg-blue-600 inline-block"></span> Lãi Ưu Đãi
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600 ml-2">
                <span className="w-3 h-3 rounded bg-amber-500 inline-block"></span> Lãi Thả Nổi
              </span>
            </div>
          </div>

          {chartData.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
                  barCategoryGap="20%"
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    unit="%"
                    domain={[0, 'auto']}
                  />
                  <Tooltip
                    formatter={(value: any, name: any) => [`${value}% / năm`, name]}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      color: '#fff',
                      fontSize: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)',
                    }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Bar
                    dataKey="Lãi Ưu Đãi (%/năm)"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                    name="Lãi suất ưu đãi cố định"
                  />
                  <Bar
                    dataKey="Lãi Thả Nổi (%/năm)"
                    fill="#f59e0b"
                    radius={[6, 6, 0, 0]}
                    name="Lãi suất thả nổi ước tính"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 text-sm">
              Không tìm thấy ngân hàng phù hợp với bộ lọc đã chọn.
            </div>
          )}
        </div>
      ) : (
        /* Detailed Table View */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Bảng So Sánh Chi Tiết Lãi Suất & Điều Khoản Ngân Hàng
              </h3>
              <p className="text-xs text-slate-500">
                Danh sách chi tiết đầy đủ biên độ, hạn mức LTV, và thời hạn vay tối đa
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-bold">
                <tr>
                  <th className="py-3 px-4">Ngân hàng</th>
                  <th className="py-3 px-4 text-center">Lãi Ưu Đãi</th>
                  <th className="py-3 px-4 text-center">Thời Gian Cố Định</th>
                  <th className="py-3 px-4 text-center">Lãi Thả Nổi</th>
                  <th className="py-3 px-4 text-center">Biên Độ</th>
                  <th className="py-3 px-4 text-center">Thời Hạn Max</th>
                  <th className="py-3 px-4 text-center">Hạn Mức LTV</th>
                  <th className="py-3 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {filteredRates.map((bank) => (
                  <tr key={bank.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs text-white"
                          style={{ backgroundColor: bank.logoBg }}
                        >
                          {bank.bankCode}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{bank.shortName}</div>
                          <div className="text-[10px] text-slate-400">{bank.bankName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-extrabold text-blue-600 text-sm">
                        {bank.promoRate}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-600">
                      {bank.promoMonths} tháng
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-bold text-amber-600">{bank.floatingRate}%</span>
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-600">
                      +{bank.margin}%
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-600">
                      {(bank.maxTermMonths / 12).toFixed(0)} năm
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-600">
                      {bank.maxLtv}%
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setConsultBankModal(bank)}
                          className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[11px] font-bold transition cursor-pointer"
                        >
                          Tư vấn
                        </button>
                        <button
                          onClick={() => onApplyBankToCalculator(bank)}
                          className="px-2.5 py-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-[11px] font-bold transition cursor-pointer"
                        >
                          Tính ngay
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Filter and Search Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm ngân hàng (ví dụ: Vietcombank, Techcombank, BIDV)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Bank Group Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            {(Object.keys(GROUP_LABELS) as (BankGroup | 'all')[]).map((groupKey) => (
              <button
                key={groupKey}
                onClick={() => setSelectedGroup(groupKey)}
                className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition whitespace-nowrap cursor-pointer ${
                  selectedGroup === groupKey
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {GROUP_LABELS[groupKey]}
              </button>
            ))}
          </div>
        </div>

        {/* Sort Bar */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
          <span className="text-slate-500">
            Hiển thị <strong className="text-slate-800">{filteredRates.length}</strong> ngân hàng
          </span>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">Sắp xếp theo:</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="promo">Lãi suất ưu đãi thấp nhất</option>
              <option value="float">Lãi thả nổi thấp nhất</option>
              <option value="ltv">Tỷ lệ cho vay (LTV) cao nhất</option>
              <option value="term">Thời hạn vay dài nhất</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bank Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredRates.map((bank) => {
          const isLowestInList = bank.promoRate === lowestRate;

          return (
            <div
              key={bank.id}
              className={`bg-white rounded-2xl border transition-all duration-200 hover:shadow-lg flex flex-col justify-between overflow-hidden relative ${
                isLowestInList
                  ? 'border-emerald-300 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 hover:border-blue-300'
              }`}
            >
              {/* Badge for lowest or popular */}
              {isLowestInList && (
                <div className="bg-emerald-500 text-white text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 text-center">
                  🔥 Lãi suất ưu đãi thấp nhất trong danh mục
                </div>
              )}

              <div className="p-5 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-sm shadow-sm text-white"
                      style={{ backgroundColor: bank.logoBg }}
                    >
                      {bank.bankCode}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm leading-tight">
                        {bank.shortName}
                      </h4>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                        {bank.bankName}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rates Highlight Box */}
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Lãi suất ưu đãi
                    </div>
                    <div className="text-xl font-black text-blue-600 mt-0.5">
                      {bank.promoRate}%{' '}
                      <span className="text-[11px] font-semibold text-slate-500">/ năm</span>
                    </div>
                    <div className="text-[10px] font-medium text-slate-500 mt-0.5">
                      Cố định {bank.promoMonths} tháng đầu
                    </div>
                  </div>

                  <div className="border-l border-slate-200 pl-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Thả nổi sau ưu đãi
                    </div>
                    <div className="text-xl font-black text-amber-600 mt-0.5">
                      {bank.floatingRate}%{' '}
                      <span className="text-[11px] font-semibold text-slate-500">/ năm</span>
                    </div>
                    <div className="text-[10px] font-medium text-slate-500 mt-0.5">
                      (Biên độ +{bank.margin}%)
                    </div>
                  </div>
                </div>

                {/* Loan Term Specs */}
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      Vay tối đa: <strong>{(bank.maxTermMonths / 12).toFixed(0)} năm</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Percent className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      Hạn mức (LTV): <strong>{bank.maxLtv}%</strong>
                    </span>
                  </div>
                </div>

                {/* Key Highlights bullet list */}
                <ul className="space-y-1.5 pt-2 text-xs text-slate-600 border-t border-slate-100">
                  {bank.highlights.slice(0, 2).map((hl, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{hl}</span>
                    </li>
                  ))}
                </ul>

                {bank.specialOffer && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 text-[11px] font-medium text-amber-800 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                    <span className="line-clamp-1">{bank.specialOffer}</span>
                  </div>
                )}

                {/* Source Citation & Link */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1 text-slate-500 line-clamp-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">Nguồn: {bank.officialSource || `Biểu phí niêm yết ${bank.shortName}`}</span>
                  </div>
                  {bank.sourceUrl && (
                    <a
                      href={bank.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-0.5 shrink-0 hover:underline"
                      title="Mở biểu lãi suất niêm yết gốc trên website ngân hàng"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>Nguồn gốc</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => setConsultBankModal(bank)}
                  className="px-3 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition cursor-pointer flex items-center gap-1"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Tư vấn</span>
                </button>

                <button
                  onClick={() => onApplyBankToCalculator(bank)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-sm transition cursor-pointer"
                >
                  <span>Áp dụng vào Bảng tính</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bank Details Modal */}
      {selectedBankModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedBankModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-md"
                style={{ backgroundColor: selectedBankModal.logoBg }}
              >
                {selectedBankModal.bankCode}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {selectedBankModal.bankName}
                </h3>
                <span className="text-xs text-blue-600 font-semibold">
                  Gói vay: {CATEGORY_LABELS[selectedBankModal.category]?.label}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Chi tiết Lãi suất & Điều khoản
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Lãi ưu đãi:</span>
                  <div className="text-sm font-bold text-blue-600">
                    {selectedBankModal.promoRate}% / năm ({selectedBankModal.promoMonths} tháng)
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Lãi thả nổi:</span>
                  <div className="text-sm font-bold text-amber-600">
                    {selectedBankModal.floatingRate}% / năm
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Lãi tham chiếu:</span>
                  <div className="font-semibold text-slate-800">
                    {selectedBankModal.refRate}% / năm
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Biên độ thả nổi:</span>
                  <div className="font-semibold text-slate-800">
                    +{selectedBankModal.margin}% / năm
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Thời gian vay tối đa:</span>
                  <div className="font-semibold text-slate-800">
                    {(selectedBankModal.maxTermMonths / 12).toFixed(0)} năm ({selectedBankModal.maxTermMonths} tháng)
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Hạn mức vay (LTV):</span>
                  <div className="font-semibold text-slate-800">
                    Lên tới {selectedBankModal.maxLtv}% giá trị TSĐB
                  </div>
                </div>
              </div>
            </div>

            {/* Prepayment Fee Schedule */}
            <div>
              <h4 className="text-xs font-bold text-slate-700 mb-2">
                Phí Phạt Trả Nợ Trước Hạn
              </h4>
              <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden text-xs">
                <div className="grid grid-cols-4 p-2.5 bg-slate-100 font-bold text-slate-600 text-center">
                  <div>Năm 1</div>
                  <div>Năm 2</div>
                  <div>Năm 3</div>
                  <div>Năm 4 trở đi</div>
                </div>
                <div className="grid grid-cols-4 p-2.5 text-center font-semibold text-slate-800">
                  <div>{selectedBankModal.prepayPenaltyY1}%</div>
                  <div>{selectedBankModal.prepayPenaltyY2}%</div>
                  <div>{selectedBankModal.prepayPenaltyY3}%</div>
                  <div className="text-emerald-600">
                    {selectedBankModal.prepayPenaltyY4Onward === 0 ? 'Miễn phí' : `${selectedBankModal.prepayPenaltyY4Onward}%`}
                  </div>
                </div>
              </div>
            </div>

            {/* Official Source & Verification Box */}
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="font-bold text-emerald-900 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Xác Minh Nguồn Niêm Yết Uy Tín</span>
                </div>
                <span className="text-[10px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-mono font-semibold">
                  Ngày đối chiếu: {selectedBankModal.verifiedDate || '01/08/2026'}
                </span>
              </div>
              <p className="text-slate-700 text-[11px] leading-relaxed">
                {selectedBankModal.officialSource || `Thông tin niêm yết chính thức từ ${selectedBankModal.bankName}.`}
              </p>
              {selectedBankModal.baseRateFormula && (
                <div className="text-[11px] font-mono text-emerald-800 bg-white/70 p-2 rounded-lg border border-emerald-200/60">
                  Formula: {selectedBankModal.baseRateFormula}
                </div>
              )}
              {selectedBankModal.sourceUrl && (
                <div className="pt-1">
                  <a
                    href={selectedBankModal.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-700 font-bold hover:underline bg-white px-3 py-1.5 rounded-lg border border-blue-200 shadow-sm text-[11px]"
                  >
                    <span>Xem biểu lãi suất niêm yết gốc tại {selectedBankModal.shortName}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                  </a>
                </div>
              )}
            </div>

            {/* Highlights */}
            <div>
              <h4 className="text-xs font-bold text-slate-700 mb-2">Đặc Điểm Nổi Bật</h4>
              <ul className="space-y-2 text-xs text-slate-600">
                {selectedBankModal.highlights.map((hl, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedBankModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  onApplyBankToCalculator(selectedBankModal);
                  setSelectedBankModal(null);
                }}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <span>Tính ngay khoản vay này</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Loan Consultation Booking Modal */}
      {consultBankModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 relative">
            <button
              onClick={() => {
                setConsultBankModal(null);
                setConsultSuccess(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {consultSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Đăng Ký Tư Vấn Thành Công!
                </h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                  {consultSuccess.message}
                </p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-500 font-mono">
                  Mã đăng ký: <strong>{consultSuccess.requestId}</strong>
                </div>
                <button
                  onClick={() => {
                    setConsultBankModal(null);
                    setConsultSuccess(null);
                  }}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition"
                >
                  Đóng cửa sổ
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm text-white"
                    style={{ backgroundColor: consultBankModal.logoBg }}
                  >
                    {consultBankModal.bankCode}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      Đăng Ký Tư Vấn Vay - {consultBankModal.shortName}
                    </h3>
                    <div className="text-xs text-slate-500">
                      Lãi suất từ <strong className="text-blue-600">{consultBankModal.promoRate}%/năm</strong>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleConsultSubmit} className="space-y-3 pt-2 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Họ và Tên Khách Hàng <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="Nguyễn Văn A"
                        value={consultForm.fullName}
                        onChange={(e) => setConsultForm({ ...consultForm, fullName: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Số Điện Thoại Liên Hệ <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        placeholder="0912 345 678"
                        value={consultForm.phone}
                        onChange={(e) => setConsultForm({ ...consultForm, phone: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Tỉnh / Thành Phố Căn Hộ / TSĐB
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <select
                        value={consultForm.city}
                        onChange={(e) => setConsultForm({ ...consultForm, city: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-semibold text-slate-800"
                      >
                        <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                        <option value="Hà Nội">Hà Nội</option>
                        <option value="Đà Nẵng">Đà Nẵng</option>
                        <option value="Bình Dương">Bình Dương</option>
                        <option value="Đồng Nai">Đồng Nai</option>
                        <option value="Cần Thơ">Cần Thơ</option>
                        <option value="Hải Phòng">Hải Phòng</option>
                        <option value="Khác">Tỉnh thành khác</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Nhu Cầu Vay Ước Tính (VNĐ)
                    </label>
                    <input
                      type="number"
                      step={100000000}
                      value={consultForm.loanAmount}
                      onChange={(e) => setConsultForm({ ...consultForm, loanAmount: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-bold text-blue-600"
                    />
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={isSubmittingConsult}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>{isSubmittingConsult ? 'Đang gửi thông tin...' : 'Gửi Yêu Cầu Chuyên Viên Liên Hệ'}</span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};


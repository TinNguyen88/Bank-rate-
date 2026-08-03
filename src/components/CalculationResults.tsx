import React, { useState } from 'react';
import { LoanSummary, ScheduleRow } from '../types/bank';
import { formatVND, formatPct } from '../utils/loanCalculator';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Calendar,
  DollarSign,
  TrendingUp,
  Percent,
  Download,
  Printer,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldAlert,
} from 'lucide-react';

interface CalculationResultsProps {
  summary: LoanSummary;
  onJumpToSchedule?: () => void;
}

export const CalculationResults: React.FC<CalculationResultsProps> = ({ summary }) => {
  const [scheduleFilter, setScheduleFilter] = useState<'all' | 'grace' | 'promo' | 'float'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 24; // 2 years per page

  const filteredSchedule = summary.schedule.filter((row) => {
    if (scheduleFilter !== 'all' && row.phase !== scheduleFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return row.period.toString().includes(q) || row.monthYearStr.toLowerCase().includes(q);
    }
    return true;
  });

  const totalPages = Math.ceil(filteredSchedule.length / pageSize);
  const paginatedSchedule = filteredSchedule.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Prepare chart data (sample every 3 or 6 months for clean display if term > 60 months)
  const step = summary.schedule.length > 120 ? 6 : summary.schedule.length > 60 ? 3 : 1;
  const chartData = summary.schedule
    .filter((_, idx) => idx % step === 0 || idx === summary.schedule.length - 1)
    .map((row) => ({
      period: `Kỳ ${row.period}`,
      'Nợ gốc còn lại': Math.round(row.balance / 1e6), // in millions
      'Gốc trả': Math.round(row.principal / 1e6),
      'Lãi trả': Math.round(row.interest / 1e6),
    }));

  // CSV Export handler
  const handleExportCSV = () => {
    const headers = ['Ky', 'Giai Doan', 'Tong Tra (VND)', 'Goc (VND)', 'Lai (VND)', 'Du No Con Lai (VND)'];
    const rows = summary.schedule.map((r) => [
      r.period,
      r.phase,
      Math.round(r.payment),
      Math.round(r.principal),
      Math.round(r.interest),
      Math.round(r.balance),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Dinh_Co_Lich_Tra_No_Khoan_Vay.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fadeIn print:text-black">
      {/* Top Summary Cards Grid */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              Kết Quả Tính Khoản Vay Tổng Thể
            </h2>
            <p className="text-xs text-slate-500">
              Bảng tổng hợp chi tiết số tiền phải trả, lãi suất thực tế và tổng chi phí vay
            </p>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-blue-600" />
              <span>Xuất CSV</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>In Bảng Tính</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* First Payment */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50/60 border border-blue-100 p-4 rounded-xl">
            <div className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
              Thanh Toán Kỳ Đầu
            </div>
            <div className="text-xl font-black text-slate-900 mt-1">
              {formatVND(summary.firstPayment)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Tháng đầu tiên giải ngân</div>
          </div>

          {/* Post Promo First Payment if applicable */}
          {summary.postPromoFirstPayment && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 border border-amber-200 p-4 rounded-xl">
              <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                Thanh Toán Kỳ Đầu Sau Ưu Đãi
              </div>
              <div className="text-xl font-black text-amber-900 mt-1">
                {formatVND(summary.postPromoFirstPayment)}
              </div>
              <div className="text-[11px] text-amber-700/80 mt-0.5">Tăng khi chuyển lãi thả nổi</div>
            </div>
          )}

          {/* Average Monthly Payment */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Trả Trung Bình / Tháng
            </div>
            <div className="text-xl font-black text-slate-900 mt-1">
              {formatVND(summary.avgPayment)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Tính bình quân toàn kỳ</div>
          </div>

          {/* Total Interest */}
          <div className="bg-gradient-to-br from-rose-50 to-amber-50/50 border border-rose-100 p-4 rounded-xl">
            <div className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">
              Tổng Tiền Lãi
            </div>
            <div className="text-xl font-black text-rose-600 mt-1">
              {formatVND(summary.totalInterest)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Tiền lãi phải trả ngân hàng</div>
          </div>

          {/* Total Payment */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-4 rounded-xl sm:col-span-2 lg:col-span-2">
            <div className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
              Tổng Số Tiền Thanh Toán (Gốc + Lãi)
            </div>
            <div className="text-2xl font-black text-emerald-700 mt-1">
              {formatVND(summary.totalPayment)}
            </div>
            <div className="text-[11px] text-emerald-800/80 mt-0.5">
              Tương đương {(summary.totalPayment / summary.totalPrincipal).toFixed(2)}x số tiền vay gốc
            </div>
          </div>

          {/* Effective APR / EIR */}
          <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50 border border-purple-200 p-4 rounded-xl sm:col-span-2 lg:col-span-2">
            <div className="text-[11px] font-bold text-purple-800 uppercase tracking-wider">
              Lãi Suất Thực Tế (APR / EIR)
            </div>
            <div className="text-2xl font-black text-purple-700 mt-1">
              {formatPct(summary.effectiveAPR)} / năm
            </div>
            <div className="text-[11px] text-purple-800/80 mt-0.5">
              Đã quy đổi bao gồm phí ban đầu. Lãi quy đổi dư nợ ban đầu: {' '}
              <strong>{formatPct(summary.avgAnnualInterestRateOnInitial)} / năm</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Trajectory Visual Chart */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Biểu Đồ Tiễn Độ Giảm Dư Nợ Gốc Theo Thời Gian
            </h3>
            <p className="text-xs text-slate-500">Đơn vị tính: Triệu đồng (VND)</p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit=" Tr" />
              <Tooltip
                formatter={(val: any, name: any) => [`${val} triệu VNĐ`, name]}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="Nợ gốc còn lại"
                stroke="#2563eb"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#balanceGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment Schedule Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Bảng Minh Họa Lịch Trả Nợ Chi Tiết ({summary.schedule.length} kỳ)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Chi tiết gốc, lãi và dư nợ còn lại từng tháng trong suốt thời hạn vay
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 print:hidden">
            {/* Phase Filters */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
              <button
                onClick={() => {
                  setScheduleFilter('all');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  scheduleFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => {
                  setScheduleFilter('grace');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  scheduleFilter === 'grace'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Ân hạn
              </button>
              <button
                onClick={() => {
                  setScheduleFilter('promo');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  scheduleFilter === 'promo'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Ưu đãi
              </button>
              <button
                onClick={() => {
                  setScheduleFilter('float');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                  scheduleFilter === 'float'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Thả nổi
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm kỳ..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-8 pr-3 py-1 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-900 text-slate-200 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4 text-center">Kỳ</th>
                <th className="py-3 px-4">Thời Gian</th>
                <th className="py-3 px-4">Giai Đoạn</th>
                <th className="py-3 px-4 text-right">Tổng Trả (VND)</th>
                <th className="py-3 px-4 text-right">Tiền Gốc (VND)</th>
                <th className="py-3 px-4 text-right">Tiền Lãi (VND)</th>
                <th className="py-3 px-4 text-right">Dư Nợ Còn Lại (VND)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSchedule.map((row) => {
                let badgeStyle = 'bg-slate-100 text-slate-700';
                let badgeText = 'Thường';

                if (row.phase === 'grace') {
                  badgeStyle = 'bg-purple-100 text-purple-800 font-bold';
                  badgeText = 'Ân hạn gốc';
                } else if (row.phase === 'promo') {
                  badgeStyle = 'bg-emerald-100 text-emerald-800 font-bold';
                  badgeText = `Ưu đãi (${row.appliedRatePct.toFixed(1)}%)`;
                } else if (row.phase === 'float') {
                  badgeStyle = 'bg-amber-100 text-amber-800 font-bold';
                  badgeText = `Thả nổi (${row.appliedRatePct.toFixed(1)}%)`;
                }

                return (
                  <tr key={row.period} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 text-center font-extrabold text-slate-700">
                      {row.period}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-medium">{row.monthYearStr}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] ${badgeStyle}`}>
                        {badgeText}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-black text-slate-900">
                      {formatVND(row.payment)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-blue-600">
                      {formatVND(row.principal)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-amber-600">
                      {formatVND(row.interest)}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-600">
                      {formatVND(row.balance)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Trang {currentPage} / {totalPages} (Tổng {filteredSchedule.length} kỳ)
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold disabled:opacity-40 transition cursor-pointer"
              >
                Trước
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold disabled:opacity-40 transition cursor-pointer"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Prepayment Penalty Estimate */}
      {summary.prepaymentTable.length > 0 && (
        <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-purple-600" />
            <h3 className="text-base font-bold text-slate-900">
              Ước Tính Phí Phạt Tất Toán Trước Hạn Qua Các Năm
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold uppercase">
                <tr>
                  <th className="py-2.5 px-3">Thời Điểm (Cuối Năm)</th>
                  <th className="py-2.5 px-3 text-right">Dư Nợ Còn Lại (VND)</th>
                  <th className="py-2.5 px-3 text-center">Tỷ Lệ Phạt (% dư nợ)</th>
                  <th className="py-2.5 px-3 text-right">Số Tiền Phạt (VND)</th>
                  <th className="py-2.5 px-3 text-right">Tổng Tiền Tất Toán (VND)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.prepaymentTable.map((p) => (
                  <tr key={p.year} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-800">Năm {p.year}</td>
                    <td className="py-2.5 px-3 text-right font-medium text-slate-600">
                      {formatVND(p.balance)}
                    </td>
                    <td className="py-2.5 px-3 text-center font-bold text-amber-700">
                      {p.penaltyPct}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold text-rose-600">
                      {formatVND(p.penaltyAmount)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-black text-slate-900">
                      {formatVND(p.totalToPay)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1">
        <div className="font-bold flex items-center gap-1.5 text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600" />
          <span>Lưu Ý Pháp Lý & Miễn Trừ Trách Nhiệm</span>
        </div>
        <p className="text-amber-800/80 leading-relaxed">
          Bảng tính mang tính chất tham khảo mô phỏng chính xác phương pháp tính tài chính phổ biến của các ngân hàng thương mại tại Việt Nam. Con số thực tế phụ thuộc vào ngày giải ngân, chính sách điều chỉnh biên độ lãi suất cụ thể của ngân hàng cho từng hồ sơ tín dụng.
        </p>
      </div>
    </div>
  );
};

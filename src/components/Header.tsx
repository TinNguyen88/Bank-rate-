import React from 'react';
import { Building2, Calculator, BarChart3, RefreshCw, Zap, ShieldCheck, Lock } from 'lucide-react';

interface HeaderProps {
  activeTab: 'comparison' | 'calculator' | 'schedule';
  setActiveTab: (tab: 'comparison' | 'calculator' | 'schedule') => void;
  lastUpdated: string;
  isRefreshing: boolean;
  onRefreshRates: () => void;
  onOpenAdminPortal?: () => void;
  onOpenDemoSecuredModal?: () => void;
  appliedBankName?: string;
  isWatermarkActive?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  lastUpdated,
  isRefreshing,
  onRefreshRates,
  onOpenAdminPortal,
  onOpenDemoSecuredModal,
  appliedBankName,
  isWatermarkActive,
}) => {
  return (
    <header className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white shadow-xl border-b border-blue-900/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Brand Bar */}
        <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-widest text-blue-400 uppercase">
                  ĐỊNH CƠ
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-500/20 text-blue-300 rounded-full border border-blue-500/30 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400 animate-pulse" /> Live Banking API
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Loan Calculator & Bank Rate Hub
              </h1>
            </div>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-2 sm:gap-3 text-xs">
            <div className="hidden lg:flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-slate-300">
                Lãi suất: <strong className="text-emerald-400 font-semibold">{lastUpdated}</strong>
              </span>
            </div>

            {onOpenDemoSecuredModal && (
              <button
                onClick={onOpenDemoSecuredModal}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer border ${
                  isWatermarkActive
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 animate-pulse'
                    : 'bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40'
                }`}
                title="Cấu hình Bảo mật IP Demo & Watermark bản quyền"
              >
                <Lock className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Bảo Mật Demo IP</span>
                <span className="sm:hidden">Demo IP</span>
              </button>
            )}

            {onOpenAdminPortal && (
              <button
                onClick={onOpenAdminPortal}
                className="flex items-center gap-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-500/40 px-3 py-1.5 rounded-lg font-bold transition cursor-pointer"
                title="Cổng chuyên viên ngân hàng - Quản lý yêu cầu tư vấn"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Cổng Chuyên Viên</span>
              </button>
            )}

            <button
              onClick={onRefreshRates}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 bg-blue-600/30 hover:bg-blue-600/50 active:bg-blue-600/70 text-blue-200 border border-blue-500/40 px-3 py-1.5 rounded-lg font-medium transition cursor-pointer disabled:opacity-50"
              title="Tải lại lãi suất mới nhất từ API ngân hàng"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
              <span className="hidden sm:inline">{isRefreshing ? 'Đang đồng bộ...' : 'Cập nhật API'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto py-2.5 no-scrollbar scroll-smooth">
          <button
            onClick={() => setActiveTab('comparison')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'comparison'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>So sánh Lãi suất Ngân hàng</span>
            <span className="ml-1 text-[10px] bg-amber-400 text-slate-950 font-extrabold px-1.5 py-0.5 rounded-md">
              Mới
            </span>
          </button>

          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap cursor-pointer relative ${
              activeTab === 'calculator'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Bảng tính Khoản vay</span>
            {appliedBankName && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 absolute top-2 right-2"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'schedule'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Chi tiết Lịch trả nợ & APR</span>
          </button>
        </div>
      </div>
    </header>
  );
};

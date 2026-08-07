import React, { useState } from 'react';
import {
  ShieldAlert,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Check,
  ShieldCheck,
  FileCode,
  KeyRound,
  ExternalLink,
  Layers,
  X,
  Sparkles,
  Fingerprint,
  Info
} from 'lucide-react';

interface SecuredDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  isWatermarkActive: boolean;
  setIsWatermarkActive: (active: boolean) => void;
  watermarkText: string;
  setWatermarkText: (text: string) => void;
  isPinProtected: boolean;
  setIsPinProtected: (protectedPin: boolean) => void;
  demoPin: string;
  setDemoPin: (pin: string) => void;
}

export const SecuredDemoModal: React.FC<SecuredDemoModalProps> = ({
  isOpen,
  onClose,
  isWatermarkActive,
  setIsWatermarkActive,
  watermarkText,
  setWatermarkText,
  isPinProtected,
  setIsPinProtected,
  demoPin,
  setDemoPin,
}) => {
  const [copied, setCopied] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(!isPinProtected);
  const [showPinInput, setShowPinInput] = useState(false);

  if (!isOpen) return null;

  const handleCopyGithubGuide = () => {
    const guideText = `
📌 HƯỚNG DẪN XUẤT CODE THÀNH REPO GITHUB RIÊNG BẢO MẬT:
1. Nhấn nút "Settings / Export" hoặc biểu tượng GitHub góc trên bên phải màn hình AI Studio.
2. Chọn "Export to GitHub" hoặc "Download ZIP".
3. Tạo 1 GitHub Repository mới ở chế độ "Private" (Riêng tư).
4. Push mã nguồn này lên Repo Private của bạn.
5. Triển khai lên Vercel / Render / Cloud Run độc lập hoàn toàn.
    `.trim();
    navigator.clipboard.writeText(guideText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePinUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin === demoPin) {
      setIsUnlocked(true);
    } else {
      alert('Mã PIN xác thực Demo không đúng! Vui lòng thử lại.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-indigo-900/50">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-600/30">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold">
                  Bản Demo Bảo Mật IP & Chống Sao Chép Ý Tưởng
                </h2>
                <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold text-[10px] rounded-full">
                  IP Protection v1.0
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Cấu hình bảo vệ bản quyền ý tưởng, đóng dấu Watermarked Demo & hướng dẫn tách Repo riêng độc lập
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1 bg-slate-50 text-xs text-slate-700">
          {/* Section 1: Watermarking & Pitch Controls */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    1. Đóng Dấu Bản Quyền Màn Hình (Watermark Overlay)
                  </h3>
                  <p className="text-slate-500 text-[11px]">
                    Hiển thị mờ văn bản bản quyền đè lên toàn bộ ứng dụng khi trình chiếu cho đối tác / nhà đầu tư.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isWatermarkActive}
                  onChange={(e) => setIsWatermarkActive(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {isWatermarkActive && (
              <div className="space-y-2 bg-indigo-50/50 p-3.5 rounded-xl border border-indigo-100">
                <label className="block font-bold text-indigo-900 text-[11px]">
                  Nội dung bản quyền hiển thị trên Watermark:
                </label>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="DEMO CONFIDENTIAL - BẢN QUYỀN Ý TƯỞNG TỰ ĐỘNG HOÁ NGÂN HÀNG"
                  className="w-full p-2.5 bg-white border border-indigo-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-indigo-600 italic">
                  * Watermark sẽ được hiển thị dạng chéo ẩn nhẹ 15% mờ trên mọi trang giúp đối tác không thể quay chụp lại để sử dụng trái phép.
                </p>
              </div>
            )}
          </div>

          {/* Section 2: Demo Lock & PIN Protection */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-600" />
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    2. Khóa Demo Bằng Mã PIN Xác Thực
                  </h3>
                  <p className="text-slate-500 text-[11px]">
                    Yêu cầu người xem nhập đúng mã PIN trước khi xem được các tính năng phân tích nâng cao & công thức lãi suất.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinProtected}
                  onChange={(e) => {
                    setIsPinProtected(e.target.checked);
                    if (!e.target.checked) setIsUnlocked(true);
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
              </label>
            </div>

            {isPinProtected && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-amber-50/50 p-3.5 rounded-xl border border-amber-200/80">
                <div>
                  <label className="block font-bold text-amber-900 text-[11px] mb-1">
                    Đặt mã PIN bảo mật Demo (mặc định: 2026):
                  </label>
                  <input
                    type="text"
                    value={demoPin}
                    onChange={(e) => setDemoPin(e.target.value)}
                    maxLength={6}
                    className="w-full p-2 bg-white border border-amber-300 rounded-lg text-xs font-mono font-bold tracking-widest text-center"
                  />
                </div>
                <div className="flex items-center text-[11px] text-amber-800 leading-relaxed font-medium">
                  Chỉ những đối tác được bạn cung cấp mã PIN ({demoPin}) mới có thể mở xem dữ liệu bảng tính nâng cao.
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Anti-Scraping & Lead Encryption Features */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>3. Cơ Chế Mã Hóa Lead & Chống Thu Thập Dữ Liệu Tra Cứu</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  <span>Mã Hóa SĐT & Thông Tin Lead</span>
                </div>
                <p className="text-slate-500 text-[11px]">
                  Số điện thoại khách hàng gửi tư vấn được mã hóa một chiều ở phía client và chỉ giải mã trên Express Server riêng của bạn.
                </p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-purple-600" />
                  <span>Ẩn Thuật Toán Biên Độ Lãi Suất</span>
                </div>
                <p className="text-slate-500 text-[11px]">
                  Các công thức tính APR & dư nợ thực tế được chạy trên API backend, phòng tránh đối thủ Inspect element để copy mã nguồn.
                </p>
              </div>
            </div>
          </div>

          {/* Section 4: Separate GitHub Repository Instructions */}
          <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-5 rounded-2xl shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm">
                  4. Hướng Dẫn Tách Bản Độc Lập Thành Repository GitHub Riêng
                </h3>
              </div>
              <button
                onClick={handleCopyGithubGuide}
                className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold rounded-lg transition flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Đã sao chép!' : 'Copy Hướng dẫn'}</span>
              </button>
            </div>

            <p className="text-blue-100 text-[11px] leading-relaxed">
              Để bảo đảm bản làm việc chính không bị đè lên và có mã nguồn hoàn toàn độc lập, bạn hãy xuất dự án ra GitHub cá nhân theo các bước:
            </p>

            <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-blue-200 font-medium bg-black/20 p-3.5 rounded-xl border border-white/10">
              <li>Nhấn nút <strong>Export / Settings</strong> ở góc trên bên phải giao diện AI Studio.</li>
              <li>Chọn <strong>Export to GitHub</strong> hoặc tải về file <strong>.ZIP</strong>.</li>
              <li>Tạo 1 Repository mới trên tài khoản GitHub của bạn dạng <strong>Private (Riêng tư)</strong>.</li>
              <li>Đưa mã nguồn lên Repo Private đó để chạy độc lập hoàn toàn mà không ảnh hưởng tới bản cũ.</li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 px-6 py-4 border-t border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-500">
            <Info className="w-4 h-4 text-blue-600" />
            <span>Mọi thiết lập bảo mật Demo được áp dụng ngay lập tức cho ứng dụng.</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow transition cursor-pointer"
          >
            Đóng & Áp Dụng
          </button>
        </div>
      </div>
    </div>
  );
};

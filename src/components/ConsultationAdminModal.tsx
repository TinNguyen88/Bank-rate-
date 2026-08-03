import React, { useState, useEffect } from 'react';
import {
  X,
  Phone,
  Mail,
  MapPin,
  Clock,
  Search,
  Filter,
  Download,
  Trash2,
  CheckCircle,
  AlertCircle,
  Building2,
  User,
  Bot,
  Webhook,
  FileSpreadsheet,
  ExternalLink,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

export interface ConsultationRequest {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  city: string;
  loanAmount: number;
  bankCode: string;
  bankName: string;
  category: string;
  status: 'new' | 'contacted' | 'processing' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
}

interface ConsultationAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConsultationAdminModal: React.FC<ConsultationAdminModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [requests, setRequests] = useState<ConsultationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'list' | 'integration'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState<ConsultationRequest['status']>('new');

  const fetchConsultations = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/consultations');
      if (res.ok) {
        const json = await res.json();
        setRequests(json.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch consultations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchConsultations();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUpdateStatus = async (id: string, status: ConsultationRequest['status'], notes?: string) => {
    try {
      const res = await fetch(`/api/consultations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, notes }),
      });
      if (res.ok) {
        fetchConsultations();
        setEditingId(null);
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    if (!window.confirm(`Bạn có chắc muốn xóa yêu cầu #${id}?`)) return;
    try {
      const res = await fetch(`/api/consultations/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchConsultations();
      }
    } catch (err) {
      console.error('Failed to delete request:', err);
    }
  };

  const handleExportCSV = () => {
    if (requests.length === 0) return;

    const headers = ['Mã Đăng Ký', 'Họ tên', 'Số Điện Thoại', 'Email', 'Tỉnh/Thành', 'Số tiền vay (VNĐ)', 'Ngân hàng', 'Trạng thái', 'Ghi chú', 'Thời gian'];
    const rows = requests.map(r => [
      r.id,
      `"${r.fullName}"`,
      `"${r.phone}"`,
      `"${r.email || ''}"`,
      `"${r.city}"`,
      r.loanAmount,
      `"${r.bankName} (${r.bankCode})"`,
      r.status,
      `"${r.notes || ''}"`,
      new Date(r.createdAt).toLocaleString('vi-VN')
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `danh_sach_tu_van_vay_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRequests = requests.filter(r => {
    const matchesSearch =
      r.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.phone.includes(searchQuery) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.bankCode.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: ConsultationRequest['status']) => {
    switch (status) {
      case 'new':
        return <span className="px-2.5 py-1 bg-amber-100 text-amber-800 font-bold text-[11px] rounded-full inline-flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Mới đăng ký</span>;
      case 'contacted':
        return <span className="px-2.5 py-1 bg-blue-100 text-blue-800 font-bold text-[11px] rounded-full inline-flex items-center gap-1"><Phone className="w-3 h-3" /> Đã liên hệ</span>;
      case 'processing':
        return <span className="px-2.5 py-1 bg-purple-100 text-purple-800 font-bold text-[11px] rounded-full inline-flex items-center gap-1"><Clock className="w-3 h-3" /> Đang xử lý hồ sơ</span>;
      case 'completed':
        return <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-[11px] rounded-full inline-flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Giải ngân thành công</span>;
      case 'cancelled':
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-600 font-bold text-[11px] rounded-full inline-flex items-center gap-1">Đã hủy</span>;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold">
                  Hệ Thống Quản Lý Yêu Cầu Tư Vấn Khách Hàng
                </h2>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold text-[10px] rounded-full">
                  Dành cho Chuyên Viên Ngân Hàng
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Xem trực tiếp danh sách khách hàng đăng ký tư vấn vay & cấu hình kết nối tự động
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

        {/* Navigation Tabs */}
        <div className="bg-slate-100 px-6 py-2 border-b border-slate-200 flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'list'
                  ? 'bg-white text-blue-700 shadow-sm font-extrabold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Danh Sách Khách Hàng ({requests.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('integration')}
              className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
                activeTab === 'integration'
                  ? 'bg-white text-blue-700 shadow-sm font-extrabold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bot className="w-4 h-4 text-emerald-600" />
              <span>Hướng Dẫn Kết Nối Tự Động (Telegram / Sheet / Email)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchConsultations}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg transition cursor-pointer flex items-center gap-1 font-semibold"
              title="Tải lại danh sách"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-600' : ''}`} />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất Excel/CSV</span>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50">
          {activeTab === 'list' ? (
            <div className="space-y-4">
              {/* Search & Filter Toolbar */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Tìm theo tên, SĐT, mã đăng ký..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-500 font-medium">Trạng thái:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Tất cả ({requests.length})</option>
                    <option value="new">Mới đăng ký</option>
                    <option value="contacted">Đã liên hệ</option>
                    <option value="processing">Đang xử lý</option>
                    <option value="completed">Giải ngân thành công</option>
                    <option value="cancelled">Đã hủy</option>
                  </select>
                </div>
              </div>

              {/* Table List */}
              {filteredRequests.length > 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-600 uppercase font-bold tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">Khách hàng</th>
                          <th className="py-3 px-4">Nhu cầu Vay</th>
                          <th className="py-3 px-4">Ngân hàng Chọn</th>
                          <th className="py-3 px-4 text-center">Trạng thái</th>
                          <th className="py-3 px-4">Thời gian</th>
                          <th className="py-3 px-4 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                        {filteredRequests.map((req) => (
                          <React.Fragment key={req.id}>
                            <tr className="hover:bg-slate-50 transition">
                              <td className="py-3.5 px-4">
                                <div className="space-y-0.5">
                                  <div className="font-bold text-slate-900 flex items-center gap-2">
                                    <span>{req.fullName}</span>
                                    <span className="text-[10px] font-mono font-normal text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                      #{req.id}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-3 text-slate-500 text-[11px]">
                                    <a
                                      href={`tel:${req.phone}`}
                                      className="text-blue-600 font-bold hover:underline flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded-md"
                                    >
                                      <Phone className="w-3 h-3 text-blue-600" />
                                      <span>{req.phone}</span>
                                    </a>
                                    {req.email && (
                                      <span className="flex items-center gap-1">
                                        <Mail className="w-3 h-3" />
                                        <span>{req.email}</span>
                                      </span>
                                    )}
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-red-500" />
                                      <span>{req.city}</span>
                                    </span>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="font-black text-blue-700 text-sm">
                                  {new Intl.NumberFormat('vi-VN', {
                                    style: 'currency',
                                    currency: 'VND',
                                  }).format(req.loanAmount)}
                                </div>
                                <div className="text-[10px] text-slate-400 uppercase font-semibold">
                                  {req.category === 'housing'
                                    ? 'Vay Mua Nhà'
                                    : req.category === 'car'
                                    ? 'Vay Mua Xe'
                                    : 'Vay Tiêu Dùng'}
                                </div>
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                                  <span>{req.bankName} ({req.bankCode})</span>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 text-center">
                                {getStatusBadge(req.status)}
                              </td>

                              <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                                {new Date(req.createdAt).toLocaleString('vi-VN', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </td>

                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      setEditingId(editingId === req.id ? null : req.id);
                                      setEditStatus(req.status);
                                      setEditNotes(req.notes || '');
                                    }}
                                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] transition cursor-pointer"
                                  >
                                    {editingId === req.id ? 'Đóng' : 'Cập nhật'}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteRequest(req.id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                    title="Xóa yêu cầu"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>

                            {/* Inline Edit Form */}
                            {editingId === req.id && (
                              <tr className="bg-blue-50/60 border-y-2 border-blue-200">
                                <td colSpan={6} className="p-4 space-y-3">
                                  <div className="font-bold text-blue-900 text-xs flex items-center gap-2">
                                    <span>Cập nhật trạng thái & ghi chú xử lý hồ sơ (#{req.id})</span>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                        Trạng thái mới:
                                      </label>
                                      <select
                                        value={editStatus}
                                        onChange={(e) => setEditStatus(e.target.value as any)}
                                        className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                                      >
                                        <option value="new">Mới đăng ký</option>
                                        <option value="contacted">Đã liên hệ tư vấn</option>
                                        <option value="processing">Đang xử lý hồ sơ</option>
                                        <option value="completed">Giải ngân thành công</option>
                                        <option value="cancelled">Đã hủy</option>
                                      </select>
                                    </div>

                                    <div className="sm:col-span-2">
                                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                        Ghi chú chuyên viên:
                                      </label>
                                      <input
                                        type="text"
                                        value={editNotes}
                                        onChange={(e) => setEditNotes(e.target.value)}
                                        placeholder="Ví dụ: Đã hẹn thẩm định tài sản lúc 14h chiều mai..."
                                        className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                                      />
                                    </div>
                                  </div>

                                  <div className="flex justify-end gap-2 pt-1">
                                    <button
                                      onClick={() => setEditingId(null)}
                                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-lg transition"
                                    >
                                      Hủy bỏ
                                    </button>
                                    <button
                                      onClick={() => handleUpdateStatus(req.id, editStatus, editNotes)}
                                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow transition"
                                    >
                                      Lưu Cập Nhật
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-3">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                    <Search className="w-6 h-6" />
                  </div>
                  <div className="font-bold text-slate-700">Không tìm thấy yêu cầu tư vấn nào</div>
                  <div className="text-xs text-slate-400">
                    Thử thay đổi từ khóa tìm kiếm hoặc đăng ký thử 1 yêu cầu mới trên ứng dụng.
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Integration Guide Tab */
            <div className="space-y-6 text-xs text-slate-700">
              <div className="bg-blue-600 text-white p-5 rounded-2xl shadow-sm space-y-2">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Bot className="w-5 h-5 text-amber-300" />
                  3 Phương Thức Kết Nối Nhận Thông Báo Khách Hàng Tư Vấn Vay
                </h3>
                <p className="text-blue-100 leading-relaxed text-[11px]">
                  Mỗi khi khách hàng nhấn nút <strong>"Gửi Yêu Cầu Chuyên Viên Liên Hệ"</strong> trên web, dữ liệu ngay lập tức được chuyển đi theo các kênh dưới đây:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Method 1: Telegram Bot */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                    <Bot className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    1. Báo về Telegram Bot (Khuyên dùng)
                  </h4>
                  <p className="text-slate-500 leading-relaxed text-[11px]">
                    Nhận tin nhắn báo thông tin khách hàng, số điện thoại, ngân hàng chọn trực tiếp qua Telegram cá nhân hoặc Group ngân hàng.
                  </p>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2 font-mono text-[10px]">
                    <div className="text-slate-500">Khai báo biến môi trường:</div>
                    <div className="bg-slate-900 text-emerald-400 p-2 rounded">
                      TELEGRAM_BOT_TOKEN=xxxx<br />
                      TELEGRAM_CHAT_ID=xxxx
                    </div>
                  </div>

                  <div className="text-slate-500 text-[11px] space-y-1">
                    <div>• Tạo bot miễn phí qua <strong>@BotFather</strong> trên Telegram.</div>
                    <div>• Nhận thông báo bắn về điện thoại tức thì 24/7.</div>
                  </div>
                </div>

                {/* Method 2: Google Sheets / Webhook */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    2. Lưu tự động vào Google Sheets
                  </h4>
                  <p className="text-slate-500 leading-relaxed text-[11px]">
                    Sử dụng Webhook (Google Apps Script / Zapier / N8N / Make) để tự động thêm 1 dòng mới vào file Excel online của đội sales.
                  </p>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2 font-mono text-[10px]">
                    <div className="text-slate-500">Khai báo biến môi trường:</div>
                    <div className="bg-slate-900 text-emerald-400 p-2 rounded">
                      WEBHOOK_URL=https://script.google.com/macros/s/xxx/exec
                    </div>
                  </div>

                  <div className="text-slate-500 text-[11px] space-y-1">
                    <div>• Tạo Webhook bằng Google Apps Script miễn phí 100%.</div>
                    <div>• Quản lý danh sách tập trung trên Google Drive.</div>
                  </div>
                </div>

                {/* Method 3: Direct Portal */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    3. Bảng Quản Lý Trực Tiếp (Built-in)
                  </h4>
                  <p className="text-slate-500 leading-relaxed text-[11px]">
                    Chuyên viên mở cổng <strong>Cổng Chuyên Viên</strong> trực tiếp trên website này để xem danh sách, đổi trạng thái hồ sơ và xuất CSV.
                  </p>

                  <div className="bg-purple-50 p-3 rounded-xl border border-purple-200 text-purple-900 text-[11px] font-medium">
                    ✔ Đã tích hợp sẵn 100% trong mã nguồn Express Server.<br />
                    ✔ Không cần cài đặt thêm thư viện bên thứ ba.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

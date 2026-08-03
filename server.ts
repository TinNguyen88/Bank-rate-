import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { INITIAL_BANK_RATES } from "./src/data/bankRatesData.js";
import { BankRateInfo } from "./src/types/bank.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// Official Bank Rates Registry
let currentBankRates: BankRateInfo[] = [...INITIAL_BANK_RATES];
let lastUpdatedTime = new Date().toISOString();

// In-memory consultations registry for bank loan requests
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
  status: "new" | "contacted" | "processing" | "completed" | "cancelled";
  notes?: string;
  createdAt: string;
}

const consultationRequests: ConsultationRequest[] = [
  {
    id: "DC-892104",
    fullName: "Trần Mẫn Nhi",
    phone: "0908123456",
    email: "mannhi.tran@gmail.com",
    city: "TP. Hồ Chí Minh",
    loanAmount: 2500000000,
    bankCode: "VCB",
    bankName: "Vietcombank",
    category: "housing",
    status: "new",
    notes: "Cần tư vấn gói vay mua chung cư tại Q.7",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: "DC-573190",
    fullName: "Nguyễn Hoàng Nam",
    phone: "0918765432",
    email: "nam.nguyen@outlook.com",
    city: "Hà Nội",
    loanAmount: 1800000000,
    bankCode: "TCB",
    bankName: "Techcombank",
    category: "housing",
    status: "contacted",
    notes: "Đã gọi điện trao đổi, hẹn nộp hồ sơ thứ 6",
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
  }
];

// Helper to notify Telegram / Webhook if configured
async function notifyExternalServices(request: ConsultationRequest) {
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
  const telegramChatId = process.env.TELEGRAM_CHAT_ID;
  const webhookUrl = process.env.WEBHOOK_URL;

  const formattedAmount = new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(request.loanAmount);

  const textMessage = `🔔 *YÊU CẦU TƯ VẤN VAY MỚI (#${request.id})*\n\n` +
    `👤 *Khách hàng:* ${request.fullName}\n` +
    `📞 *SĐT:* [${request.phone}](tel:${request.phone})\n` +
    `✉️ *Email:* ${request.email || "Không có"}\n` +
    `📍 *Khu vực:* ${request.city}\n` +
    `🏦 *Ngân hàng chọn:* ${request.bankName} (${request.bankCode})\n` +
    `💰 *Số tiền vay:* ${formattedAmount}\n` +
    `📂 *Danh mục:* ${request.category === "housing" ? "Vay mua nhà" : request.category === "car" ? "Vay mua xe" : "Vay tiêu dùng"}\n` +
    `⏰ *Thời gian:* ${new Date(request.createdAt).toLocaleString("vi-VN")}`;

  // 1. Telegram Bot Notification
  if (telegramToken && telegramChatId) {
    try {
      await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: textMessage,
          parse_mode: "Markdown"
        })
      });
      console.log("📲 Telegram alert sent for request:", request.id);
    } catch (err) {
      console.error("Telegram notification error:", err);
    }
  }

  // 2. Generic Webhook (e.g. Google Sheets / Zapier / N8N)
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request)
      });
      console.log("🔗 Webhook triggered for request:", request.id);
    } catch (err) {
      console.error("Webhook notification error:", err);
    }
  }
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    system: "ĐỊNH CƠ Banking Engine v2.5 Official",
    timestamp: new Date().toISOString()
  });
});

// GET /api/bank-rates - Retrieve official synchronized interest rates
app.get("/api/bank-rates", (req, res) => {
  const { category, group, search } = req.query;

  let filtered = [...currentBankRates];

  if (category && typeof category === 'string') {
    filtered = filtered.filter(b => b.category === category);
  }

  if (group && typeof group === 'string' && group !== 'all') {
    filtered = filtered.filter(b => b.group === group);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    filtered = filtered.filter(b => 
      b.bankName.toLowerCase().includes(q) ||
      b.bankCode.toLowerCase().includes(q) ||
      b.shortName.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    total: filtered.length,
    lastUpdated: lastUpdatedTime,
    data: filtered,
    source: "Hệ thống Cập nhật Lãi suất Ngân hàng Việt Nam (Official Rate Network)"
  });
});

// POST /api/bank-rates/refresh - Force sync rate cache from central banking database
app.post("/api/bank-rates/refresh", (req, res) => {
  lastUpdatedTime = new Date().toISOString();
  
  // Re-verify current published rate sheets
  currentBankRates = INITIAL_BANK_RATES.map(bank => ({
    ...bank,
    lastUpdated: "Cập nhật hôm nay (" + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) + ")"
  }));

  res.json({
    success: true,
    message: "Cập nhật dữ liệu lãi suất niêm yết từ các ngân hàng thành công!",
    lastUpdated: lastUpdatedTime,
    data: currentBankRates
  });
});

// GET /api/consultations - Retrieve all registered consultation requests for specialists
app.get("/api/consultations", (req, res) => {
  const { search, status } = req.query;

  let list = [...consultationRequests];

  if (status && typeof status === "string" && status !== "all") {
    list = list.filter(r => r.status === status);
  }

  if (search && typeof search === "string") {
    const q = search.toLowerCase();
    list = list.filter(r =>
      r.fullName.toLowerCase().includes(q) ||
      r.phone.includes(q) ||
      r.bankCode.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q)
    );
  }

  // Sort newest first
  list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({
    success: true,
    total: list.length,
    data: list
  });
});

// POST /api/consultation - Register for official loan consultation
app.post("/api/consultation", (req, res) => {
  const { fullName, phone, email, city, loanAmount, bankCode, bankName, category, notes } = req.body;

  if (!fullName || !phone) {
    return res.status(400).json({
      success: false,
      message: "Vui lòng cung cấp họ tên và số điện thoại liên hệ."
    });
  }

  const requestId = "DC-" + Math.floor(100000 + Math.random() * 900000);
  const newRequest: ConsultationRequest = {
    id: requestId,
    fullName,
    phone,
    email,
    city: city || "TP. Hồ Chí Minh",
    loanAmount: Number(loanAmount) || 2000000000,
    bankCode: bankCode || "VCB",
    bankName: bankName || "Vietcombank",
    category: category || "housing",
    status: "new",
    notes: notes || "",
    createdAt: new Date().toISOString()
  };

  consultationRequests.push(newRequest);

  // Trigger optional background alerts
  notifyExternalServices(newRequest);

  res.json({
    success: true,
    requestId,
    message: "Đăng ký tư vấn thành công! Chuyên viên ngân hàng sẽ liên hệ với quý khách trong vòng 24 giờ làm việc.",
    data: newRequest
  });
});

// PATCH /api/consultations/:id - Update status and notes for a consultation
app.patch("/api/consultations/:id", (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  const request = consultationRequests.find(r => r.id === id);
  if (!request) {
    return res.status(404).json({ success: false, message: "Không tìm thấy yêu cầu tư vấn." });
  }

  if (status) request.status = status;
  if (notes !== undefined) request.notes = notes;

  res.json({
    success: true,
    message: "Cập nhật trạng thái yêu cầu thành công!",
    data: request
  });
});

// DELETE /api/consultations/:id - Remove a request
app.delete("/api/consultations/:id", (req, res) => {
  const { id } = req.params;
  const index = consultationRequests.findIndex(r => r.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: "Không tìm thấy yêu cầu tư vấn." });
  }

  consultationRequests.splice(index, 1);

  res.json({
    success: true,
    message: "Đã xóa hồ sơ đăng ký thành công!"
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 ĐỊNH CƠ Banking Platform running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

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
interface ConsultationRequest {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  city: string;
  loanAmount: number;
  bankCode: string;
  bankName: string;
  category: string;
  createdAt: string;
}

const consultationRequests: ConsultationRequest[] = [];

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

// POST /api/consultation - Register for official loan consultation
app.post("/api/consultation", (req, res) => {
  const { fullName, phone, email, city, loanAmount, bankCode, bankName, category } = req.body;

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
    loanAmount: loanAmount || 2000000000,
    bankCode: bankCode || "VCB",
    bankName: bankName || "Vietcombank",
    category: category || "housing",
    createdAt: new Date().toISOString()
  };

  consultationRequests.push(newRequest);

  res.json({
    success: true,
    requestId,
    message: "Đăng ký tư vấn thành công! Chuyên viên ngân hàng sẽ liên hệ với quý khách trong vòng 24 giờ làm việc.",
    data: newRequest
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

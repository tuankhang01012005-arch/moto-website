require('dotenv').config();
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const app = express();
app.disable('x-powered-by');

// Cấu hình Security Headers (Chống Clickjacking, MIME-sniffing, XSS, Info Leakage)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Cấu hình CORS chỉ cho phép các domain hợp lệ
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174,http://localhost:4173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    const isTunnelOrRenderOrigin = typeof origin === 'string' && /^https:\/\/[a-z0-9-]+\.(trycloudflare\.com|ngrok-free\.app|ngrok\.io|onrender\.com)$/i.test(origin);
    if (!origin || allowedOrigins.includes(origin) || isTunnelOrRenderOrigin) {
      return callback(null, true);
    }
    return callback(new Error('CORS policy: Origin không được phép truy cập'));
  },
  credentials: true
}));

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

// Kết nối CSDL PostgreSQL qua DATABASE_URL (Render/Cloud) hoặc biến môi trường (.env)
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'quanlybanmoto',
      password: process.env.DB_PASSWORD || '123456',
      port: parseInt(process.env.DB_PORT || '5432', 10),
    });

// =========================================================================
// BẢO MẬT: BCRYPT, JWT (HS256), RATE LIMITER & MIDDLEWARE PHÂN QUYỀN
// =========================================================================
const JWT_SECRET = process.env.JWT_SECRET || crypto.createHash('sha256').update('khang-moto-dev-secret-fallback').digest('hex');
const JWT_EXPIRES_IN_SEC = parseInt(process.env.JWT_EXPIRES_IN_SEC || '86400', 10);
const BCRYPT_ROUNDS = 10;
const isBcryptHash = (val) => typeof val === 'string' && /^\$2[aby]\$\d{2}\$/.test(val);
const SENTINEL_PASSWORDS = new Set(['GOOGLE_AUTH', 'DEPOSIT_GUEST', 'GUEST_ORDER']);

const base64UrlEncode = (input) => Buffer.from(input).toString('base64url');

const signAuthToken = (user) => {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(JSON.stringify({
    sub: user.user_id,
    email: user.email,
    role: user.role || 'CUSTOMER',
    iat: now,
    exp: now + JWT_EXPIRES_IN_SEC
  }));
  const data = `${header}.${payload}`;
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  return `${data}.${signature}`;
};

const verifyAuthToken = (token) => {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
};

const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice(7).trim();
};

const loadUserFromToken = async (req) => {
  const token = extractBearerToken(req);
  const decoded = verifyAuthToken(token);
  if (!decoded || !decoded.sub) return null;

  const res = await pool.query(
    `SELECT user_id, email, full_name, phone,
            COALESCE(role, 'CUSTOMER') AS role,
            COALESCE(status, 'ACTIVE') AS status
     FROM users
     WHERE user_id = $1`,
    [decoded.sub]
  );
  const user = res.rows[0];
  if (!user || user.status === 'LOCKED') return null;
  return user;
};

const requireAuth = async (req, res, next) => {
  try {
    const user = await loadUserFromToken(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '🔒 Phiên đăng nhập hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại!'
      });
    }
    req.user = user;
    return next();
  } catch (err) {
    console.error('❌ Lỗi xác thực token:', err.message);
    return res.status(500).json({ success: false, message: 'Lỗi máy chủ khi xác thực!' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || String(req.user.role || '').toUpperCase() !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: '⛔ Bạn không có quyền Quản trị viên (Admin) để thực hiện thao tác này!'
    });
  }
  return next();
};

const getOptionalAuthUser = async (req) => {
  try {
    return await loadUserFromToken(req);
  } catch {
    return null;
  }
};

// Rate Limiter chống Brute-force / Spam / DDoS
const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 15, message = 'Quá nhiều yêu cầu. Vui lòng thử lại sau!' }) => {
  const hits = new Map();
  // Dọn dẹp định kỳ các key đã hết hạn để tránh rò rỉ bộ nhớ
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of hits.entries()) {
      if (now > record.resetAt) hits.delete(key);
    }
  }, windowMs);
  if (cleanupTimer.unref) cleanupTimer.unref();

  return (req, res, next) => {
    const key = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const now = Date.now();
    const record = hits.get(key);
    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (record.count >= max) {
      const retrySec = Math.ceil((record.resetAt - now) / 1000);
      return res.status(429).json({
        success: false,
        message: `${message} (Thử lại sau ${retrySec}s)`
      });
    }
    record.count += 1;
    return next();
  };
};

const apiGeneralLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 1500,
  message: '⚠️ Hệ thống nhận thấy lưu lượng truy cập bất thường từ IP của bạn.'
});

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: '⚠️ Bạn đã thử đăng nhập/đăng ký quá nhiều lần. Vui lòng đợi ít phút!'
});

const publicBookingLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: '⚠️ Bạn gửi quá nhiều yêu cầu đặt lịch/đặt hàng. Vui lòng thử lại sau ít phút!'
});

app.use('/api', apiGeneralLimiter);

// Các hàm Validate đầu vào (Input Validation)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ORDER_STATUSES = new Set(['pending', 'confirmed', 'deposited', 'shipping', 'completed', 'cancelled']);
const VALID_USER_STATUSES = new Set(['ACTIVE', 'LOCKED']);
const VALID_APPOINTMENT_STATUSES = new Set(['pending', 'confirmed', 'completed', 'cancelled']);

// HÀM HỖ TRỢ: Lọc chuỗi và ép về số nguyên an toàn trong giới hạn PostgreSQL INTEGER (max 2,147,483,647)
const parseNum = (val) => {
  let num = 0;
  if (typeof val === 'number') {
    num = Math.round(val);
  } else {
    const str = String(val || 0).trim();
    // Nếu là chuỗi số thập phân từ PostgreSQL NUMERIC (vd: "199000000.00") thì giữ phần nguyên, không gộp ".00" thành *100
    if (/^\d+\.\d{1,2}$/.test(str)) {
      num = Math.round(parseFloat(str)) || 0;
    } else {
      num = parseInt(str.replace(/[^\d]/g, ''), 10) || 0;
    }
  }
  // Giới hạn trong khoảng safe INTEGER 32-bit của PostgreSQL
  if (num > 2147483647) {
    return (Math.abs(num) % 2000000000) + 1;
  }
  return num;
};

// HÀM HỖ TRỢ: Chuyển chuỗi giá tiền "85.000.000 đ", "85,000,000" hoặc "199000000.00" → số thực 85000000
const parsePrice = (val) => {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'number') return val;
  const str = String(val).trim();
  if (/^\d+\.\d{1,2}$/.test(str)) {
    const dec = parseFloat(str);
    return isNaN(dec) ? 0 : dec;
  }
  // Xóa mọi ký tự không phải số và dấu chấm/phẩy thập phân
  const cleaned = str.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};

// HÀM HỖ TRỢ: Định dạng số → chuỗi giá tiền "85.000.000 đ" để hiển thị
const formatPrice = (val) => {
  if (val === undefined || val === null || val === '') return '0 đ';
  const num = parseFloat(val);
  if (isNaN(num)) return String(val);
  return num.toLocaleString('vi-VN') + ' đ';
};

// Khởi tạo bảng Users và Seed sẵn 2 tài khoản Admin
const initUserTables = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id SERIAL PRIMARY KEY,
        email VARCHAR(150) UNIQUE NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        password_hash VARCHAR(255) DEFAULT '123456',
        role VARCHAR(20) DEFAULT 'CUSTOMER',
        status VARCHAR(20) DEFAULT 'ACTIVE',
        is_verified BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'CUSTOMER';`);
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'ACTIVE';`);
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS default_address TEXT;`);
    await pool.query(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;`);
    await pool.query(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_status_check;`);

    // Tự động seed sẵn 2 tài khoản Admin vào CSDL PostgreSQL (mật khẩu đã băm bcrypt)
    const adminHash1 = await bcrypt.hash('admin123', BCRYPT_ROUNDS);
    const adminHash2 = await bcrypt.hash('123456', BCRYPT_ROUNDS);
    await pool.query(
      `INSERT INTO users (email, full_name, phone, password_hash, role, status)
       VALUES 
         ('admin@gmail.com', 'Quản trị viên Admin', '0901234567', $1, 'ADMIN', 'ACTIVE'),
         ('khangb2306543@student.ctu.edu.vn', 'Tiêu Tuấn Khang (Admin)', '0987654321', $2, 'ADMIN', 'ACTIVE')
       ON CONFLICT (email) DO UPDATE SET role = 'ADMIN', status = 'ACTIVE';`,
      [adminHash1, adminHash2]
    );

    // Tự động băm mật khẩu legacy plain-text & cấp mật khẩu mặc định (123456) cho tài khoản khách vãng lai chưa có mật khẩu
    const legacyUsers = await pool.query(`SELECT user_id, password_hash FROM users`);
    for (const u of legacyUsers.rows) {
      if (!u.password_hash || SENTINEL_PASSWORDS.has(u.password_hash)) {
        const defaultHashed = await bcrypt.hash('123456', BCRYPT_ROUNDS);
        await pool.query(`UPDATE users SET password_hash = $1 WHERE user_id = $2`, [defaultHashed, u.user_id]);
      } else if (!isBcryptHash(u.password_hash)) {
        const hashed = await bcrypt.hash(String(u.password_hash), BCRYPT_ROUNDS);
        await pool.query(`UPDATE users SET password_hash = $1 WHERE user_id = $2`, [hashed, u.user_id]);
      }
    }

    console.log('✅ Bảng users (mật khẩu mã hóa bcrypt) và 2 tài khoản Admin đã sẵn sàng!');
  } catch (err) {
    console.error('❌ Lỗi khởi tạo bảng users PostgreSQL:', err.message);
  }
};
initUserTables();

// Khởi tạo & nới lỏng ràng buộc CSDL cho bảng Order / Order Items (tránh lỗi khóa ngoại product_id)
const initOrderTables = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS showrooms (
        showroom_id SERIAL PRIMARY KEY,
        showroom_name VARCHAR(200) NOT NULL,
        address TEXT
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        order_id SERIAL PRIMARY KEY,
        user_id INT,
        order_code VARCHAR(50) UNIQUE NOT NULL,
        total_amount NUMERIC DEFAULT 0,
        deposit_amount NUMERIC DEFAULT 0,
        order_type VARCHAR(30) DEFAULT 'PARTS',
        showroom_id INT,
        status VARCHAR(30) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        order_item_id SERIAL PRIMARY KEY,
        order_id INT REFERENCES orders(order_id) ON DELETE CASCADE,
        product_id INT,
        product_name_snapshot VARCHAR(255),
        unit_price NUMERIC DEFAULT 0,
        quantity INT DEFAULT 1
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_status_history (
        history_id SERIAL PRIMARY KEY,
        order_id INT REFERENCES orders(order_id) ON DELETE CASCADE,
        status VARCHAR(30),
        note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await pool.query(`ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_product_id_fkey;`);
    await pool.query(`ALTER TABLE order_items ALTER COLUMN product_id DROP NOT NULL;`);
    await pool.query(`ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_showroom_id_fkey;`);
    await pool.query(`ALTER TABLE orders ALTER COLUMN showroom_id DROP NOT NULL;`);
    // Tự động sửa các đơn cũ bị nhân 100 do lỗi parse ".00" của PostgreSQL NUMERIC
    await pool.query(`UPDATE order_items SET unit_price = ROUND(unit_price / 100.0) WHERE unit_price >= 2000000000;`);
    await pool.query(`UPDATE orders SET total_amount = ROUND(total_amount / 100.0) WHERE total_amount >= 2000000000;`);
    console.log('✅ Đã cấu hình và sẵn sàng các bảng orders, order_items, showrooms!');
  } catch (err) {
    console.warn('⚠️ Cảnh báo cấu hình bảng order_items/orders:', err.message);
  }
};
initOrderTables();

// Khởi tạo bảng Sản Phẩm (Products) đồng bộ CSDL PostgreSQL
const initProductTables = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        product_id SERIAL PRIMARY KEY,
        sku VARCHAR(100),
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) DEFAULT 'XE MÁY',
        brand VARCHAR(100),
        price VARCHAR(100),
        img TEXT,
        origin VARCHAR(100),
        warranty VARCHAR(100),
        description TEXT,
        stock INT DEFAULT 10,
        specs JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS name VARCHAR(255);`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS sku VARCHAR(100);`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'XE MÁY';`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS brand VARCHAR(100);`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS img TEXT;`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS origin VARCHAR(100);`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS warranty VARCHAR(100);`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS description TEXT;`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS stock INT DEFAULT 10;`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS specs JSONB DEFAULT '{}'::jsonb;`);

    // Gỡ ràng buộc NOT NULL của tất cả các cột khóa ngoại không cần thiết
    const dropNotNullCols = ['category_id', 'brand_id', 'slug', 'product_type', 'vehicle_variant_id', 'sale_price', 'is_active'];
    for (const col of dropNotNullCols) {
      try {
        await pool.query(`ALTER TABLE products ALTER COLUMN ${col} DROP NOT NULL;`);
      } catch { /* Bỏ qua nếu cột không tồn tại */ }
    }


    // Chuyển dữ liệu từ product_name (nếu có) sang name rồi xóa cột thừa product_name
    try {
      await pool.query(`UPDATE products SET name = product_name WHERE (name IS NULL OR name = '') AND product_name IS NOT NULL;`);
      await pool.query(`ALTER TABLE products DROP COLUMN IF EXISTS product_name;`);
    } catch { /* Bỏ qua nếu cột product_name không tồn tại */ }


    const checkCount = await pool.query(`SELECT COUNT(*) FROM products`);
    if (parseInt(checkCount.rows[0].count, 10) === 0) {
      console.log('📦 Tiến hành tự động seed sản phẩm khởi tạo vào PostgreSQL...');
      const specsMap = {
        'YAM-R3-2024': { 'Động cơ': '2 xi-lanh song song, 4 thì, DOHC, làm mát bằng nước', 'Dung tích xi-lanh': '321 cc', 'Đường kính x Hành trình': '68,0 x 44,1 mm', 'Tỉ số nén': '11,2 : 1', 'Công suất tối đa': '42 PS @ 10.750 rpm', 'Mô-men xoắn tối đa': '29,6 Nm @ 9.000 rpm', 'Hộp số': '6 cấp', 'Dẫn động': 'Xích', 'Chiều dài x Rộng x Cao': '2.090 x 730 x 1.140 mm', 'Chiều cao yên': '780 mm', 'Khoảng cách trục': '1.380 mm', 'Khối lượng (không tải)': '169 kg', 'Dung tích bình xăng': '14 lít', 'Phuộc trước': 'Ống lồng telescopic, 41 mm', 'Phuộc sau': 'Đơn, đòn kép', 'Phanh trước': 'Đĩa 298 mm, kẹp 2 piston', 'Phanh sau': 'Đĩa 220 mm, kẹp 1 piston', 'Lốp trước': '110/70 ZR17', 'Lốp sau': '140/70 ZR17', 'Hệ thống an toàn': 'ABS 2 kênh' },
        'KAW-Z900-2024': { 'Động cơ': '4 xi-lanh thẳng hàng, 4 thì, DOHC, làm mát bằng nước', 'Dung tích xi-lanh': '948 cc', 'Đường kính x Hành trình': '73,4 x 56,0 mm', 'Tỉ số nén': '11,8 : 1', 'Công suất tối đa': '125 PS @ 9.500 rpm', 'Mô-men xoắn tối đa': '98,6 Nm @ 7.700 rpm', 'Hộp số': '6 cấp', 'Dẫn động': 'Xích', 'Chiều dài x Rộng x Cao': '2.070 x 775 x 1.075 mm', 'Chiều cao yên': '795 mm', 'Khoảng cách trục': '1.450 mm', 'Khối lượng (không tải)': '212 kg', 'Dung tích bình xăng': '17 lít', 'Phuộc trước': 'Ống lồng telescopic đảo ngược, 41 mm', 'Phuộc sau': 'Đơn, có thể điều chỉnh', 'Phanh trước': 'Đĩa đôi 300 mm, kẹp 4 piston', 'Phanh sau': 'Đĩa 250 mm, kẹp 1 piston', 'Lốp trước': '120/70 ZR17', 'Lốp sau': '180/70 ZR17', 'Hệ thống an toàn': 'ABS, Traction Control (KTRC)', 'Chế độ lái': 'Sport / Road / Rain / Rider' },
        'DUC-PANI-V4': { 'Động cơ': 'Desmosedici Stradale V4 90°, DOHC Desmodromic', 'Dung tích xi-lanh': '1.103 cc', 'Đường kính x Hành trình': '81 x 53,5 mm', 'Tỉ số nén': '14 : 1', 'Công suất tối đa': '214 PS @ 13.000 rpm', 'Mô-men xoắn tối đa': '124 Nm @ 9.500 rpm', 'Hộp số': '6 cấp + Quick Shifter lên/xuống', 'Dẫn động': 'Xích', 'Chiều dài x Rộng x Cao': '2.086 x 750 x 1.143 mm', 'Chiều cao yên': '830 mm', 'Khoảng cách trục': '1.469 mm', 'Khối lượng (không tải)': '195,5 kg', 'Dung tích bình xăng': '16 lít', 'Phuộc trước': 'Öhlins NPX25/30 pressurized 43 mm', 'Phuộc sau': 'Öhlins TTX36 monoshock', 'Phanh trước': 'Đĩa đôi 330 mm, Brembo Stylema 4 piston', 'Phanh sau': 'Đĩa 245 mm, Brembo 2 piston', 'Lốp trước': '120/70 ZR17', 'Lốp sau': '200/60 ZR17', 'Hệ thống điện tử': 'Cornering ABS, DTC EVO, DWC EVO, DSC, DQS EVO', 'Màn hình': 'TFT màu 6.5 inch' },
        'HON-CBR650R': { 'Động cơ': '4 xi-lanh thẳng hàng, 4 thì, DOHC, làm mát bằng nước', 'Dung tích xi-lanh': '649 cc', 'Đường kính x Hành trình': '67 x 46,0 mm', 'Tỉ số nén': '11,6 : 1', 'Công suất tối đa': '95 PS @ 12.000 rpm', 'Mô-men xoắn tối đa': '64 Nm @ 8.500 rpm', 'Hộp số': '6 cấp', 'Dẫn động': 'Xích', 'Chiều dài x Rộng x Cao': '2.135 x 750 x 1.150 mm', 'Chiều cao yên': '810 mm', 'Khoảng cách trục': '1.450 mm', 'Khối lượng (không tải)': '202 kg', 'Dung tích bình xăng': '15,4 lít', 'Phuộc trước': 'Ống lồng telescopic đảo ngược, 41 mm', 'Phuộc sau': 'Pro-Link đơn, điều chỉnh preload', 'Phanh trước': 'Đĩa đôi 310 mm, kẹp 4 piston', 'Phanh sau': 'Đĩa 240 mm, kẹp 1 piston', 'Lốp trước': '120/70 ZR17', 'Lốp sau': '180/55 ZR17', 'Hệ thống an toàn': 'ABS 2 kênh' },
        'VESPA-SPRINT-125': { 'Động cơ': '1 xi-lanh, 4 thì, SOHC, làm mát bằng không khí + dầu', 'Dung tích xi-lanh': '124,5 cc', 'Đường kính x Hành trình': '57,0 x 48,6 mm', 'Tỉ số nén': '11,5 : 1', 'Công suất tối đa': '9,6 PS @ 7.750 rpm', 'Mô-men xoắn tối đa': '10,2 Nm @ 6.000 rpm', 'Hộp số': 'CVT tự động', 'Dẫn động': 'Trực tiếp (CVT)', 'Chiều dài x Rộng x Cao': '1.895 x 740 x 1.095 mm', 'Chiều cao yên': '790 mm', 'Khoảng cách trục': '1.330 mm', 'Khối lượng (không tải)': '132 kg', 'Dung tích bình xăng': '7 lít', 'Phuộc trước': 'Đơn lắc, lò xo trụ + giảm chấn thủy lực', 'Phuộc sau': 'Đôi, lò xo trụ + giảm chấn thủy lực', 'Phanh trước': 'Đĩa 200 mm, ABS', 'Phanh sau': 'Trống 140 mm', 'Lốp trước': '110/70 - 11', 'Lốp sau': '120/70 - 10', 'Khung': 'Thép, monocoque' },
        'AKRA-R3-SLIPON': { 'Chất liệu ống xả': 'Titanium Grade 1', 'Chất liệu đầu pô': 'Carbon sợi cacbon cao cấp', 'Tương thích': 'Yamaha YZF-R3 / MT-03 (2015-2024)', 'Kiểu lắp': 'Slip-On (thay thế đoạn cuối)', 'Tiêu chuẩn khí thải': 'Race only', 'Tăng công suất': '+3-5 PS so với pô zin', 'Giảm khối lượng': 'Nhẹ hơn ~60% so với pô nguyên bản', 'Màu sắc': 'Bạc Titanium + đầu Carbon đen', 'Nội dung hộp': '1 ống xả + 1 kẹp cố định + hướng dẫn lắp đặt' },
        'OHLINS-STX46': { 'Loại': 'Monoshock đơn thân', 'Đường kính piston': '46 mm', 'Hành trình': '70 mm', 'Điều chỉnh': 'Preload vô cấp + Rebound + Compression damping', 'Chất liệu thân': 'Hợp kim nhôm anodized', 'Chất liệu lò xo': 'Thép Chromoly', 'Tương thích': 'Universal 340-360 mm (nhiều dòng xe)', 'Khối lượng': '2,1 kg', 'Màu sắc': 'Vàng Öhlins đặc trưng', 'Nội dung hộp': '1 phuộc + dầu Öhlins R&T + hướng dẫn lắp đặt' },
        'BREMBO-RCS19': { 'Loại': 'Tay phanh xi-lanh chính thể thao', 'Đường kính piston chủ': '19 mm', 'Tỉ số đòn bẩy': 'Điều chỉnh 3 vị trí (Corsa Corta)', 'Khoảng cách tay cầm': 'Điều chỉnh 4 mức', 'Bình chứa dầu': 'Tích hợp 12 ml', 'Chất liệu thân': 'Hợp kim nhôm CNC', 'Tương thích': 'Universal – ren M10 x 1,25', 'Khối lượng': '260 g', 'Tiêu chuẩn': 'Homologated đường đua' },
        'AGV-PISTA-GP-RR': { 'Loại mũ': 'Fullface Racing', 'Chất liệu vỏ': 'Carbon sợi Toray T700 (5 lớp)', 'Trọng lượng': '1.350 g (size M)', 'Tiêu chuẩn an toàn': 'ECE 22.06 / DOT / FIM Homologation', 'Hệ thống thông gió': '10 cửa hút + 4 cửa xả', 'Kính chắn gió': 'Iridium Silver, chống tia UV 99%', 'Lớp lót': 'Satin & Sport kháng khuẩn, tháo giặt được', 'Hệ thống cằm': 'Khóa D-ring đôi', 'Sizes có sẵn': 'XS / S / M / L / XL / XXL' },
        'DAINESE-MISANO-2': { 'Loại': 'Bộ giáp da full-body 1 mảnh', 'Chất liệu chính': 'Da bò thuộc Tutu và da lộn cao cấp', 'Hệ thống túi khí': 'D-Air Racing – điện tử tích hợp', 'Thời gian kích hoạt túi khí': '< 45 mili-giây', 'Bảo vệ vai / khuỷu / đầu gối': 'Giáp cứng CE Level 2 Pro-Shape', 'Bảo vệ lưng': 'Tấm lưng CE Level 2 (Wave Back Protector)', 'Tiêu chuẩn': 'CE EN 13595 Cấp 2', 'Kết nối': 'Bluetooth với app Dainese D-air', 'Sizes có sẵn': '44 / 46 / 48 / 50 / 52 / 54 / 56 / 58' }
      };

      const defaultProducts = [
        { sku: 'YAM-R3-2024', name: 'Yamaha YZF-R3 2024', category: 'XE MÁY', brand: 'Yamaha', price: '132,000,000 đ', img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80', origin: 'Nhật Bản', warranty: '3 năm hoặc 30.000 km', description: 'Môtô thể thao tầm trung phân khối lớn 321cc mạnh mẽ.', stock: 15 },
        { sku: 'KAW-Z900-2024', name: 'Kawasaki Z900 ABS', category: 'XE MÁY', brand: 'Kawasaki', price: '320,000,000 đ', img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80', origin: 'Nhật Bản', warranty: '2 năm', description: 'Supernaked thần thánh 948cc 4 xi-lanh âm thanh uy lực.', stock: 8 },
        { sku: 'DUC-PANI-V4', name: 'Ducati Panigale V4 S', category: 'XE MÁY', brand: 'Ducati', price: '990,000,000 đ', img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80', origin: 'Ý', warranty: '2 năm không giới hạn km', description: 'Superbike hàng đầu thế giới với động cơ Desmosedici Stradale.', stock: 5 },
        { sku: 'HON-CBR650R', name: 'Honda CBR650R ABS', category: 'XE MÁY', brand: 'Honda', price: '254,000,000 đ', img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80', origin: 'Thái Lan', warranty: '3 năm', description: 'Sportbike 4 xi-lanh mượt mà dễ lái đẳng cấp Honda.', stock: 12 },
        { sku: 'VESPA-SPRINT-125', name: 'Vespa Sprint 125 i-Get', category: 'XE MÁY', brand: 'Vespa', price: '82,500,000 đ', img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80', origin: 'Ý', warranty: '3 năm', description: 'Tay ga thời trang phong cách Ý biểu tượng.', stock: 20 },
        { sku: 'AKRA-R3-SLIPON', name: 'Pô Akrapovic GP Slip-On Titanium', category: 'PHỤ TÙNG', brand: 'Akrapovic', price: '14,500,000 đ', img: 'https://images.unsplash.com/photo-1615172282427-9a57ef2d142e?auto=format&fit=crop&w=600&q=80', origin: 'Slovenia', warranty: '12 tháng', description: 'Pô nhập khẩu cao cấp tăng công suất & âm thanh uy lực.', stock: 25 },
        { sku: 'OHLINS-STX46', name: 'Phuộc Sau Ohlins STX 46 Monoshock', category: 'PHỤ TÙNG', brand: 'Ohlins', price: '18,800,000 đ', img: 'https://images.unsplash.com/photo-1615172282427-9a57ef2d142e?auto=format&fit=crop&w=600&q=80', origin: 'Thụy Điển', warranty: '24 tháng', description: 'Phuộc cao cấp tùy chỉnh êm ái khi ôm cua ở tốc độ cao.', stock: 10 },
        { sku: 'BREMBO-RCS19', name: 'Tay Phanh Brembo 19RCS Corsa Corta', category: 'PHỤ TÙNG', brand: 'Brembo', price: '9,200,000 đ', img: 'https://images.unsplash.com/photo-1615172282427-9a57ef2d142e?auto=format&fit=crop&w=600&q=80', origin: 'Ý', warranty: '12 tháng', description: 'Tay phanh cúp Corsa Corta 3 chế độ phản hồi tức thì.', stock: 30 },
        { sku: 'AGV-PISTA-GP-RR', name: 'Nón Bảo Hiểm Fullface AGV Pista GP RR', category: 'PHỤ KIỆN', brand: 'AGV', price: '38,500,000 đ', img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80', origin: 'Ý', warranty: '5 năm', description: 'Mũ bảo hiểm Carbon chuẩn Moto GP an toàn tuyệt đối.', stock: 15 },
        { sku: 'DAINESE-MISANO-2', name: 'Áo Giáp Da Dainese Misano 2 D-Air', category: 'PHỤ KIỆN', brand: 'Dainese', price: '45,000,000 đ', img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80', origin: 'Ý', warranty: '2 năm', description: 'Bộ giáp da cao cấp tích hợp túi khí bảo vệ thông minh.', stock: 6 }
      ];

      for (const p of defaultProducts) {
        const specs = specsMap[p.sku] || {};
        await pool.query(
          `INSERT INTO products (sku, name, category, brand, price, img, origin, warranty, description, stock, specs)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [p.sku, p.name, p.category, p.brand, p.price, p.img, p.origin, p.warranty, p.description, p.stock, JSON.stringify(specs)]
        );
      }
      console.log('✅ Đã seed dữ liệu sản phẩm mặc định vào bảng products PostgreSQL!');
    } else {
      console.log(`✅ Bảng products PostgreSQL đã sẵn sàng (${checkCount.rows[0].count} sản phẩm)!`);
    }
  } catch (err) {
    console.error('❌ Lỗi khởi tạo bảng products PostgreSQL:', err.message);
  }
};
initProductTables();

// Khởi tạo bảng Lịch Hẹn Bảo Dưỡng & Lái Thử Xe (Appointments)
const initAppointmentTables = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        appointment_id SERIAL PRIMARY KEY,
        appointment_code VARCHAR(30) UNIQUE NOT NULL,
        user_id INT,
        booking_type VARCHAR(30) NOT NULL DEFAULT 'MAINTENANCE',
        service_or_bike VARCHAR(255) NOT NULL,
        bike_plate_or_model VARCHAR(150),
        showroom_branch VARCHAR(200) NOT NULL,
        appointment_date DATE NOT NULL,
        appointment_time VARCHAR(30) NOT NULL,
        customer_name VARCHAR(120) NOT NULL,
        customer_phone VARCHAR(30) NOT NULL,
        customer_email VARCHAR(150),
        note TEXT,
        status VARCHAR(30) DEFAULT 'pending',
        admin_note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Bảng appointments PostgreSQL đã sẵn sàng!');
  } catch (err) {
    console.error('❌ Lỗi khởi tạo bảng appointments PostgreSQL:', err.message);
  }
};
initAppointmentTables();


// =========================================================================
// 1A. API ĐĂNG KÝ TÀI KHOẢN MỚI (BĂM BCRYPT + VALIDATION + RATE LIMIT)
// =========================================================================
app.post('/api/auth/register', authRateLimiter, async (req, res) => {
  const { email, fullName, phone, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập Email và Mật khẩu!' });
  }

  const cleanEmail = String(email).toLowerCase().trim();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ success: false, message: 'Định dạng Email không hợp lệ!' });
  }

  const rawPassword = String(password);
  if (rawPassword.length < 6 || rawPassword.length > 128) {
    return res.status(400).json({ success: false, message: 'Mật khẩu phải có từ 6 đến 128 ký tự!' });
  }

  try {
    // Kiểm tra xem Email đã tồn tại trong CSDL chưa
    const existing = await pool.query('SELECT user_id, password_hash, role, status FROM users WHERE email = $1', [cleanEmail]);
    const hashedPassword = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);
    const safeFullName = String(fullName || 'Khách hàng').trim().slice(0, 100);
    const safePhone = String(phone || '').trim().slice(0, 20);

    if (existing.rows.length > 0) {
      const existingUser = existing.rows[0];
      // Nếu là tài khoản khách vãng lai (đặt cọc/mua hàng nhanh/Google) chưa có mật khẩu thật -> cho phép thiết lập mật khẩu mới
      if (!existingUser.password_hash || SENTINEL_PASSWORDS.has(existingUser.password_hash)) {
        const updated = await pool.query(
          `UPDATE users
           SET password_hash = $1,
               full_name = COALESCE(NULLIF($2, ''), full_name),
               phone = COALESCE(NULLIF($3, ''), phone)
           WHERE user_id = $4
           RETURNING user_id, email, full_name, phone, COALESCE(role, 'CUSTOMER') AS role, COALESCE(status, 'ACTIVE') AS status, created_at`,
          [hashedPassword, safeFullName, safePhone, existingUser.user_id]
        );
        const updatedUser = updated.rows[0];
        return res.json({
          success: true,
          message: '✅ Đã thiết lập mật khẩu cho tài khoản của bạn! Bạn có thể đăng nhập ngay.',
          token: signAuthToken(updatedUser),
          user: updatedUser
        });
      }

      return res.status(400).json({
        success: false,
        message: '⚠️ Email này đã được đăng ký tài khoản trước đó! Vui lòng chọn Đăng Nhập.'
      });
    }

    // Đăng ký công khai luôn tạo tài khoản Khách hàng (CUSTOMER) & băm mật khẩu bcrypt
    const assignedRole = 'CUSTOMER';

    const result = await pool.query(
      `INSERT INTO users (email, full_name, phone, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, 'ACTIVE')
       RETURNING user_id, email, full_name, phone, role, status, created_at`,
      [cleanEmail, safeFullName || 'Khách hàng', safePhone, hashedPassword, assignedRole]
    );

    const createdUser = result.rows[0];
    const token = signAuthToken(createdUser);

    res.json({
      success: true,
      message: '✅ Đăng ký tài khoản thành công! Bạn có thể đăng nhập ngay.',
      token,
      user: createdUser
    });
  } catch (err) {
    console.error('❌ Lỗi Đăng ký Backend:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi đăng ký tài khoản!' });
  }
});

// =========================================================================
// 1B. API ĐĂNG NHẬP (KIỂM TRA BCRYPT + CẤP JWT TOKEN + RATE LIMIT)
// =========================================================================
app.post('/api/auth/login', authRateLimiter, async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ Email/SĐT và Mật khẩu!' });
  }

  const cleanEmail = String(email).toLowerCase().trim();
  const rawPassword = String(password);

  try {
    // 1. Kiểm tra tài khoản trong CSDL PostgreSQL
    const result = await pool.query(
      `SELECT user_id, email, full_name, phone, default_address, password_hash, 
              COALESCE(role, 'CUSTOMER') AS role, 
              COALESCE(status, 'ACTIVE') AS status
       FROM users 
       WHERE LOWER(email) = $1 OR phone = $1`,
      [cleanEmail]
    );

    // 2. NẾU TÀI KHOẢN CHƯA CÓ TRONG CSDL -> BÁO LỖI CHUNG ĐỂ CHỐNG USER ENUMERATION
    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: '❌ Email/SĐT hoặc mật khẩu không chính xác!'
      });
    }

    const user = result.rows[0];

    // 3. Kiểm tra mật khẩu bằng bcrypt (hỗ trợ tự nâng cấp nếu còn plain-text cũ)
    if (!user.password_hash || SENTINEL_PASSWORDS.has(user.password_hash)) {
      return res.status(401).json({
        success: false,
        message: '❌ Tài khoản này chưa thiết lập mật khẩu đăng nhập trực tiếp!'
      });
    }

    let passwordMatches = false;
    if (isBcryptHash(user.password_hash)) {
      passwordMatches = await bcrypt.compare(rawPassword, user.password_hash);
    } else {
      passwordMatches = user.password_hash === rawPassword;
      if (passwordMatches) {
        const upgradedHash = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);
        await pool.query(`UPDATE users SET password_hash = $1 WHERE user_id = $2`, [upgradedHash, user.user_id]);
      }
    }

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: '❌ Email/SĐT hoặc mật khẩu không chính xác!'
      });
    }

    // 4. Kiểm tra trạng thái Khóa tài khoản
    if (user.status === 'LOCKED') {
      return res.status(403).json({
        success: false,
        message: '❌ Tài khoản này đã bị khóa bởi Quản trị viên!'
      });
    }

    // 5. Kiểm tra phân quyền Admin nếu đăng nhập ở ô Admin
    if (role === 'ADMIN' && user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: '⚠️ Tài khoản này không có quyền Quản trị viên (Admin)!'
      });
    }

    const token = signAuthToken(user);

    res.json({
      success: true,
      message: '✅ Đăng nhập thành công!',
      token,
      user: {
        user_id: user.user_id,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        default_address: user.default_address || '',
        role: user.role,
        status: user.status
      }
    });
  } catch (err) {
    console.error('❌ Lỗi Đăng nhập Backend:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi đăng nhập!' });
  }
});

// Legacy Google Auth sync (Chặn ghi đè tài khoản Admin hoặc tài khoản đã có mật khẩu)
app.post('/api/auth/google', authRateLimiter, async (req, res) => {
  const { email, fullName, phone } = req.body;
  const cleanEmail = String(email || '').toLowerCase().trim();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ success: false, message: 'Email không hợp lệ!' });
  }

  try {
    const existing = await pool.query(
      `SELECT user_id, email, full_name, phone, password_hash, COALESCE(role, 'CUSTOMER') AS role, COALESCE(status, 'ACTIVE') AS status
       FROM users WHERE LOWER(email) = $1`,
      [cleanEmail]
    );

    if (existing.rows.length > 0) {
      const u = existing.rows[0];
      if (u.role === 'ADMIN' || isBcryptHash(u.password_hash)) {
        return res.status(403).json({
          success: false,
          message: '⚠️ Tài khoản này yêu cầu đăng nhập bằng mật khẩu!'
        });
      }
      if (u.status === 'LOCKED') {
        return res.status(403).json({ success: false, message: '❌ Tài khoản này đã bị khóa!' });
      }
      const token = signAuthToken(u);
      return res.json({
        success: true,
        token,
        user: { user_id: u.user_id, email: u.email, full_name: u.full_name, phone: u.phone, role: u.role, status: u.status }
      });
    }

    const result = await pool.query(
      `INSERT INTO users (email, full_name, phone, password_hash, role, status, is_verified) 
       VALUES ($1, $2, $3, 'GOOGLE_AUTH', 'CUSTOMER', 'ACTIVE', TRUE) 
       RETURNING user_id, email, full_name, phone, role, status`,
      [cleanEmail, String(fullName || 'Khách hàng').trim().slice(0, 100), String(phone || '').trim().slice(0, 20)]
    );

    const createdUser = result.rows[0];
    const token = signAuthToken(createdUser);
    res.json({ success: true, token, user: createdUser });
  } catch (err) {
    console.error('❌ Lỗi Google Auth:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi xác thực!' });
  }
});

// =========================================================================
// 2. LẤY DANH SÁCH ĐƠN HÀNG CỦA MỖI KHÁCH HÀNG (YÊU CẦU JWT + CHỐNG IDOR)
// =========================================================================
app.get('/api/orders/my-orders', requireAuth, async (req, res) => {
  const requestedEmail = String(req.query.email || '').toLowerCase().trim();
  const isAdmin = String(req.user.role || '').toUpperCase() === 'ADMIN';
  const targetEmail = (isAdmin && requestedEmail) ? requestedEmail : String(req.user.email).toLowerCase().trim();

  try {
    const query = `
      SELECT 
        o.order_id,
        o.order_code,
        o.total_amount,
        o.deposit_amount,
        o.order_type,
        o.status,
        o.created_at,
        s.showroom_name,
        s.address AS showroom_address,
        u.full_name AS customer_name,
        u.phone AS customer_phone,
        COALESCE(
          json_agg(
            json_build_object(
              'product_name', oi.product_name_snapshot,
              'unit_price', oi.unit_price,
              'quantity', oi.quantity
            )
          ) FILTER (WHERE oi.order_item_id IS NOT NULL), '[]'
        ) AS items
      FROM orders o
      JOIN users u ON o.user_id = u.user_id
      LEFT JOIN showrooms s ON o.showroom_id = s.showroom_id
      LEFT JOIN order_items oi ON o.order_id = oi.order_id
      WHERE LOWER(u.email) = $1
      GROUP BY o.order_id, s.showroom_id, u.user_id, s.showroom_name, s.address, u.full_name, u.phone
      ORDER BY o.created_at DESC;
    `;

    const result = await pool.query(query, [targetEmail]);
    res.json({ success: true, orders: result.rows });
  } catch (err) {
    console.error("❌ Lỗi SQL my-orders:", err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tải đơn hàng!' });
  }
});

// =========================================================================
// 3. TẠO ĐƠN ĐẶT CỌC XE MÁY (RATE LIMIT + CHỐNG SỬA GIÁ PHÍA CLIENT)
// =========================================================================
app.post('/api/orders/deposit', publicBookingLimiter, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let {
      userId, productId, productName, productPrice,
      depositAmount, showroomId, orderCode,
      customerName, customerPhone, customerEmail, note
    } = req.body;

    const authUser = await getOptionalAuthUser(req);
    if (authUser) {
      userId = authUser.user_id;
    }

    // 🌟 1. Ưu tiên lấy giá gốc từ CSDL products nếu có productId để chống Price Tampering
    const safeProductId = parseNum(productId);
    let numericProductPrice = parseNum(productPrice);
    let resolvedProductName = productName || 'Xe máy đặt cọc';
    if (safeProductId > 0) {
      const prodRes = await client.query(`SELECT name, price FROM products WHERE product_id = $1`, [safeProductId]);
      if (prodRes.rows.length > 0) {
        const dbPrice = parsePrice(prodRes.rows[0].price);
        if (dbPrice && dbPrice > 0) {
          numericProductPrice = dbPrice;
        }
        resolvedProductName = prodRes.rows[0].name || resolvedProductName;
      }
    }
    const numericDeposit = Math.max(parseNum(depositAmount) || 5000000, 1000000);

    // 🌟 2. Nếu chưa đăng nhập, tự tìm/tạo User từ email người cọc (không ghi đè tài khoản Admin)
    if (!userId) {
      const emailToUse = String(customerEmail || 'khachhang_coc@gmail.com').toLowerCase().trim();
      const userRes = await client.query(
        `INSERT INTO users (email, full_name, phone, password_hash, role, status, is_verified) 
         VALUES ($1, $2, $3, 'DEPOSIT_GUEST', 'CUSTOMER', 'ACTIVE', TRUE) 
         ON CONFLICT (email) DO UPDATE 
         SET full_name = CASE WHEN users.role = 'ADMIN' THEN users.full_name ELSE EXCLUDED.full_name END,
             phone = CASE WHEN users.role = 'ADMIN' THEN users.phone ELSE COALESCE(NULLIF(EXCLUDED.phone, ''), users.phone) END
         RETURNING user_id`,
        [emailToUse, String(customerName || 'Khách đặt cọc').trim().slice(0, 100), String(customerPhone || '').trim().slice(0, 20)]
      );
      userId = userRes.rows[0].user_id;
    }

    // 🌟 3. Lưu đơn cọc vào DB (Ép showroomId về số nguyên an toàn)
    const safeShowroomId = parseNum(showroomId) || 1;
    const safeOrderCode = String(orderCode || ('DC' + Math.floor(100000 + Math.random() * 900000))).slice(0, 30);
    const orderRes = await client.query(
      `INSERT INTO orders 
       (user_id, order_code, total_amount, deposit_amount, order_type, showroom_id, status)
       VALUES ($1, $2, $3, $4, 'DEPOSIT', $5, 'deposited')
       RETURNING order_id`,
      [userId, safeOrderCode, numericProductPrice, numericDeposit, safeShowroomId]
    );

    const newOrderId = orderRes.rows[0].order_id;

    const insertOrderItemSafe = async (c, orderId, prodId, prodName, price, qty) => {
      await c.query('SAVEPOINT sp_order_item');
      try {
        await c.query(
          `INSERT INTO order_items (order_id, product_id, product_name_snapshot, unit_price, quantity)
           VALUES ($1, $2, $3, $4, $5)`,
          [orderId, prodId > 0 ? prodId : null, prodName, price, qty]
        );
        await c.query('RELEASE SAVEPOINT sp_order_item');
      } catch (itemErr) {
        await c.query('ROLLBACK TO SAVEPOINT sp_order_item');
        console.warn("⚠️ Bỏ qua product_id do lỗi FK, chèn order_items với product_id = NULL:", itemErr.message);
        await c.query(
          `INSERT INTO order_items (order_id, product_id, product_name_snapshot, unit_price, quantity)
           VALUES ($1, NULL, $2, $3, $4)`,
          [orderId, prodName, price, qty]
        );
      }
    };

    const insertOrderHistorySafe = async (c, orderId, statusVal, noteText) => {
      await c.query('SAVEPOINT sp_order_history');
      try {
        await c.query(
          `INSERT INTO order_status_history (order_id, status, note)
           VALUES ($1, $2, $3)`,
          [orderId, statusVal, noteText]
        );
        await c.query('RELEASE SAVEPOINT sp_order_history');
      } catch (historyErr) {
        await c.query('ROLLBACK TO SAVEPOINT sp_order_history');
        console.warn("⚠️ Lịch sử order_status_history bỏ qua:", historyErr.message);
      }
    };

    await insertOrderItemSafe(client, newOrderId, safeProductId, resolvedProductName, numericProductPrice, 1);
    await insertOrderHistorySafe(client, newOrderId, 'deposited', `Khách chuyển cọc QR. Ghi chú khách: ${note || 'Không có'}`);

    await client.query('COMMIT');
    res.json({ success: true, message: 'Đã lưu đơn cọc xe thành công!' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error("❌ Lỗi Backend khi đặt cọc xe:", err.message);
    res.status(500).json({ success: false, error: err.message });
  } finally {
    client.release();
  }
});

// =========================================================================
// 4. HỦY & XÓA VĨNH VIỄN ĐƠN HÀNG KHỎI DATABASE (YÊU CẦU JWT + PHÂN QUYỀN / CHỦ SỞ HỮU)
// =========================================================================
app.delete('/api/orders/admin/clear-cancelled', requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM orders WHERE status = 'cancelled'`);
    res.json({
      success: true,
      message: `Đã xóa ${result.rowCount} đơn hàng đã hủy!`
    });
  } catch (err) {
    console.error("❌ Lỗi xóa đơn đã hủy:", err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi xóa đơn đã hủy!' });
  }
});

app.delete('/api/orders/:orderId', requireAuth, async (req, res) => {
  const { orderId } = req.params;
  const isAdmin = String(req.user.role || '').toUpperCase() === 'ADMIN';

  try {
    const numId = parseNum(orderId);
    const findRes = numId > 0
      ? await pool.query(`SELECT order_id, user_id FROM orders WHERE order_id = $1 OR order_code = $2`, [numId, orderId])
      : await pool.query(`SELECT order_id, user_id FROM orders WHERE order_code = $1`, [orderId]);

    if (findRes.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng cần xóa!' });
    }

    const order = findRes.rows[0];
    if (!isAdmin && order.user_id !== req.user.user_id) {
      return res.status(403).json({ success: false, message: '⛔ Bạn không có quyền xóa đơn hàng của người khác!' });
    }

    await pool.query(`DELETE FROM orders WHERE order_id = $1`, [order.order_id]);
    res.json({ success: true, message: 'Đã xóa đơn hàng thành công!' });
  } catch (err) {
    console.error("❌ Lỗi xóa đơn hàng:", err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi xóa đơn hàng!' });
  }
});

// =========================================================================
// ROUTE CSDL SẢN PHẨM (PRODUCTS CRUD SYNC POSTGRESQL)
// =========================================================================

// 1. Lấy danh sách toàn bộ sản phẩm từ CSDL PostgreSQL
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM products ORDER BY product_id DESC`);
    const formatted = result.rows.map((row) => ({
      id: row.product_id,
      product_id: row.product_id,
      sku: row.sku,
      name: row.name || 'Sản phẩm môtô',
      product_name: row.name || 'Sản phẩm môtô',
      category: row.category,
      brand: row.brand,
      price: formatPrice(row.price),
      img: row.img,
      origin: row.origin,
      warranty: row.warranty,
      description: row.description,
      stock: row.stock || row.stock_quantity || 10,
      specs: row.specs || {}
    }));
    res.json({ success: true, products: formatted });
  } catch (err) {
    console.error("❌ Lỗi Backend khi lấy sản phẩm:", err.message);
    res.status(500).json({ success: false, error: err.message, products: [] });
  }
});

// 2. Thêm sản phẩm mới vào CSDL PostgreSQL (Chỉ Admin)
app.post('/api/products', requireAuth, requireAdmin, async (req, res) => {
  const { name, sku, category, brand, price, img, origin, warranty, description, stock, specs } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập Tên sản phẩm!' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO products (sku, name, category, brand, price, img, origin, warranty, description, stock, specs)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        sku || '',
        name,
        category || 'XE MÁY',
        brand || '',
        parsePrice(price),
        img || '',
        origin || '',
        warranty || '',
        description || '',
        parseInt(stock || 10, 10),
        JSON.stringify(specs || {})
      ]
    );

    const created = result.rows[0];
    const formatted = {
      id: created.product_id,
      product_id: created.product_id,
      sku: created.sku,
      name: created.name,
      product_name: created.name,
      category: created.category,
      brand: created.brand,
      price: formatPrice(created.price),
      img: created.img,
      origin: created.origin,
      warranty: created.warranty,
      description: created.description,
      stock: created.stock,
      specs: created.specs || {}
    };

    res.json({ success: true, message: 'Đã thêm sản phẩm thành công vào CSDL!', product: formatted });
  } catch (err) {
    console.error("❌ Lỗi Backend khi thêm sản phẩm:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Cập nhật sản phẩm trong CSDL PostgreSQL (Chỉ Admin)
app.put('/api/products/:productId', requireAuth, requireAdmin, async (req, res) => {
  const { productId } = req.params;
  const { name, sku, category, brand, price, img, origin, warranty, description, stock, specs } = req.body;

  try {
    const numId = parseNum(productId);
    const numStock = (stock !== undefined && stock !== null && stock !== '') ? (parseInt(stock, 10) || 0) : null;
    const numPrice = (price !== undefined && price !== null && price !== '') ? parsePrice(price) : null;

    let result;
    if (numId > 0) {
      result = await pool.query(
        `UPDATE products 
         SET name = COALESCE($1, name),
             sku = COALESCE($2, sku),
             category = COALESCE($3, category),
             brand = COALESCE($4, brand),
             price = COALESCE($5, price),
             img = COALESCE($6, img),
             origin = COALESCE($7, origin),
             warranty = COALESCE($8, warranty),
             description = COALESCE($9, description),
             stock = COALESCE($10, stock),
             specs = COALESCE($11, specs)
         WHERE product_id = $12
         RETURNING *`,
        [name, sku, category, brand, numPrice, img, origin, warranty, description, numStock, specs ? JSON.stringify(specs) : null, numId]
      );
    } else {
      result = await pool.query(
        `UPDATE products 
         SET name = COALESCE($1, name),
             category = COALESCE($2, category),
             brand = COALESCE($3, brand),
             price = COALESCE($4, price),
             img = COALESCE($5, img),
             origin = COALESCE($6, origin),
             warranty = COALESCE($7, warranty),
             description = COALESCE($8, description),
             stock = COALESCE($9, stock)
         WHERE sku = $10 OR name = $10
         RETURNING *`,
        [name, category, brand, numPrice, img, origin, warranty, description, numStock, productId]
      );
    }

    if (!result || result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm cần sửa trong CSDL!' });
    }

    const updated = result.rows[0];
    const formatted = {
      id: updated.product_id,
      product_id: updated.product_id,
      sku: updated.sku,
      name: updated.name,
      product_name: updated.name,
      category: updated.category,
      brand: updated.brand,
      price: formatPrice(updated.price),
      img: updated.img,
      origin: updated.origin,
      warranty: updated.warranty,
      description: updated.description,
      stock: updated.stock,
      specs: updated.specs || {}
    };

    res.json({ success: true, message: 'Đã cập nhật sản phẩm thành công!', product: formatted });
  } catch (err) {
    console.error("❌ Lỗi Backend khi sửa sản phẩm:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Xóa sản phẩm khỏi CSDL PostgreSQL (Chỉ Admin)
app.delete('/api/products/:productId', requireAuth, requireAdmin, async (req, res) => {
  const { productId } = req.params;

  try {
    const numId = parseNum(productId);
    let result;
    if (numId > 0) {
      result = await pool.query(`DELETE FROM products WHERE product_id = $1`, [numId]);
    } else {
      result = await pool.query(`DELETE FROM products WHERE sku = $1 OR name = $2`, [productId, productId]);
    }

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm cần xóa trong CSDL!' });
    }

    res.json({ success: true, message: 'Đã xóa sản phẩm thành công khỏi CSDL!' });
  } catch (err) {
    console.error("❌ Lỗi Backend khi xóa sản phẩm:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// 5. ROUTE ĐẶT HÀNG COD PHỤ TÙNG (RATE LIMIT + CHỐNG SỬA GIÁ PHÍA CLIENT)
// =========================================================================
app.post('/api/orders', publicBookingLimiter, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let { email, customer_name, phone, address, note, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Giỏ hàng trống, không thể đặt hàng!' });
    }

    const authUser = await getOptionalAuthUser(req);
    let userId;
    if (authUser) {
      userId = authUser.user_id;
    } else {
      const safeEmail = String(email || 'khachhang@gmail.com').toLowerCase().trim();
      const userRes = await client.query(
        `INSERT INTO users (email, full_name, phone, password_hash, role, status, is_verified) 
         VALUES ($1, $2, $3, 'GUEST_ORDER', 'CUSTOMER', 'ACTIVE', TRUE) 
         ON CONFLICT (email) DO UPDATE 
         SET full_name = CASE WHEN users.role = 'ADMIN' THEN users.full_name ELSE EXCLUDED.full_name END,
             phone = CASE WHEN users.role = 'ADMIN' THEN users.phone ELSE COALESCE(NULLIF(EXCLUDED.phone, ''), users.phone) END
         RETURNING user_id`,
        [safeEmail, String(customer_name || 'Khách hàng').trim().slice(0, 100), String(phone || '').trim().slice(0, 20)]
      );
      userId = userRes.rows[0].user_id;
    }

    const order_code = 'HD' + Math.floor(100000 + Math.random() * 900000);

    // 🌟 2. Tính lại tổng tiền từ giá gốc trong CSDL (nếu có product_id) để chống Price Tampering
    const resolvedItems = [];
    let finalTotal = 0;
    for (const item of items) {
      const qty = Math.min(Math.max(parseNum(item.quantity || item.qty) || 1, 1), 100);
      const safeProductId = parseNum(item.product_id || item.id);
      let unitPrice = parseNum(item.price || item.unit_price || item.total_price);
      let itemName = item.name || item.product_name || item.product_name_snapshot || 'Phụ tùng xe';

      if (safeProductId > 0) {
        const prodRes = await client.query(`SELECT name, price FROM products WHERE product_id = $1`, [safeProductId]);
        if (prodRes.rows.length > 0) {
          const dbPrice = parsePrice(prodRes.rows[0].price);
          if (dbPrice && dbPrice > 0) {
            unitPrice = dbPrice;
          }
          itemName = prodRes.rows[0].name || itemName;
        }
      }
      finalTotal += unitPrice * qty;
      resolvedItems.push({ safeProductId, itemName, unitPrice, qty });
    }

    // 3. Thêm đơn hàng
    const orderRes = await client.query(
      `INSERT INTO orders (user_id, order_code, total_amount, deposit_amount, order_type, status)
       VALUES ($1, $2, $3, 0, 'PARTS', 'pending')
       RETURNING order_id`,
      [userId, order_code, finalTotal]
    );

    const newOrderId = orderRes.rows[0].order_id;

    // 4. Thêm items (dùng SAVEPOINT để không làm hỏng transaction nếu lỗi FK)
    for (const rItem of resolvedItems) {
      await client.query('SAVEPOINT sp_cod_item');
      try {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_name_snapshot, unit_price, quantity)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            newOrderId,
            rItem.safeProductId > 0 ? rItem.safeProductId : null,
            rItem.itemName,
            rItem.unitPrice,
            rItem.qty
          ]
        );
        await client.query('RELEASE SAVEPOINT sp_cod_item');
      } catch (itemErr) {
        await client.query('ROLLBACK TO SAVEPOINT sp_cod_item');
        console.warn("⚠️ Bỏ qua product_id do lỗi FK, chèn order_items với product_id = NULL:", itemErr.message);
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_name_snapshot, unit_price, quantity)
           VALUES ($1, NULL, $2, $3, $4)`,
          [
            newOrderId,
            rItem.itemName,
            rItem.unitPrice,
            rItem.qty
          ]
        );
      }
    }

    // 5. Lưu lịch sử (dùng SAVEPOINT nếu CSDL chưa tạo bảng order_status_history)
    await client.query('SAVEPOINT sp_cod_history');
    try {
      const noteText = `Địa chỉ: ${address || 'N/A'}. Ghi chú: ${note || 'Không có'}`;
      await client.query(
        `INSERT INTO order_status_history (order_id, status, note)
         VALUES ($1, 'pending', $2)`,
        [newOrderId, noteText]
      );
      await client.query('RELEASE SAVEPOINT sp_cod_history');
    } catch (historyErr) {
      await client.query('ROLLBACK TO SAVEPOINT sp_cod_history');
      console.warn("⚠️ Bảng order_status_history chưa tồn tại hoặc bỏ qua log lịch sử:", historyErr.message);
    }

    await client.query('COMMIT');

    return res.status(200).json({
      success: true,
      message: "Đặt hàng thành công!",
      order_code
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error("❌ Lỗi Backend khi tạo đơn:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    client.release();
  }
});

// =========================================================================
// 6. ROUTE ADMIN: LẤY TOÀN BỘ ĐƠN HÀNG TRONG HỆ THỐNG (CHỈ ADMIN)
// =========================================================================
app.get('/api/orders/admin/all', requireAuth, requireAdmin, async (req, res) => {
  try {
    const query = `
      SELECT 
        o.order_id,
        o.order_code,
        o.total_amount,
        o.deposit_amount,
        o.order_type,
        o.status,
        o.created_at,
        COALESCE(u.full_name, 'Khách hàng') AS customer_name,
        COALESCE(u.phone, '') AS customer_phone,
        COALESCE(u.email, '') AS customer_email,
        COALESCE(
          json_agg(
            json_build_object(
              'product_name', oi.product_name_snapshot,
              'unit_price', oi.unit_price,
              'quantity', oi.quantity
            )
          ) FILTER (WHERE oi.order_item_id IS NOT NULL), '[]'
        ) AS items
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.user_id
      LEFT JOIN order_items oi ON o.order_id = oi.order_id
      GROUP BY o.order_id, o.order_code, o.total_amount, o.deposit_amount, o.order_type, o.status, o.created_at, u.full_name, u.phone, u.email
      ORDER BY o.created_at DESC;
    `;

    const result = await pool.query(query);
    res.json({ success: true, orders: result.rows });
  } catch (err) {
    console.error("❌ Lỗi Backend khi lấy danh sách đơn Admin:", err.message);
    res.status(500).json({ success: false, error: err.message, orders: [] });
  }
});

// =========================================================================
// 6B. ROUTE ADMIN: THỐNG KÊ DOANH THU CHI TIẾT TỪ POSTGRESQL (CHỈ ADMIN)
// =========================================================================
app.get('/api/orders/admin/revenue', requireAuth, requireAdmin, async (req, res) => {
  const { from, to, orderType } = req.query;
  const fromDate = from && /^\d{4}-\d{2}-\d{2}$/.test(from) ? from : null;
  const toDate = to && /^\d{4}-\d{2}-\d{2}$/.test(to) ? to : null;
  const typeFilter = orderType && orderType !== 'ALL' ? orderType.toUpperCase() : null;

  try {
    const summaryQuery = `
      SELECT
        COUNT(*)::int AS total_orders,
        COUNT(*) FILTER (WHERE LOWER(COALESCE(o.status, 'pending')) = 'completed')::int AS completed_orders,
        COUNT(*) FILTER (WHERE LOWER(COALESCE(o.status, 'pending')) = 'cancelled')::int AS cancelled_orders,
        COUNT(*) FILTER (WHERE UPPER(COALESCE(o.order_type, '')) = 'DEPOSIT' AND LOWER(COALESCE(o.status, 'pending')) <> 'cancelled')::int AS deposit_orders,
        COUNT(*) FILTER (WHERE UPPER(COALESCE(o.order_type, '')) <> 'DEPOSIT' AND LOWER(COALESCE(o.status, 'pending')) <> 'cancelled')::int AS parts_orders,
        COALESCE(SUM(CASE WHEN LOWER(COALESCE(o.status, 'pending')) = 'completed' THEN COALESCE(o.total_amount, 0) ELSE 0 END), 0) AS completed_revenue,
        COALESCE(SUM(CASE WHEN UPPER(COALESCE(o.order_type, '')) = 'DEPOSIT' AND LOWER(COALESCE(o.status, 'pending')) IN ('deposited', 'confirmed') THEN COALESCE(o.deposit_amount, 0) ELSE 0 END), 0) AS collected_deposit,
        COALESCE(SUM(CASE WHEN UPPER(COALESCE(o.order_type, '')) <> 'DEPOSIT' AND LOWER(COALESCE(o.status, 'pending')) IN ('pending', 'confirmed', 'shipping') THEN COALESCE(o.total_amount, 0) ELSE 0 END), 0) AS pending_parts_revenue,
        COALESCE(SUM(CASE WHEN UPPER(COALESCE(o.order_type, '')) = 'DEPOSIT' AND LOWER(COALESCE(o.status, 'pending')) IN ('deposited', 'confirmed') THEN GREATEST(COALESCE(o.total_amount, 0) - COALESCE(o.deposit_amount, 0), 0) ELSE 0 END), 0) AS remaining_deposit_balance
      FROM orders o
      WHERE ($1::date IS NULL OR o.created_at::date >= $1::date)
        AND ($2::date IS NULL OR o.created_at::date <= $2::date)
        AND ($3::text IS NULL OR UPPER(COALESCE(o.order_type, 'PARTS')) = $3::text);
    `;

    const monthlyQuery = `
      SELECT
        TO_CHAR(o.created_at, 'YYYY-MM') AS period,
        COUNT(*) FILTER (WHERE LOWER(COALESCE(o.status, 'pending')) <> 'cancelled')::int AS order_count,
        COALESCE(SUM(
          CASE
            WHEN LOWER(COALESCE(o.status, 'pending')) = 'completed' THEN COALESCE(o.total_amount, 0)
            WHEN UPPER(COALESCE(o.order_type, '')) = 'DEPOSIT' AND LOWER(COALESCE(o.status, 'pending')) IN ('deposited', 'confirmed') THEN COALESCE(o.deposit_amount, 0)
            ELSE 0
          END
        ), 0) AS collected_revenue,
        COALESCE(SUM(
          CASE
            WHEN UPPER(COALESCE(o.order_type, '')) <> 'DEPOSIT' AND LOWER(COALESCE(o.status, 'pending')) IN ('pending', 'confirmed', 'shipping') THEN COALESCE(o.total_amount, 0)
            WHEN UPPER(COALESCE(o.order_type, '')) = 'DEPOSIT' AND LOWER(COALESCE(o.status, 'pending')) IN ('deposited', 'confirmed') THEN GREATEST(COALESCE(o.total_amount, 0) - COALESCE(o.deposit_amount, 0), 0)
            ELSE 0
          END
        ), 0) AS pending_revenue
      FROM orders o
      WHERE ($1::date IS NULL OR o.created_at::date >= $1::date)
        AND ($2::date IS NULL OR o.created_at::date <= $2::date)
        AND ($3::text IS NULL OR UPPER(COALESCE(o.order_type, 'PARTS')) = $3::text)
      GROUP BY TO_CHAR(o.created_at, 'YYYY-MM')
      ORDER BY period ASC;
    `;

    const topProductsQuery = `
      SELECT
        COALESCE(oi.product_name_snapshot, 'Sản phẩm') AS product_name,
        SUM(COALESCE(oi.quantity, 1))::int AS total_qty,
        COUNT(DISTINCT o.order_id)::int AS order_count,
        COALESCE(SUM(COALESCE(oi.unit_price, 0) * COALESCE(oi.quantity, 1)), 0) AS gross_value
      FROM order_items oi
      JOIN orders o ON o.order_id = oi.order_id
      WHERE LOWER(COALESCE(o.status, 'pending')) <> 'cancelled'
        AND ($1::date IS NULL OR o.created_at::date >= $1::date)
        AND ($2::date IS NULL OR o.created_at::date <= $2::date)
        AND ($3::text IS NULL OR UPPER(COALESCE(o.order_type, 'PARTS')) = $3::text)
      GROUP BY COALESCE(oi.product_name_snapshot, 'Sản phẩm')
      ORDER BY gross_value DESC, total_qty DESC
      LIMIT 8;
    `;

    const params = [fromDate, toDate, typeFilter];
    const [summaryRes, monthlyRes, topRes] = await Promise.all([
      pool.query(summaryQuery, params),
      pool.query(monthlyQuery, params),
      pool.query(topProductsQuery, params)
    ]);

    res.json({
      success: true,
      summary: summaryRes.rows[0] || {},
      monthly: monthlyRes.rows,
      topProducts: topRes.rows
    });
  } catch (err) {
    console.error("❌ Lỗi Backend khi thống kê doanh thu:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// =========================================================================
// 7. ROUTE ADMIN: CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG (DUYỆT, ĐANG GIAO, HỦY - CHỈ ADMIN)
// =========================================================================
app.put('/api/orders/:orderId/status', requireAuth, requireAdmin, async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;

  if (!status || !VALID_ORDER_STATUSES.has(String(status).toLowerCase())) {
    return res.status(400).json({ success: false, message: 'Trạng thái đơn hàng không hợp lệ!' });
  }

  try {
    const result = await pool.query(
      `UPDATE orders SET status = $1 WHERE order_id = $2 RETURNING *`,
      [status, orderId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng cần cập nhật!' });
    }

    res.json({
      success: true,
      message: `Đã chuyển trạng thái đơn sang "${status}" thành công!`,
      order: result.rows[0]
    });
  } catch (err) {
    console.error("❌ Lỗi cập nhật trạng thái đơn:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// 8. ROUTE CÁ NHÂN: XEM / CẬP NHẬT HỒ SƠ & ĐỔI MẬT KHẨU (YÊU CẦU JWT)
// =========================================================================
app.get('/api/users/me', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT user_id, email, full_name, phone, COALESCE(default_address, '') AS default_address,
              COALESCE(role, 'CUSTOMER') AS role, COALESCE(status, 'ACTIVE') AS status, created_at
       FROM users WHERE user_id = $1`,
      [req.user.user_id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản!' });
    }
    res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    console.error('❌ Lỗi lấy hồ sơ cá nhân:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tải hồ sơ!' });
  }
});

app.put('/api/users/me', requireAuth, async (req, res) => {
  const { fullName, phone, defaultAddress } = req.body;
  const safeName = String(fullName || '').trim().slice(0, 100);
  const safePhone = String(phone || '').trim().slice(0, 20);
  const safeAddress = String(defaultAddress || '').trim().slice(0, 300);

  if (!safeName) {
    return res.status(400).json({ success: false, message: 'Họ tên không được để trống!' });
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET full_name = $1,
           phone = $2,
           default_address = $3
       WHERE user_id = $4
       RETURNING user_id, email, full_name, phone, COALESCE(default_address, '') AS default_address,
                 COALESCE(role, 'CUSTOMER') AS role, COALESCE(status, 'ACTIVE') AS status`,
      [safeName, safePhone, safeAddress, req.user.user_id]
    );
    res.json({
      success: true,
      message: '✅ Đã cập nhật hồ sơ cá nhân thành công!',
      user: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Lỗi cập nhật hồ sơ cá nhân:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi cập nhật hồ sơ!' });
  }
});

app.put('/api/users/me/password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới!' });
  }
  const rawNew = String(newPassword);
  if (rawNew.length < 6 || rawNew.length > 128) {
    return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có từ 6 đến 128 ký tự!' });
  }

  try {
    const userRes = await pool.query(`SELECT user_id, password_hash FROM users WHERE user_id = $1`, [req.user.user_id]);
    if (userRes.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản!' });
    }
    const u = userRes.rows[0];
    let matches = false;
    if (isBcryptHash(u.password_hash)) {
      matches = await bcrypt.compare(String(currentPassword), u.password_hash);
    } else if (u.password_hash && !SENTINEL_PASSWORDS.has(u.password_hash)) {
      matches = u.password_hash === String(currentPassword);
    }

    if (!matches) {
      return res.status(400).json({ success: false, message: '❌ Mật khẩu hiện tại không chính xác!' });
    }

    const newHash = await bcrypt.hash(rawNew, BCRYPT_ROUNDS);
    await pool.query(`UPDATE users SET password_hash = $1 WHERE user_id = $2`, [newHash, req.user.user_id]);

    res.json({ success: true, message: '✅ Đã đổi mật khẩu thành công!' });
  } catch (err) {
    console.error('❌ Lỗi đổi mật khẩu:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi đổi mật khẩu!' });
  }
});

// =========================================================================
// 8B. ROUTE ADMIN: QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG (BƯỚC B5)
// =========================================================================

// Lấy toàn bộ danh sách người dùng trong CSDL PostgreSQL (Chỉ Admin)
app.get('/api/users/admin/all', requireAuth, requireAdmin, async (req, res) => {
  try {
    // Tự động bổ sung cột role và status nếu chưa có trong DB
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'CUSTOMER';`);
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'ACTIVE';`);
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS default_address TEXT;`);

    const result = await pool.query(`
      SELECT user_id, email, full_name, phone, 
             COALESCE(role, 'CUSTOMER') AS role, 
             COALESCE(status, 'ACTIVE') AS status,
             created_at
      FROM users
      ORDER BY user_id DESC
    `);
    res.json({ success: true, users: result.rows });
  } catch (err) {
    console.error("❌ Lỗi Backend khi lấy danh sách người dùng:", err.message);
    res.status(500).json({ success: false, error: err.message, users: [] });
  }
});

// Thêm tài khoản mới (Khách hàng hoặc Admin - chỉ Admin xác thực JWT mới được phép tạo)
app.post('/api/users', requireAuth, requireAdmin, async (req, res) => {
  const { email, fullName, phone, role = 'CUSTOMER', password } = req.body;

  if (!email || !fullName) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ Email và Họ tên!' });
  }

  const cleanEmail = String(email).toLowerCase().trim();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ success: false, message: 'Định dạng Email không hợp lệ!' });
  }

  try {
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'CUSTOMER';`);
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'ACTIVE';`);
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS default_address TEXT;`);

    const safeRole = String(role || 'CUSTOMER').toUpperCase() === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';
    const rawPassword = password && String(password).trim() ? String(password).trim() : '123456';
    const hashedPassword = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (email, full_name, phone, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, 'ACTIVE')
       ON CONFLICT (email) DO UPDATE 
       SET full_name = EXCLUDED.full_name,
           phone = EXCLUDED.phone,
           role = EXCLUDED.role,
           password_hash = COALESCE(NULLIF($4, ''), users.password_hash)
       RETURNING user_id, email, full_name, phone, role, status`,
      [cleanEmail, String(fullName).trim().slice(0, 100), String(phone || '').trim().slice(0, 20), hashedPassword, safeRole]
    );

    res.json({
      success: true,
      message: safeRole === 'ADMIN' ? '✅ Đã tạo tài khoản Admin thành công!' : 'Đã tạo tài khoản thành công!',
      user: result.rows[0]
    });
  } catch (err) {
    console.error("❌ Lỗi Backend khi tạo tài khoản:", err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tạo tài khoản!' });
  }
});

// Khóa hoặc Mở khóa tài khoản người dùng (Chỉ Admin)
app.put('/api/users/:userId/status', requireAuth, requireAdmin, async (req, res) => {
  const { userId } = req.params;
  const { status } = req.body; // 'ACTIVE' hoặc 'LOCKED'
  const safeStatus = String(status || '').toUpperCase();

  if (!VALID_USER_STATUSES.has(safeStatus)) {
    return res.status(400).json({ success: false, message: 'Trạng thái tài khoản không hợp lệ (chỉ ACTIVE hoặc LOCKED)!' });
  }

  try {
    const numId = parseNum(userId);
    if (numId === req.user.user_id && safeStatus === 'LOCKED') {
      return res.status(400).json({ success: false, message: '⛔ Không thể tự khóa tài khoản Admin đang đăng nhập!' });
    }

    const result = await pool.query(
      `UPDATE users SET status = $1 WHERE user_id = $2 RETURNING user_id, email, full_name, role, status`,
      [safeStatus, numId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản cần cập nhật!' });
    }

    res.json({
      success: true,
      message: `Đã ${safeStatus === 'LOCKED' ? 'KHÓA' : 'MỞ KHÓA'} tài khoản ${result.rows[0].email} thành công!`,
      user: result.rows[0]
    });
  } catch (err) {
    console.error("❌ Lỗi khi đổi trạng thái tài khoản:", err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi đổi trạng thái tài khoản!' });
  }
});

// Xóa vĩnh viễn tài khoản người dùng khỏi CSDL PostgreSQL (Chỉ Admin)
app.delete('/api/users/:userId', requireAuth, requireAdmin, async (req, res) => {
  const { userId } = req.params;

  try {
    const numId = parseNum(userId);
    if (numId === req.user.user_id) {
      return res.status(400).json({ success: false, message: '⛔ Không thể tự xóa tài khoản Admin đang đăng nhập!' });
    }

    // Xóa liên kết đơn hàng nếu có để không vướng ràng buộc khóa ngoại FK
    await pool.query(`DELETE FROM orders WHERE user_id = $1`, [numId]);
    const result = await pool.query(`DELETE FROM users WHERE user_id = $1 RETURNING user_id, email`, [numId]);

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản để xóa!' });
    }

    res.json({
      success: true,
      message: `Đã xóa tài khoản ${result.rows[0].email} thành công!`
    });
  } catch (err) {
    console.error("❌ Lỗi Backend khi xóa tài khoản:", err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi xóa tài khoản!' });
  }
});

// =========================================================================
// 9. ROUTE ĐẶT LỊCH BẢO DƯỠNG & LÁI THỬ XE TẠI SHOWROOM (APPOINTMENTS)
// =========================================================================

// Tạo lịch hẹn mới (Khách hàng hoặc khách vãng lai - Rate limit chống spam)
app.post('/api/appointments', publicBookingLimiter, async (req, res) => {
  const {
    bookingType = 'MAINTENANCE',
    serviceOrBike,
    bikePlateOrModel,
    showroomBranch,
    appointmentDate,
    appointmentTime,
    customerName,
    customerPhone,
    customerEmail,
    note
  } = req.body;

  if (!serviceOrBike || !showroomBranch || !appointmentDate || !appointmentTime || !customerName || !customerPhone) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng điền đầy đủ thông tin dịch vụ/xe, chi nhánh, ngày giờ và thông tin liên hệ!'
    });
  }

  try {
    const cleanEmail = (customerEmail || '').toLowerCase().trim();
    let userId = null;
    if (cleanEmail) {
      const userRes = await pool.query(`SELECT user_id FROM users WHERE LOWER(email) = $1 LIMIT 1`, [cleanEmail]);
      if (userRes.rows.length > 0) {
        userId = userRes.rows[0].user_id;
      }
    }

    const appointmentCode = 'LH' + Math.floor(100000 + Math.random() * 900000);
    const safeType = String(bookingType).toUpperCase() === 'TEST_RIDE' ? 'TEST_RIDE' : 'MAINTENANCE';

    const result = await pool.query(
      `INSERT INTO appointments
        (appointment_code, user_id, booking_type, service_or_bike, bike_plate_or_model, showroom_branch, appointment_date, appointment_time, customer_name, customer_phone, customer_email, note, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'pending')
       RETURNING *`,
      [
        appointmentCode,
        userId,
        safeType,
        serviceOrBike,
        bikePlateOrModel || '',
        showroomBranch,
        appointmentDate,
        appointmentTime,
        customerName.trim(),
        customerPhone.trim(),
        cleanEmail,
        note || ''
      ]
    );

    res.json({
      success: true,
      message: `✅ Đặt lịch hẹn #${appointmentCode} thành công! Showroom sẽ xác nhận sớm nhất.`,
      appointment: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Lỗi tạo lịch hẹn:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi lưu lịch hẹn: ' + err.message });
  }
});

// Lấy lịch hẹn của khách hàng (Yêu cầu JWT hoặc khớp đồng thời Email + SĐT để chống IDOR)
app.get('/api/appointments/my-appointments', async (req, res) => {
  const authUser = await getOptionalAuthUser(req);
  const queryEmail = String(req.query.email || '').toLowerCase().trim();
  const queryPhone = String(req.query.phone || '').trim();

  try {
    if (authUser) {
      const targetEmail = String(authUser.email || '').toLowerCase().trim();
      const targetPhone = String(authUser.phone || '').trim();
      const result = await pool.query(
        `SELECT * FROM appointments
         WHERE user_id = $1
            OR ($2 <> '' AND LOWER(COALESCE(customer_email, '')) = $2)
            OR ($3 <> '' AND COALESCE(customer_phone, '') = $3)
         ORDER BY created_at DESC`,
        [authUser.user_id, targetEmail, targetPhone]
      );
      return res.json({ success: true, appointments: result.rows });
    }

    // Khách vãng lai: bắt buộc khớp cả email VÀ SĐT để tránh dò quét dữ liệu người khác
    if (!queryEmail || !queryPhone) {
      return res.json({ success: true, appointments: [] });
    }

    const result = await pool.query(
      `SELECT * FROM appointments
       WHERE LOWER(COALESCE(customer_email, '')) = $1
         AND COALESCE(customer_phone, '') = $2
       ORDER BY created_at DESC`,
      [queryEmail, queryPhone]
    );
    res.json({ success: true, appointments: result.rows });
  } catch (err) {
    console.error('❌ Lỗi tải lịch hẹn khách hàng:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tải lịch hẹn!', appointments: [] });
  }
});

// Route Admin: Lấy toàn bộ lịch hẹn trong hệ thống (Chỉ Admin)
app.get('/api/appointments/admin/all', requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM appointments ORDER BY appointment_date DESC, created_at DESC`
    );
    res.json({ success: true, appointments: result.rows });
  } catch (err) {
    console.error('❌ Lỗi tải toàn bộ lịch hẹn cho Admin:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi tải lịch hẹn!', appointments: [] });
  }
});

// Route Admin/Chủ sở hữu: Duyệt / cập nhật / hủy lịch hẹn
app.put('/api/appointments/:appointmentId/status', requireAuth, async (req, res) => {
  const { appointmentId } = req.params;
  const { status, adminNote } = req.body;
  const safeStatus = String(status || '').toLowerCase();

  if (!VALID_APPOINTMENT_STATUSES.has(safeStatus)) {
    return res.status(400).json({ success: false, message: 'Trạng thái lịch hẹn không hợp lệ!' });
  }

  const isAdmin = String(req.user.role || '').toUpperCase() === 'ADMIN';
  if (!isAdmin && safeStatus !== 'cancelled') {
    return res.status(403).json({ success: false, message: '⛔ Khách hàng chỉ có quyền hủy lịch hẹn của mình!' });
  }

  try {
    const numId = parseNum(appointmentId);
    const existingRes = await pool.query(`SELECT * FROM appointments WHERE appointment_id = $1`, [numId]);
    if (existingRes.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn cần cập nhật!' });
    }

    const appt = existingRes.rows[0];
    const isOwner = appt.user_id === req.user.user_id ||
      (appt.customer_email && appt.customer_email.toLowerCase() === String(req.user.email).toLowerCase());

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ success: false, message: '⛔ Bạn không có quyền thao tác trên lịch hẹn của người khác!' });
    }

    const result = await pool.query(
      `UPDATE appointments
       SET status = $1,
           admin_note = COALESCE($2, admin_note)
       WHERE appointment_id = $3
       RETURNING *`,
      [safeStatus, isAdmin && adminNote !== undefined ? adminNote : null, numId]
    );

    res.json({
      success: true,
      message: `Đã cập nhật trạng thái lịch hẹn #${result.rows[0].appointment_code} thành công!`,
      appointment: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Lỗi cập nhật trạng thái lịch hẹn:', err.message);
    res.status(500).json({ success: false, message: 'Lỗi máy chủ khi cập nhật lịch hẹn!' });
  }
});

// Xóa lịch hẹn (Chỉ Admin)
app.delete('/api/appointments/:appointmentId', requireAuth, requireAdmin, async (req, res) => {
  const { appointmentId } = req.params;
  try {
    const numId = parseNum(appointmentId);
    const result = await pool.query(
      `DELETE FROM appointments WHERE appointment_id = $1 RETURNING appointment_code`,
      [numId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn để xóa!' });
    }
    res.json({
      success: true,
      message: `Đã xóa lịch hẹn #${result.rows[0].appointment_code} thành công!`
    });
  } catch (err) {
    console.error('❌ Lỗi xóa lịch hẹn:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Khởi động Server
const PORT = parseInt(process.env.PORT || '5000', 10);
const server = app.listen(PORT, () => console.log(`🚀 Server Backend PostgreSQL chạy tại port ${PORT}`));

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error('❌ LỖI PORT: Cổng 5000 đang bị chiếm dụng bởi một tiến trình Server cũ đang chạy ngầm!');
    console.error('👉 Vui lòng đóng bớt cửa sổ terminal cũ hoặc chạy lệnh kill tiến trình cũ.');
  } else {
    console.error('❌ Lỗi khởi động Server:', err.message);
  }
});
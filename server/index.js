const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect and provision the configured initial administrator before accepting requests.
async function initializeDatabase() {
  await connectDB();
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_EMAIL) return;
  const User = require('./models/User');
  const employeeId = (process.env.ADMIN_USERNAME || 'shubhamshubham66').trim().toUpperCase();
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ $or: [{ employeeId }, { email }] });
  if (existing) {
    if (existing.employeeId === employeeId && existing.email === email && existing.role === 'admin') console.log('Configured admin already exists.');
    else console.warn('Admin provisioning skipped: existing account conflict.');
    return;
  }
  await User.create({ employeeId, fullName: 'Shubham', email, password: process.env.ADMIN_PASSWORD, role: 'admin', isVerified: true, isEmailVerified: true });
  console.log('Configured admin created.');
}

const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// Trust proxy (required for Render / production behind reverse proxy)
app.set('trust proxy', 1);

// CORS - allow frontend origin with credentials
// Supports multiple origins for development + production
const allowedOrigins = [
  ...(process.env.CLIENT_URL || '').split(',').map(value => value.trim().replace(/\/$/, '')),
  'https://dayflow.byshubh.co.in',
  'https://dayflow-human-resource-ms.vercel.app',
  'https://dayflow-human-resource-ms-logic7.vercel.app',
  'https://dayflow-human-resource-ms-git-phase1-foundation-auth-logic7.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin) return callback(null, true);
      // In development, allow any localhost port (Vite may pick 5174, 5175…)
      if (process.env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin) || /^https:\/\/dayflow-human-resource-[a-z0-9]+-logic7\.vercel\.app$/.test(origin)) {
        return callback(null, true);
      }
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Parse cookies
app.use(cookieParser());

// ============================================
// ROUTES
// ============================================

// Health check endpoint
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  res.status(200).json({
    success: true,
    message: 'Dayflow HRMS API is running',
    timestamp: new Date().toISOString(),
    dbStatus: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Auth routes
app.use('/api/auth', require('./routes/authRoutes'));

// Employee routes
app.use('/api/employees', require('./routes/employeeRoutes'));

// Dashboard routes
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// Activity routes
app.use('/api/activities', require('./routes/activityRoutes'));

// Attendance routes
app.use('/api/attendance', require('./routes/attendanceRoutes'));

// Leave routes
app.use('/api/leaves', require('./routes/leaveRoutes'));

// Payroll routes
app.use('/api/payroll', require('./routes/payrollRoutes'));

// Notification routes
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Analytics routes
app.use('/api/analytics', require('./routes/analyticsRoutes'));

// Settings routes
app.use('/api/settings', require('./routes/settingsRoutes'));

// Seed routes (demo data)
app.use('/api/seed', require('./routes/seedRoutes'));

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

initializeDatabase().then(() => app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════╗
  ║   🌊 Dayflow HRMS API Server         ║
  ║   Running on port ${PORT}              ║
  ║   Environment: ${process.env.NODE_ENV || 'development'}       ║
  ╚═══════════════════════════════════════╝
  `);
})).catch(() => { console.error('Database initialization failed.'); process.exit(1); });

// ============================================
// KEEP ALIVE (Prevent Render free tier sleep)
// ============================================
if (process.env.NODE_ENV === 'production' && process.env.RENDER_EXTERNAL_URL) {
  const https = require('https');
  const PING_INTERVAL = 14 * 60 * 1000; // 14 minutes

  setInterval(() => {
    https.get(`${process.env.RENDER_EXTERNAL_URL}/api/health`, (res) => {
      console.log(`🏓 Keep-alive ping: ${res.statusCode}`);
    }).on('error', (err) => {
      console.log('Keep-alive ping failed:', err.message);
    });
  }, PING_INTERVAL);

  console.log('  🏓 Keep-alive pinger active (every 14 min)');
}

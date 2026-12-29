require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
async function main() {
  const username = (process.env.ADMIN_USERNAME || 'shubhamshubham66').trim().toUpperCase();
  const password = process.env.ADMIN_PASSWORD;
  const email = process.env.ADMIN_EMAIL;
  if (!email || !password || password.length < 8 || !/\d/.test(password) || !/[^a-zA-Z0-9]/.test(password)) throw new Error('Set ADMIN_EMAIL and a strong ADMIN_PASSWORD in server/.env');
  await mongoose.connect(process.env.MONGODB_URI);
  const existing = await User.findOne({ $or: [{ employeeId: username }, { email: email.toLowerCase() }] });
  if (existing) throw new Error('Account already exists; no account was modified.');
  await User.create({ employeeId: username, fullName: 'Shubham', email, password, role: 'admin', isVerified: true, isEmailVerified: true });
  console.log('Admin account created.');
}
main().catch(err => { console.error(err.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());

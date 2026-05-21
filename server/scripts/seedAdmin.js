import 'dotenv/config';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import { hashPassword } from '../utils/hashPassword.js';

const seed = async () => {
  await connectDB();
  const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (existing) {
    console.log('Admin already exists:', process.env.ADMIN_EMAIL);
  } else {
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      password: await hashPassword(process.env.ADMIN_PASSWORD),
      role: 'admin',
      status: 'active',
      kycStatus: 'verified',
    });
    console.log('Admin seeded:', process.env.ADMIN_EMAIL);
  }
  process.exit(0);
};

seed().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});

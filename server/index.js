import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import User from './models/User.js';
import { hashPassword } from './utils/hashPassword.js';

const seedAdmin = async () => {
  const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (!existing) {
    await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL,
      password: await hashPassword(process.env.ADMIN_PASSWORD),
      role: 'admin',
      status: 'active',
      kycStatus: 'verified',
    });
    console.log('Admin seeded on startup');
  }
};

connectDB().then(seedAdmin);

const app = express();

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    const allowed = process.env.CLIENT_ORIGIN;
    if (allowed) return callback(null, allowed);
    if (!origin || /^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/admin', adminRoutes);

// 404 for any unmatched route
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Centralized error handler — MUST be last middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

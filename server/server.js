import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { protect } from './middleware/authMiddleware.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import apartmentRoutes from './routes/apartmentRoutes.js';
import choreRoutes from './routes/choreRoutes.js';
import supplyRoutes from './routes/supplyRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import authRoutes from './routes/authRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { success: false, message: 'Too many request, please try again later.'},
});

app.use(helmet());

// Middleware
app.use(
  cors({
    origin: [CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json());
app.use(express.json({ limit: '100kb' }));
app.use(sanitizeRequest);

// API Routes
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/apartments', protect,  apartmentRoutes);
app.use('/api/chores', protect, choreRoutes);
app.use('/api/supplies', protect, supplyRoutes);
app.use('/api/notes', protect, noteRoutes);
app.use('/api/auth', authLimiter, authRoutes); 

// Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Start Server & Connect Database
app.listen(PORT, () => {
  console.log(`[Turno Server] Running on http://localhost:${PORT}`);
  connectDB();
});

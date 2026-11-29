import express, { Application, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { connectDB } from './config/db';
import authRoutes from './routes/auth.routes';
import leadRoutes from './routes/lead.routes';
import dealRoutes from './routes/deal.routes';     
import dashboardRoutes from './routes/dashboard.routes';
import postsalesRoutes from './routes/postsales.routes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// DB Connection
connectDB();

// Test Route
app.get('/', (req: Request, res: Response) => {
  res.json({ message: '🚀 CRM Quý Thái Backend API is running successfully!' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/deals', dealRoutes);          
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/postsales', postsalesRoutes);

// App Listen
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port http://localhost:${PORT}`);
});
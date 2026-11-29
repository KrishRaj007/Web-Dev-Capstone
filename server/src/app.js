import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import driveRoutes from './routes/driveRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import correctionRoutes from './routes/correctionRoutes.js';
import recruiterRoutes from './routes/recruiterRoutes.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/drives', driveRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/corrections', correctionRoutes);
app.use('/api/recruiter', recruiterRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'CareerForge API' });
});

// Test routes for test environment (mounted before error handler)
if (process.env.NODE_ENV === 'test') {
  const { authenticate, authorizeRoles } = await import('./middleware/auth.js');
  app.get('/api/test/admin-only', authenticate, authorizeRoles('admin'), (req, res) => {
    res.status(200).json({ success: true, message: 'Welcome Admin' });
  });

  app.get('/api/test/error-throw', (req, res, next) => {
    next(new Error('Simulated database crash! Secret password exposed!'));
  });
}

// Centralized error handling middleware (must be last)
app.use(errorHandler);

export default app;

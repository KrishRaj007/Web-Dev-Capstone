import express from 'express';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'CareerForge API' });
});

// Centralized error handling middleware mounted after routes
app.use(errorHandler);

export default app;

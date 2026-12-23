require('dotenv').config();
require('./server/config/db').connectDB();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const app = express();

// Centralized middleware
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));
app.use(morgan('combined'));

// Validation error handling middleware
const errorHandler = require('./server/middleware/errorHandler');

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Rovanta API is running' });
});

// Health endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Import routes
const projectRoutes = require('./server/routes/projectRoutes');
const deploymentRoutes = require('./server/routes/deploymentRoutes');
const releaseReadinessRoutes = require('./server/routes/releaseReadinessRoutes');

// Mount routes
app.use('/api/projects', projectRoutes);
app.use('/api/deployments', deploymentRoutes);
app.use('/api/release-readiness', releaseReadinessRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not Found' });
});

// Centralized error handling middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;

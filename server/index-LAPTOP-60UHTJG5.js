require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { connectDB } = require('./config/db');

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
const app = express();

// Centralized middleware
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));
app.use(morgan('combined'));

// Validation error handling middleware
const errorHandler = require('./middleware/errorHandler');

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Rovanta API is running' });
});

// Health endpoint
app.get('/api/health', (req, res) => {
  // Allow the other local UI to verify this destination, only on the health route.
  const origin = req.get('Origin');
  if (['http://localhost:5173', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'].includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.vary('Origin');
  }
  const connection = mongoose.connection;
  res.json({
    success: true,
    status: 'ok',
    workspace: ['rovanta_portfolio_demo', 'rovanta_sample'].includes(connection.name) ? 'demo' : 'live',
    connected: connection.readyState === 1,
    timestamp: new Date().toISOString(),
  });
});

// Import routes
const projectRoutes = require('./routes/projectRoutes');
const deploymentRoutes = require('./routes/deploymentRoutes');
const releaseReadinessRoutes = require('./routes/releaseReadinessRoutes');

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

if (require.main === module) {
  const port = process.env.PORT || 3000;
  connectDB().then(() => app.listen(port, () => console.log('Rovanta listening on', port)));
}

module.exports = app;

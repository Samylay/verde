const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const config = require('./config');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./api/auth');
const orgRoutes = require('./api/organizations');
const emissionsRoutes = require('./api/emissions');
const reportRoutes = require('./api/reports');
const goalsRoutes = require('./api/goals');
const benchmarkRoutes = require('./api/benchmarks');
const integrationRoutes = require('./api/integrations');
const dashboardRoutes = require('./api/dashboard');
const scoreRoutes = require('./api/score');
const categoryRoutes = require('./api/categories');
const onboardingRoutes = require('./api/onboarding');
const exportRoutes = require('./api/export');

const app = express();

// Security & parsing middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));

// Rate limiting
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { error: { message: 'Too many attempts, please try again later', code: 'RATE_LIMITED' } } });
const apiLimiter = rateLimit({ windowMs: 1 * 60 * 1000, max: 100, message: { error: { message: 'Rate limit exceeded', code: 'RATE_LIMITED' } } });

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', version: '1.0.0', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/organizations', apiLimiter, orgRoutes);
app.use('/api/emissions', apiLimiter, emissionsRoutes);
app.use('/api/reports', apiLimiter, reportRoutes);
app.use('/api/goals', apiLimiter, goalsRoutes);
app.use('/api/benchmarks', apiLimiter, benchmarkRoutes);
app.use('/api/integrations', apiLimiter, integrationRoutes);
app.use('/api/dashboard', apiLimiter, dashboardRoutes);
app.use('/api/score', apiLimiter, scoreRoutes);
app.use('/api/categories', apiLimiter, categoryRoutes);
app.use('/api/onboarding', apiLimiter, onboardingRoutes);
app.use('/api/export', apiLimiter, exportRoutes);

// Serve frontend in production
if (config.nodeEnv === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

// Error handling
app.use(errorHandler);

// Start server
if (require.main === module) {
  app.listen(config.port, () => {
    logger.info(`Vérde API running on port ${config.port} [${config.nodeEnv}]`);
  });
}

module.exports = app;

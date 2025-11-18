const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const helmet = require('helmet');
const repositoryRoutes = require('./routes/repository');
const tutorialRoutes = require('./routes/tutorial');
const videoRoutes = require('./routes/video');
const testRoutes = require('./routes/test');
const { rateLimits, sanitizeInput, errorHandler } = require('./middleware/security');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdnjs.cloudflare.com"],
      scriptSrcAttr: ["'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// General rate limiting
app.use(rateLimits.general);

// Body parsing and input sanitization
app.use(express.json({ limit: '10mb' }));
app.use(sanitizeInput);

// Static file serving
app.use(express.static('public'));
app.use('/videos', express.static(path.join(__dirname, 'public/videos')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API status endpoint
app.get('/api/status', (req, res) => {
  res.json({
    api: 'Code Tutorial Video Automator',
    version: '1.0.0',
    status: 'operational',
    features: {
      repositoryAnalysis: true,
      tutorialGeneration: true,
      videoGeneration: true,
      aiIntegration: !!process.env.OPENAI_API_KEY
    },
    timestamp: new Date().toISOString()
  });
});

// API routes with specific rate limits
app.use('/api/repository', rateLimits.repository, repositoryRoutes);
app.use('/api/tutorial', rateLimits.tutorial, tutorialRoutes);
app.use('/api/video', rateLimits.video, videoRoutes);
app.use('/api/test', rateLimits.general, testRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔒 CORS origins: ${allowedOrigins.join(', ')}`);
});
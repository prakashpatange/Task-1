const rateLimit = require('express-rate-limit');

// Rate limiting middleware
const createRateLimit = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// Different rate limits for different endpoints
const rateLimits = {
  // Repository analysis is resource intensive
  repository: createRateLimit(
    15 * 60 * 1000, // 15 minutes
    5, // 5 requests per window
    'Too many repository analysis requests. Please try again later.'
  ),
  
  // Tutorial generation
  tutorial: createRateLimit(
    10 * 60 * 1000, // 10 minutes
    10, // 10 requests per window
    'Too many tutorial generation requests. Please try again later.'
  ),
  
  // Video generation
  video: createRateLimit(
    20 * 60 * 1000, // 20 minutes
    3, // 3 requests per window
    'Too many video generation requests. Please try again later.'
  ),
  
  // General API rate limit
  general: createRateLimit(
    15 * 60 * 1000, // 15 minutes
    100, // 100 requests per window
    'Too many requests. Please try again later.'
  )
};

// Input validation middleware
const validateRepositoryUrl = (req, res, next) => {
  const { repoUrl } = req.body;
  
  if (!repoUrl) {
    return res.status(400).json({ error: 'Repository URL is required' });
  }
  
  // Basic URL validation
  try {
    const url = new URL(repoUrl);
    if (!['github.com', 'gitlab.com'].includes(url.hostname)) {
      return res.status(400).json({ 
        error: 'Only GitHub and GitLab repositories are supported' 
      });
    }
  } catch (error) {
    return res.status(400).json({ error: 'Invalid URL format' });
  }
  
  next();
};

// Sanitize input to prevent code injection
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        // Remove potentially dangerous characters
        obj[key] = obj[key]
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
          .replace(/javascript:/gi, '')
          .replace(/on\w+\s*=/gi, '');
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitize(obj[key]);
      }
    }
  };
  
  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  if (req.params) sanitize(req.params);
  
  next();
};

// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  
  // Don't expose internal errors in production
  if (process.env.NODE_ENV === 'production') {
    res.status(500).json({ 
      error: 'Internal server error. Please try again later.' 
    });
  } else {
    res.status(500).json({ 
      error: err.message,
      stack: err.stack 
    });
  }
};

module.exports = {
  rateLimits,
  validateRepositoryUrl,
  sanitizeInput,
  errorHandler
};
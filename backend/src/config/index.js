require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  
  // Security
  rateLimitWindow: 15 * 60 * 1000, // 15 minutes
  rateLimitMax: 100,
  
  // Data
  dataDir: './src/data',
  scansFile: './src/data/scans.json',
  reportsFile: './src/data/reports.json',
  metricsFile: './src/data/metrics.json',
  
  // AI
  aiEngine: process.env.AI_ENGINE || 'hermes',
  aiTimeout: 30000, // 30 seconds
  
  // Features
  features: {
    messageAnalysis: true,
    urlAnalysis: true,
    threatHistory: true,
    dashboard: true,
    mentor: true,
    reports: true
  }
};
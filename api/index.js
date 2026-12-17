const { app } = require('../server.js');

// Export the Express app as a Vercel serverless function handler.
// The app handles both API routes (/api/*) and serves the built React client.
module.exports = app;

/**
 * Simple logger middleware to log request details
 */
const logger = (req, res, next) => {
    console.log(
      `${req.method} ${req.protocol}://${req.get('host')}${req.originalUrl} - ${new Date().toISOString()}`
    );
    next();
  };
  
  export default logger;
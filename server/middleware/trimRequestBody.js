/**
 * Middleware to trim string values in request body to avoid data with extra spaces
 */
const trimRequestBody = (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
      for (const [key, value] of Object.entries(req.body)) {
        if (typeof value === 'string') {
          req.body[key] = value.trim();
        }
      }
    }
    next();
  };
  
  export default trimRequestBody;
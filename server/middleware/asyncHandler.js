// middleware/asyncHandler.js
/**
 * Async handler to wrap async functions and avoid try/catch blocks in controllers
 * @param {Function} fn - The async function to execute
 * @returns {Function} Middleware function that catches any errors and passes them to next()
 */
const asyncHandler = fn => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);
  
  export default asyncHandler;
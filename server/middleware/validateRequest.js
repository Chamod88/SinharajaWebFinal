/**
 * Middleware for validating request data against a schema
 * @param {Object} schema - Joi schema for validation
 * @returns {Function} Middleware function
 */
const validateRequest = (schema) => {
    return (req, res, next) => {
      if (!schema) return next();
  
      // Combine all request data for validation
      const dataToValidate = {
        body: req.body,
        query: req.query,
        params: req.params
      };
  
      const { error } = schema.validate(dataToValidate, { 
        abortEarly: false,      // Return all errors, not just the first one
        allowUnknown: true,     // Allow unknown fields (don't validate them)
        stripUnknown: false     // Don't remove unknown fields
      });
  
      if (error) {
        const errorDetails = error.details.map(detail => ({
          message: detail.message,
          path: detail.path
        }));
  
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: errorDetails
        });
      }
  
      next();
    };
  };
  
  export default validateRequest;
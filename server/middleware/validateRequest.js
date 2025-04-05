/**
 * Middleware for validating request data against a schema
 * @param {Object} schema - Joi schema for validation
 * @returns {Function} Middleware function
 */
const validateRequest = (schema) => {
  return (req, res, next) => {
    if (!schema) return next();

    // Determine which part of the request to validate based on HTTP method
    let dataToValidate;
    
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      // For methods with body content, validate the body
      dataToValidate = req.body;
    } else if (req.method === 'GET' || req.method === 'DELETE') {
      // For methods that primarily use query params, validate those
      dataToValidate = req.query;
    }

    // Debug logging in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Validation] ${req.method} ${req.originalUrl}`);
      console.log('Data to validate:', JSON.stringify(dataToValidate, null, 2));
    }

    const { error, value } = schema.validate(dataToValidate, { 
      abortEarly: false,      // Return all errors, not just the first one
      allowUnknown: true,     // Allow unknown fields
      stripUnknown: false,    // Don't remove unknown fields
      convert: true           // CRITICAL: Allow type conversion (e.g., string -> number, string -> date)
    });

    if (error) {
      const errorDetails = error.details.map(detail => ({
        message: detail.message,
        path: detail.path
      }));

      // More detailed logging in development
      if (process.env.NODE_ENV === 'development') {
        console.log('[Validation Error]', errorDetails);
        console.log('Received data:', dataToValidate);
      }

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errorDetails
      });
    }

    // Replace the validated part with the validated value (with defaults applied)
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      req.body = value;
    } else if (req.method === 'GET' || req.method === 'DELETE') {
      req.query = value;
    }

    next();
  };
};

export default validateRequest;
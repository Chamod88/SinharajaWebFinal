const errorHandler = (err, req, res, next) => {
    // Log error for server-side debugging
    console.error(err.stack);
  
    // Mongoose validation error
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        error: messages,
        message: 'Validation failed'
      });
    }
  
    // Mongoose duplicate key error
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate field value entered',
        error: `The ${Object.keys(err.keyValue)} already exists`
      });
    }
  
    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: `Resource not found with id of ${err.value}`,
        error: 'Resource not found'
      });
    }
  
    // JSON parse error
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        success: false,
        message: 'Invalid JSON',
        error: 'Invalid JSON provided'
      });
    }
  
    // Server error - determine if to show error details based on environment
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
      success: false,
      message: err.message || 'Server Error',
      error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  };
  
  export default errorHandler;
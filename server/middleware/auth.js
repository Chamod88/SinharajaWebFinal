import jwt from 'jsonwebtoken';
import asyncHandler from './asyncHandler.js';

/**
 * Middleware to protect routes that require authentication
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;
  
  // Get token from header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Get token from cookie (alternative)
  else if (req.cookies?.token) {
    token = req.cookies.token;
  }
  
  // Check if token exists
  if (!token) {
    // For development simplicity, we'll set a mock user
    // In production, you would return a 401 Unauthorized response
    if (process.env.NODE_ENV === 'development') {
      req.user = { id: 'dev-user', name: 'Development User', role: 'admin' };
      return next();
    }
    
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
  
  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Set user in request
    req.user = decoded;
    next();
  } catch (error) {
    // For development simplicity, we'll set a mock user
    // In production, you would return a 401 Unauthorized response
    if (process.env.NODE_ENV === 'development') {
      req.user = { id: 'dev-user', name: 'Development User', role: 'admin' };
      return next();
    }
    
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
});

/**
 * Middleware to restrict routes based on user role
 * @param {...String} roles - Roles allowed to access the route
 * @returns {Function} Middleware function
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user.role || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to this resource'
      });
    }
    next();
  };
};
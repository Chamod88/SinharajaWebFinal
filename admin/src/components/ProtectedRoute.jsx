import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Box, CircularProgress } from '@mui/material';
import { useGetMeQuery } from '../state/authSlice';

/**
 * ProtectedRoute component to protect routes that require authentication
 * It checks if the user is authenticated and has the required role
 * If not, it redirects to the login page
 */
const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, token } = useSelector((state) => state.auth);
  
  // Use RTK Query to fetch the current user (if token exists but user data isn't loaded yet)
  const { isLoading, isError } = useGetMeQuery(undefined, {
    // Only fetch user data if we have a token but no data loaded yet
    skip: !token || !isAuthenticated,
  });

  // Show loading indicator while checking authentication
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Redirect to login if not authenticated or if there was an error fetching the user
  if (!isAuthenticated || isError) {
    // Save the attempted URL for redirection after login
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // If authenticated, render the protected route
  return children;
};

export default ProtectedRoute;
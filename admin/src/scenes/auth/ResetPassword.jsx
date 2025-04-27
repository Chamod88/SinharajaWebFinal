/* eslint-disable no-extra-boolean-cast */
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  Paper,
  Typography,
  InputAdornment,
  IconButton,
  Alert,
  Link,
  useTheme,
  CircularProgress,
} from '@mui/material';
import {
  Lock,
  Visibility,
  VisibilityOff,
  ArrowBack,
  Save,
} from '@mui/icons-material';
import { Link as RouterLink, useParams, useNavigate } from 'react-router-dom';
import { 
  useResetPasswordMutation, 
  useLazyValidateResetTokenQuery 
} from '../../state/authSlice';

const ResetPassword = () => {
  const theme = useTheme();
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });
  
  const [showPassword, setShowPassword] = useState({
    password: false,
    confirmPassword: false,
  });
  
  const [touched, setTouched] = useState({
    password: false,
    confirmPassword: false,
  });
  
  const [validToken, setValidToken] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Use the validateResetToken query hook (lazy version)
  const [validateToken, { isLoading: isValidating }] = useLazyValidateResetTokenQuery();
  
  // Use the resetPassword mutation hook
  const [resetPassword, { isLoading: isResetting }] = useResetPasswordMutation();

  useEffect(() => {
    // Verify token on component mount
    const checkToken = async () => {
      if (!token) {
        setValidToken(false);
        setError('Invalid or missing reset token');
        return;
      }

      try {
        await validateToken(token).unwrap();
        setValidToken(true);
      } catch (err) {
        setValidToken(false);
        setError(
          err.data?.message || 'Invalid or expired reset token'
        );
      }
    };

    checkToken();
  }, [token, validateToken]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const toggleShowPassword = (field) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const getPasswordError = () => {
    if (!formData.password && touched.password) return 'Password is required';
    if (formData.password && formData.password.length < 6 && touched.password)
      return 'Password must be at least 6 characters';
    return '';
  };

  const getConfirmPasswordError = () => {
    if (!formData.confirmPassword && touched.confirmPassword)
      return 'Please confirm your password';
    if (
      formData.password &&
      formData.confirmPassword &&
      formData.password !== formData.confirmPassword &&
      touched.confirmPassword
    )
      return 'Passwords do not match';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Set all fields as touched for validation
    setTouched({
      password: true,
      confirmPassword: true,
    });

    // Check for validation errors
    const passwordError = getPasswordError();
    const confirmPasswordError = getConfirmPasswordError();

    if (passwordError || confirmPasswordError) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      // Execute the resetPassword mutation
      await resetPassword({
        token,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      }).unwrap();

      setSuccess('Your password has been successfully reset!');
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/admin/login');
      }, 3000);
      
    } catch (err) {
      setError(
        err.data?.message ||
        'An error occurred while resetting your password.'
      );
    }
  };

  if (isValidating) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (validToken === false) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          p: 2,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            width: '100%',
            maxWidth: 450,
            borderRadius: 2,
          }}
        >
          <Alert severity="error" sx={{ mb: 3 }}>
            {error || 'Invalid or expired password reset token.'}
          </Alert>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Your password reset link is invalid or has expired. Please request a new one.
          </Typography>
          <Button
            fullWidth
            component={RouterLink}
            to="/admin/forgot-password"
            variant="contained"
            color="primary"
            sx={{ mt: 2 }}
          >
            Request New Link
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        bgcolor: theme.palette.background.default,
        p: 2,
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 450,
          borderRadius: 2,
          bgcolor: theme.palette.background.alt,
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h4" fontWeight="bold" color="primary">
            Reset Password
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            Enter your new password below.
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{ mb: 3 }}
            onClose={() => setSuccess('')}
          >
            {success}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            id="password"
            name="password"
            label="New Password"
            type={showPassword.password ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange}
            onBlur={() => handleBlur('password')}
            error={Boolean(getPasswordError())}
            helperText={getPasswordError()}
            margin="normal"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock color={Boolean(getPasswordError()) ? "error" : "action"} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => toggleShowPassword('password')}
                    edge="end"
                  >
                    {showPassword.password ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            type={showPassword.confirmPassword ? 'text' : 'password'}
            value={formData.confirmPassword}
            onChange={handleChange}
            onBlur={() => handleBlur('confirmPassword')}
            error={Boolean(getConfirmPasswordError())}
            helperText={getConfirmPasswordError()}
            margin="normal"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock color={Boolean(getConfirmPasswordError()) ? "error" : "action"} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => toggleShowPassword('confirmPassword')}
                    edge="end"
                  >
                    {showPassword.confirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={isResetting}
            startIcon={isResetting ? <CircularProgress size={20} /> : <Save />}
            sx={{
              mt: 3,
              py: 1.2,
              bgcolor: theme.palette.primary.main,
              '&:hover': {
                bgcolor: theme.palette.primary[600],
              },
            }}
          >
            {isResetting ? 'Resetting...' : 'Reset Password'}
          </Button>

          <Button
            fullWidth
            component={RouterLink}
            to="/admin/login"
            variant="text"
            startIcon={<ArrowBack />}
            sx={{ mt: 2 }}
          >
            Back to Login
          </Button>
        </form>

        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            &copy; {new Date().getFullYear()} Dome Villa Sinharaja - Admin Panel
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default ResetPassword;

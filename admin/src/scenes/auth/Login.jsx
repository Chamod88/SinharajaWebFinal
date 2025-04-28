/* eslint-disable no-unused-vars */
/* eslint-disable no-extra-boolean-cast */
import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import {
    Email,
    Lock,
    Visibility,
    VisibilityOff,
    AdminPanelSettings,
    Login as LoginIcon,
} from "@mui/icons-material";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useLoginMutation, clearAuthError } from "../../state/authSlice";

const Login = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { loading, error } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [touched, setTouched] = useState({
        email: false,
        password: false,
    });
    const [login, { isLoading }] = useLoginMutation();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        // Clear previous auth errors when user starts typing
        if (error) {
            dispatch(clearAuthError());
        }
    };

    const handleBlur = (field) => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const toggleShowPassword = () => {
        setShowPassword((prev) => !prev);
    };

    const validateEmail = (email) => {
        const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return re.test(email);
    };

    const getEmailError = () => {
        if (!formData.email && touched.email) return "Email is required";
        if (formData.email && !validateEmail(formData.email) && touched.email)
            return "Please enter a valid email address";
        return "";
    };

    const getPasswordError = () => {
        if (!formData.password && touched.password)
            return "Password is required";
        return "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Set all fields as touched for validation
        setTouched({
            email: true,
            password: true,
        });

        // Check for validation errors
        const emailError = getEmailError();
        const passwordError = getPasswordError();

        if (emailError || passwordError) {
            return;
        }

        try {
            // Execute the login mutation instead of dispatching loginUser
            await login(formData).unwrap();
            // If successful, navigate (may happen automatically through useEffect)
            navigate("/dashboard");
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "100vh",
                bgcolor: theme.palette.background.default,
                p: 2,
            }}
        >
            <Paper
                elevation={3}
                sx={{
                    p: 4,
                    width: "100%",
                    maxWidth: 450,
                    borderRadius: 2,
                    bgcolor: theme.palette.background.alt,
                }}
            >
                <Box sx={{ textAlign: "center", mb: 3 }}>
                    <AdminPanelSettings
                        color="secondary"
                        sx={{ fontSize: 50, mb: 1 }}
                    />
                    <Typography variant="h4" fontWeight="bold" color="secondary">
                        Admin Login
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Enter your credentials to access the admin dashboard
                    </Typography>
                </Box>

                {error && (
                    <Alert
                        severity="error"
                        sx={{ mb: 3 }}
                        onClose={() => dispatch(clearAuthError())}
                    >
                        {error}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        id="email"
                        name="email"
                        label="Email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={() => handleBlur("email")}
                        error={Boolean(getEmailError())}
                        helperText={getEmailError()}
                        margin="normal"
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Email
                                        color={
                                            Boolean(getEmailError())
                                                ? "error"
                                                : "action"
                                        }
                                    />
                                </InputAdornment>
                            ),
                        }}
                    />

                    <TextField
                        fullWidth
                        id="password"
                        name="password"
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={handleChange}
                        onBlur={() => handleBlur("password")}
                        error={Boolean(getPasswordError())}
                        helperText={getPasswordError()}
                        margin="normal"
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Lock
                                        color={
                                            Boolean(getPasswordError())
                                                ? "error"
                                                : "action"
                                        }
                                    />
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        aria-label="toggle password visibility"
                                        onClick={toggleShowPassword}
                                        edge="end"
                                    >
                                        {showPassword ? (
                                            <VisibilityOff />
                                        ) : (
                                            <Visibility />
                                        )}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />

                    <Box sx={{ textAlign: "right", mt: 1, mb: 2 }}>
                        <Link
                            component={RouterLink}
                            to="/forgot-password"
                            variant="body2"
                            underline="hover"
                            color="secondary"
                        >
                            Forgot password?
                        </Link>
                    </Box>

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        disabled={loading}
                        startIcon={
                            loading ? (
                                <CircularProgress size={20} />
                            ) : (
                                <LoginIcon />
                            )
                        }
                        sx={{
                            mt: 1,
                            py: 1.2,
                            bgcolor: theme.palette.secondary.main,
                            "&:hover": {
                                bgcolor: theme.palette.secondary[600],
                            },
                        }}
                        color="secondary"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </Button>
                </form>

                <Box sx={{ mt: 3, textAlign: "center" }}>
                    <Typography variant="caption" color="text.secondary">
                        &copy; {new Date().getFullYear()} Dome Villa Sinharaja -
                        Admin Panel
                    </Typography>
                </Box>
            </Paper>
        </Box>
    );
};

export default Login;
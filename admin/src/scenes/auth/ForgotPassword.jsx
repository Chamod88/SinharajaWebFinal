/* eslint-disable no-unused-vars */
/* eslint-disable no-undef */
/* eslint-disable no-extra-boolean-cast */
import React, { useState } from "react";
import {
    Box,
    Button,
    TextField,
    Paper,
    Typography,
    InputAdornment,
    Alert,
    Link,
    useTheme,
    CircularProgress,
} from "@mui/material";
import { Email, ArrowBack, Send } from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";
import { useForgotPasswordMutation } from "../../state/authSlice";

const ForgotPassword = () => {
    const theme = useTheme();
    const [email, setEmail] = useState("");
    const [touched, setTouched] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Use the forgotPassword mutation hook
    const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

    const handleChange = (e) => {
        setEmail(e.target.value);
        if (error) setError("");
        if (success) setSuccess("");
    };

    const handleBlur = () => {
        setTouched(true);
    };

    const validateEmail = (email) => {
        const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return re.test(email);
    };

    const getEmailError = () => {
        if (!email && touched) return "Email is required";
        if (email && !validateEmail(email) && touched)
            return "Please enter a valid email address";
        return "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setTouched(true);

        const emailError = getEmailError();
        if (emailError) return;

        setError("");
        setSuccess("");

        try {
            // Execute the forgotPassword mutation
            await forgotPassword({ email }).unwrap();
            setSuccess(
                "Password reset instructions have been sent to your email address."
            );
        } catch (err) {
            setError(
                err.data?.message ||
                    "An error occurred while processing your request."
            );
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
                    <Typography variant="h4" fontWeight="bold" color="primary">
                        Forgot Password
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={1}>
                        Enter your email address below and we'll send you a link
                        to reset your password.
                    </Typography>
                </Box>

                {error && (
                    <Alert
                        severity="error"
                        sx={{ mb: 3 }}
                        onClose={() => setError("")}
                    >
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert
                        severity="success"
                        sx={{ mb: 3 }}
                        onClose={() => setSuccess("")}
                    >
                        {success}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        id="email"
                        name="email"
                        label="Email"
                        value={email}
                        onChange={handleChange}
                        onBlur={handleBlur}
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

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        disabled={isLoading}
                        startIcon={
                            isLoading ? (
                                <CircularProgress size={20} />
                            ) : (
                                <Send />
                            )
                        }
                        sx={{
                            mt: 3,
                            py: 1.2,
                            bgcolor: theme.palette.primary.main,
                            "&:hover": {
                                bgcolor: theme.palette.primary[600],
                            },
                        }}
                    >
                        {isLoading ? "Sending..." : "Send Reset Link"}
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

export default ForgotPassword;

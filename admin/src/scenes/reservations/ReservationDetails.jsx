import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Button,
    Chip,
    Divider,
    CircularProgress,
    useTheme,
    List,
    ListItem,
    ListItemText,
    Paper,
    IconButton,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    TextField,
    Snackbar,
    Alert,
} from "@mui/material";
import {
    Person,
    Email,
    Phone,
    CalendarToday,
    AccessTime,
    Group,
    EditNote,
    ArrowBack,
    Cancel,
    CheckCircle,
    Delete,
    Description,
} from "@mui/icons-material";
import { format } from "date-fns";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
    useGetReservationQuery,
    useUpdateReservationMutation,
    useDeleteReservationMutation,
    useCancelReservationMutation,
} from "@/state/api";

const ReservationDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const theme = useTheme();

    // Dialog states
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [cancelReason, setCancelReason] = useState("");

    // Snackbar notification state
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // Query and mutation hooks
    const {
        data: reservation,
        isLoading,
        refetch,
    } = useGetReservationQuery(id);
    const [updateReservation, { isLoading: isUpdating }] =
        useUpdateReservationMutation();
    const [deleteReservation, { isLoading: isDeleting }] =
        useDeleteReservationMutation();
    const [cancelReservation, { isLoading: isCancelling }] =
        useCancelReservationMutation();

    // Handle dialog open/close
    const handleDeleteDialogOpen = () => setDeleteDialogOpen(true);
    const handleDeleteDialogClose = () => setDeleteDialogOpen(false);
    const handleCancelDialogOpen = () => setCancelDialogOpen(true);
    const handleCancelDialogClose = () => {
        setCancelDialogOpen(false);
        setCancelReason("");
    };

    // Handle snackbar close
    const handleSnackbarClose = (event, reason) => {
        if (reason === "clickaway") return;
        setSnackbar({ ...snackbar, open: false });
    };

    // Handle status change
    const handleChangeStatus = async (newStatus) => {
        try {
            await updateReservation({
                id,
                status: newStatus,
            }).unwrap();
            setSnackbar({
                open: true,
                message: `Reservation status updated to ${newStatus}`,
                severity: "success",
            });
            refetch();
        } catch (error) {
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to update status",
                severity: "error",
            });
        }
    };

    // Handle delete reservation
    const handleDeleteReservation = async () => {
        try {
            await deleteReservation(id).unwrap();
            setSnackbar({
                open: true,
                message: "Reservation deleted successfully",
                severity: "success",
            });
            handleDeleteDialogClose();
            // Navigate back to reservations list after deletion
            setTimeout(() => navigate("/all-reservations"), 1500);
        } catch (error) {
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to delete reservation",
                severity: "error",
            });
            handleDeleteDialogClose();
        }
    };

    // Handle cancel reservation
    const handleCancelReservation = async () => {
        try {
            await cancelReservation({
                id,
                reason: cancelReason || "No reason provided",
            }).unwrap();
            setSnackbar({
                open: true,
                message: "Reservation cancelled successfully",
                severity: "success",
            });
            handleCancelDialogClose();
            refetch();
        } catch (error) {
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to cancel reservation",
                severity: "error",
            });
            handleCancelDialogClose();
        }
    };

    // Get color for status chip
    const getStatusColor = (status) => {
        switch (status) {
            case "confirmed":
                return theme.palette.success.main;
            case "pending":
                return theme.palette.warning.main;
            case "checkedIn":
                return theme.palette.info.main;
            case "checkedOut":
                return theme.palette.success.dark;
            case "cancelled":
                return theme.palette.error.main;
            default:
                return theme.palette.grey[500];
        }
    };

    // Format date to readable string
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return format(new Date(dateString), "EEEE, MMMM dd, yyyy");
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(amount);
    };

    if (isLoading) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="80vh"
            >
                <CircularProgress />
                <Typography variant="h6" sx={{ ml: 2 }}>
                    Loading reservation details...
                </Typography>
            </Box>
        );
    }

    if (!reservation || !reservation.data) {
        return (
            <Box m="1.5rem 2.5rem">
                <Header
                    title="Reservation Details"
                    subtitle="View and manage reservation"
                />
                <Paper sx={{ p: 3, mt: 3, textAlign: "center" }}>
                    <Typography variant="h6" color="error">
                        Reservation not found or has been deleted
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate("/reservations")}
                        sx={{ mt: 2 }}
                    >
                        Back to Reservations
                    </Button>
                </Paper>
            </Box>
        );
    }

    const res = reservation.data;

    return (
        <Box m="1.5rem 2.5rem">
            {/* Header with back button */}
            <FlexBetween>
                <Header
                    title={`Reservation #${res.reservationNumber}`}
                    subtitle="View and manage reservation details"
                />
                <Button
                    variant="outlined"
                    startIcon={<ArrowBack />}
                    onClick={() => navigate("/reservations")}
                >
                    Back to Reservations
                </Button>
            </FlexBetween>

            {/* Status and Action Buttons */}
            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    mb: 3,
                    bgcolor: theme.palette.background.alt,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                        Status
                    </Typography>
                    <Chip
                        label={res.status}
                        sx={{
                            bgcolor: `${getStatusColor(res.status)}20`,
                            color: getStatusColor(res.status),
                            fontWeight: "bold",
                            textTransform: "capitalize",
                            mt: 0.5,
                        }}
                    />
                </Box>

                <Box>
                    {res.status !== "checkedIn" &&
                        res.status !== "cancelled" &&
                        res.status !== "checkedOut" && (
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<CheckCircle />}
                                onClick={() => handleChangeStatus("checkedIn")}
                                sx={{ mr: 1 }}
                                disabled={isUpdating}
                            >
                                Check In
                            </Button>
                        )}

                    {res.status === "checkedIn" && (
                        <Button
                            variant="contained"
                            color="success"
                            startIcon={<CheckCircle />}
                            onClick={() => handleChangeStatus("checkedOut")}
                            sx={{ mr: 1 }}
                            disabled={isUpdating}
                        >
                            Check Out
                        </Button>
                    )}

                    {res.status !== "cancelled" &&
                        res.status !== "checkedOut" && (
                            <Button
                                variant="outlined"
                                color="error"
                                startIcon={<Cancel />}
                                onClick={handleCancelDialogOpen}
                                sx={{ mr: 1 }}
                                disabled={isCancelling}
                            >
                                Cancel
                            </Button>
                        )}

                    <Button
                        variant="outlined"
                        startIcon={<EditNote />}
                        onClick={() => navigate(`/edit-reservation/${id}`)}
                        sx={{ mr: 1 }}
                    >
                        Edit
                    </Button>

                    <Button
                        variant="outlined"
                        color="error"
                        startIcon={<Delete />}
                        onClick={handleDeleteDialogOpen}
                        disabled={isDeleting || res.status === "checkedIn"}
                    >
                        Delete
                    </Button>
                </Box>
            </Paper>

            {/* Main Content */}
            <Grid container spacing={3}>
                {/* Guest Information */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography
                                variant="h6"
                                gutterBottom
                                sx={{ display: "flex", alignItems: "center" }}
                            >
                                <Person sx={{ mr: 1 }} />
                                Guest Information
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <Typography
                                        variant="subtitle1"
                                        fontWeight="bold"
                                    >
                                        {res.firstName} {res.lastName}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            mb: 1,
                                        }}
                                    >
                                        <Email
                                            fontSize="small"
                                            sx={{
                                                mr: 1,
                                                color: "text.secondary",
                                            }}
                                        />
                                        <Typography variant="body2">
                                            {res.email}
                                        </Typography>
                                    </Box>
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            mb: 1,
                                        }}
                                    >
                                        <Phone
                                            fontSize="small"
                                            sx={{
                                                mr: 1,
                                                color: "text.secondary",
                                            }}
                                        />
                                        <Typography variant="body2">
                                            {res.phone}
                                        </Typography>
                                    </Box>
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography variant="body2" gutterBottom>
                                        <strong>ID Type:</strong>{" "}
                                        {res.idType || "Not provided"}
                                    </Typography>

                                    <Typography variant="body2" gutterBottom>
                                        <strong>ID Number:</strong>{" "}
                                        {res.idNumber || "Not provided"}
                                    </Typography>

                                    <Typography variant="body2">
                                        <strong>Address:</strong>{" "}
                                        {res.address || "Not provided"}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Reservation Details */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography
                                variant="h6"
                                gutterBottom
                                sx={{ display: "flex", alignItems: "center" }}
                            >
                                <CalendarToday sx={{ mr: 1 }} />
                                Stay Information
                            </Typography>
                            <Divider sx={{ mb: 2 }} />
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                    >
                                        Check-in
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight="medium"
                                    >
                                        {formatDate(res.checkInDate)}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {res.checkInTime || "14:00"}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} sm={6} md={3}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                    >
                                        Check-out
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight="medium"
                                    >
                                        {formatDate(res.checkOutDate)}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {res.checkOutTime || "12:00"}
                                    </Typography>
                                </Grid>

                                <Grid item xs={6} sm={3}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                    >
                                        Nights
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight="medium"
                                    >
                                        {res.nights}
                                    </Typography>
                                </Grid>

                                <Grid item xs={6} sm={3}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                    >
                                        Adults
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight="medium"
                                    >
                                        {res.adults}
                                    </Typography>
                                </Grid>

                                <Grid item xs={6} sm={3}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                    >
                                        Children
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight="medium"
                                    >
                                        {res.children || 0}
                                    </Typography>
                                </Grid>

                                <Grid item xs={6} sm={3}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                    >
                                        Total Guests
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight="medium"
                                    >
                                        {res.adults + (res.children || 0)}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Package and Add-ons */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography
                                variant="h6"
                                gutterBottom
                                sx={{ display: "flex", alignItems: "center" }}
                            >
                                <Description sx={{ mr: 1 }} />
                                Package & Add-ons
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                    >
                                        Package
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight="medium"
                                        sx={{
                                            textTransform: "capitalize",
                                            mb: 2,
                                        }}
                                    >
                                        {res.packageId}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                    >
                                        Add-ons
                                    </Typography>
                                    {res.addOns && res.addOns.length > 0 ? (
                                        <Box sx={{ mt: 1 }}>
                                            {res.addOns.map((addon, index) => (
                                                <Chip
                                                    key={index}
                                                    label={addon}
                                                    size="small"
                                                    sx={{
                                                        mr: 0.5,
                                                        mb: 0.5,
                                                        textTransform:
                                                            "capitalize",
                                                    }}
                                                />
                                            ))}
                                        </Box>
                                    ) : (
                                        <Typography variant="body2">
                                            No add-ons selected
                                        </Typography>
                                    )}
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography
                                        variant="subtitle2"
                                        color="text.secondary"
                                        gutterBottom
                                        sx={{ mt: 1 }}
                                    >
                                        Special Requests
                                    </Typography>
                                    <Paper
                                        variant="outlined"
                                        sx={{
                                            p: 1.5,
                                            bgcolor: "background.default",
                                        }}
                                    >
                                        <Typography variant="body2">
                                            {res.specialRequests ||
                                                "No special requests"}
                                        </Typography>
                                    </Paper>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Payment Information */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography
                                variant="h6"
                                gutterBottom
                                sx={{ display: "flex", alignItems: "center" }}
                            >
                                Payment Information
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <List disablePadding>
                                <ListItem sx={{ py: 1 }}>
                                    <ListItemText primary="Total Amount" />
                                    <Typography
                                        variant="subtitle1"
                                        fontWeight="bold"
                                    >
                                        {formatCurrency(res.totalAmount)}
                                    </Typography>
                                </ListItem>

                                <ListItem sx={{ py: 1 }}>
                                    <ListItemText primary="Advance Payment" />
                                    <Chip
                                        label={
                                            res.advancePaymentDone
                                                ? "Paid"
                                                : "Not Paid"
                                        }
                                        color={
                                            res.advancePaymentDone
                                                ? "success"
                                                : "error"
                                        }
                                        size="small"
                                    />
                                </ListItem>

                                {res.status === "cancelled" &&
                                    res.cancellationFee > 0 && (
                                        <ListItem sx={{ py: 1 }}>
                                            <ListItemText primary="Cancellation Fee" />
                                            <Typography
                                                variant="subtitle1"
                                                color="error"
                                                fontWeight="bold"
                                            >
                                                {formatCurrency(
                                                    res.cancellationFee
                                                )}
                                            </Typography>
                                        </ListItem>
                                    )}
                            </List>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Cancellation Information (if cancelled) */}
                {res.status === "cancelled" && (
                    <Grid item xs={12}>
                        <Card
                            sx={{ bgcolor: theme.palette.error.light + "15" }}
                        >
                            <CardContent>
                                <Typography
                                    variant="h6"
                                    gutterBottom
                                    sx={{
                                        color: theme.palette.error.main,
                                        display: "flex",
                                        alignItems: "center",
                                    }}
                                >
                                    <Cancel sx={{ mr: 1 }} />
                                    Cancellation Information
                                </Typography>
                                <Divider sx={{ mb: 2 }} />

                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6} md={3}>
                                        <Typography
                                            variant="subtitle2"
                                            color="text.secondary"
                                        >
                                            Cancellation Date
                                        </Typography>
                                        <Typography variant="body2">
                                            {formatDate(res.cancellationDate)}
                                        </Typography>
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={3}>
                                        <Typography
                                            variant="subtitle2"
                                            color="text.secondary"
                                        >
                                            Cancelled By
                                        </Typography>
                                        <Typography variant="body2">
                                            {res.cancelledBy || "System"}
                                        </Typography>
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={3}>
                                        <Typography
                                            variant="subtitle2"
                                            color="text.secondary"
                                        >
                                            Cancellation Fee
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            fontWeight="bold"
                                            color="error.main"
                                        >
                                            {formatCurrency(
                                                res.cancellationFee || 0
                                            )}
                                        </Typography>
                                    </Grid>

                                    <Grid item xs={12}>
                                        <Typography
                                            variant="subtitle2"
                                            color="text.secondary"
                                        >
                                            Reason
                                        </Typography>
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                p: 1.5,
                                                bgcolor: "background.default",
                                            }}
                                        >
                                            <Typography variant="body2">
                                                {res.cancellationReason ||
                                                    "No reason provided"}
                                            </Typography>
                                        </Paper>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                )}
            </Grid>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={handleDeleteDialogClose}>
                <DialogTitle>Delete Reservation</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete reservation #
                        {res.reservationNumber}? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDeleteDialogClose} color="primary">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteReservation}
                        color="error"
                        variant="contained"
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Cancel Reservation Dialog */}
            <Dialog
                open={cancelDialogOpen}
                onClose={handleCancelDialogClose}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Cancel Reservation</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ mb: 2 }}>
                        Are you sure you want to cancel reservation #
                        {res.reservationNumber}?
                        {res.checkInDate &&
                            new Date(res.checkInDate) <=
                                new Date(
                                    new Date().setDate(new Date().getDate() + 7)
                                ) && (
                                <Alert severity="warning" sx={{ mt: 2 }}>
                                    This reservation is within 7 days of
                                    check-in. Cancellation fees may apply.
                                </Alert>
                            )}
                    </DialogContentText>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Cancellation Reason"
                        fullWidth
                        multiline
                        rows={3}
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        variant="outlined"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancelDialogClose} color="primary">
                        Back
                    </Button>
                    <Button
                        onClick={handleCancelReservation}
                        color="error"
                        variant="contained"
                        disabled={isCancelling}
                    >
                        {isCancelling ? "Cancelling..." : "Cancel Reservation"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Notification Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={5000}
                onClose={handleSnackbarClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    onClose={handleSnackbarClose}
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ width: "100%" }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ReservationDetails;

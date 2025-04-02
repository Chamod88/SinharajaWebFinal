import React, { useState } from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Divider,
    FormControl,
    Grid,
    IconButton,
    InputLabel,
    Menu,
    MenuItem,
    Paper,
    Select,
    Snackbar,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    useTheme,
} from "@mui/material";

import {
    Edit,
    Delete,
    ArrowBack,
    Print,
    Send,
    AttachMoney,
    Money,
    Download,
    MoreVert,
} from "@mui/icons-material";
import { format } from "date-fns";
import { useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
    useGetInvoiceQuery,
    useDeleteInvoiceMutation,
    useMarkInvoiceAsPaidMutation,
    useSendInvoiceEmailMutation,
} from "@/state/api"; // Update this import to match your API setup
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const InvoiceDetail = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { id } = useParams();

    // Menu state
    const [menuAnchorEl, setMenuAnchorEl] = useState(null);

    // Dialog states
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [markAsPaidDialogOpen, setMarkAsPaidDialogOpen] = useState(false);
    const [sendEmailDialogOpen, setSendEmailDialogOpen] = useState(false);

    // Payment method state
    const [paymentMethod, setPaymentMethod] = useState("cash");

    // Notification state
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // Fetch invoice data
    const { data: invoiceData, isLoading, refetch } = useGetInvoiceQuery(id);

    // API mutations
    const [deleteInvoice, { isLoading: isDeleting }] =
        useDeleteInvoiceMutation();
    const [markInvoiceAsPaid, { isLoading: isMarkingAsPaid }] =
        useMarkInvoiceAsPaidMutation();
    const [sendInvoiceEmail, { isLoading: isSendingEmail }] =
        useSendInvoiceEmailMutation();

    // Handle menu open
    const handleMenuOpen = (event) => {
        setMenuAnchorEl(event.currentTarget);
    };

    // Handle menu close
    const handleMenuClose = () => {
        setMenuAnchorEl(null);
    };

    // Handle edit invoice
    const handleEditInvoice = () => {
        navigate(`/edit-invoice/${id}`);
        handleMenuClose();
    };

    // Handle delete invoice dialog
    const handleDeleteDialogOpen = () => {
        setDeleteDialogOpen(true);
        handleMenuClose();
    };

    const handleDeleteDialogClose = () => {
        setDeleteDialogOpen(false);
    };

    // Handle delete invoice
    const handleDeleteInvoice = async () => {
        try {
            await deleteInvoice(id).unwrap();
            setSnackbar({
                open: true,
                message: "Invoice deleted successfully",
                severity: "success",
            });
            handleDeleteDialogClose();
            // Navigate back to invoices list after a delay
            setTimeout(() => navigate("/invoices"), 1500);
        } catch (error) {
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to delete invoice",
                severity: "error",
            });
            handleDeleteDialogClose();
        }
    };

    // Handle mark as paid dialog
    const handleMarkAsPaidDialogOpen = () => {
        setMarkAsPaidDialogOpen(true);
        handleMenuClose();
    };

    const handleMarkAsPaidDialogClose = () => {
        setMarkAsPaidDialogOpen(false);
    };

    // Handle mark invoice as paid
    const handleMarkInvoiceAsPaid = async () => {
        try {
            await markInvoiceAsPaid({
                id,
                paymentMethod,
                paymentDate: new Date(),
            }).unwrap();
            setSnackbar({
                open: true,
                message: "Invoice marked as paid successfully",
                severity: "success",
            });
            handleMarkAsPaidDialogClose();
            refetch();
        } catch (error) {
            setSnackbar({
                open: true,
                message:
                    error.data?.message || "Failed to mark invoice as paid",
                severity: "error",
            });
            handleMarkAsPaidDialogClose();
        }
    };

    // Handle send email dialog
    const handleSendEmailDialogOpen = () => {
        setSendEmailDialogOpen(true);
        handleMenuClose();
    };

    const handleSendEmailDialogClose = () => {
        setSendEmailDialogOpen(false);
    };

    // Handle send invoice email
    const handleSendInvoiceEmail = async () => {
        try {
            await sendInvoiceEmail(id).unwrap();
            setSnackbar({
                open: true,
                message: "Invoice sent successfully",
                severity: "success",
            });
            handleSendEmailDialogClose();
            refetch();
        } catch (error) {
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to send invoice",
                severity: "error",
            });
            handleSendEmailDialogClose();
        }
    };

    // Handle download PDF
    const handleDownloadPDF = () => {
        // Use the full URL to your backend server
        window.open(`http://localhost:5000/api/invoices/${id}/pdf`, "_blank");
        handleMenuClose();
    };

    // Format date to readable string
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return format(new Date(dateString), "MMMM dd, yyyy");
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(amount);
    };

    // Get color for status chip
    const getStatusColor = (status) => {
        switch (status) {
            case "paid":
                return theme.palette.success.main;
            case "draft":
                return theme.palette.info.main;
            case "sent":
                return theme.palette.primary.main;
            case "overdue":
                return theme.palette.error.main;
            case "cancelled":
                return theme.palette.error.light;
            default:
                return theme.palette.grey[500];
        }
    };

    // Loading state
    if (isLoading) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                height="80vh"
            >
                <CircularProgress />
            </Box>
        );
    }

    // Error state
    if (!invoiceData || !invoiceData.data) {
        return (
            <Box m="1.5rem 2.5rem">
                <Header
                    title="Invoice Detail"
                    subtitle="Error loading invoice"
                />
                <Alert severity="error" sx={{ mt: 2 }}>
                    Invoice not found. It may have been deleted or you don't
                    have permission to view it.
                </Alert>
                <Button
                    variant="contained"
                    startIcon={<ArrowBack />}
                    onClick={() => navigate("/invoices")}
                    sx={{ mt: 2 }}
                >
                    Back to Invoices
                </Button>
            </Box>
        );
    }

    const invoice = invoiceData.data;

    return (
        <Box m="1.5rem 2.5rem">
            <FlexBetween mb={2}>
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate("/invoices")}
                        color="secondary"
                        sx={{ mb: 3 }}
                    >
                        Back
                    </Button>
                    <Header
                        title={`Invoice #${invoice.invoiceNumber}`}
                        subtitle={`${formatDate(invoice.issueDate)}`}
                    />
                </Box>
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<Download />}
                        onClick={handleDownloadPDF}
                        sx={{
                            mr: 1,
                            color: "white",
                            borderColor: "rgba(255, 255, 255, 0.2)",
                            "&:hover": {
                                borderColor: "rgba(255, 255, 255, 0.2)",
                                backgroundColor: "rgba(255, 255, 255, 0.1)",
                            },
                        }}
                    >
                        Download PDF
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleMenuOpen}
                        endIcon={<MoreVert />}
                    >
                        Actions
                    </Button>
                </Box>
            </FlexBetween>

            {/* Status Bar */}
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
                        label={invoice.status}
                        sx={{
                            bgcolor: `${getStatusColor(invoice.status)}20`,
                            color: getStatusColor(invoice.status),
                            fontWeight: "bold",
                            textTransform: "capitalize",
                            mt: 0.5,
                        }}
                    />
                    {invoice.status === "paid" && invoice.paymentDate && (
                        <Typography variant="caption" sx={{ ml: 2 }}>
                            Paid on {formatDate(invoice.paymentDate)} via{" "}
                            {invoice.paymentMethod
                                .replace(/([A-Z])/g, " $1")
                                .trim()}
                        </Typography>
                    )}
                </Box>

                <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                        Amount Due
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                        {formatCurrency(invoice.total)}
                    </Typography>
                </Box>
            </Paper>

            <Grid container spacing={3}>
                {/* Customer Information */}
                <Grid item xs={12} md={6}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Bill To
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <Typography variant="subtitle1" fontWeight="bold">
                                {invoice.customerName}
                            </Typography>
                            {invoice.customerAddress && (
                                <Typography variant="body2" paragraph>
                                    {invoice.customerAddress}
                                </Typography>
                            )}
                            <Typography variant="body2">
                                Email: {invoice.customerEmail}
                            </Typography>
                            {invoice.customerPhone && (
                                <Typography variant="body2">
                                    Phone: {invoice.customerPhone}
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Invoice Details */}
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Invoice Details
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Invoice Number
                                    </Typography>
                                    <Typography variant="body1">
                                        {invoice.invoiceNumber}
                                    </Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Issue Date
                                    </Typography>
                                    <Typography variant="body1">
                                        {formatDate(invoice.issueDate)}
                                    </Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Due Date
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        color={
                                            invoice.status === "overdue"
                                                ? "error.main"
                                                : "text.primary"
                                        }
                                    >
                                        {formatDate(invoice.dueDate)}
                                    </Typography>
                                </Grid>

                                {invoice.reservationNumber && (
                                    <Grid item xs={6}>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            Reservation
                                        </Typography>
                                        <Typography variant="body1">
                                            {invoice.reservationNumber}
                                        </Typography>
                                    </Grid>
                                )}
                            </Grid>

                            {/* Stay Details */}
                            {invoice.checkInDate && invoice.checkOutDate && (
                                <>
                                    <Divider sx={{ my: 2 }} />
                                    <Typography
                                        variant="subtitle1"
                                        gutterBottom
                                    >
                                        Stay Details
                                    </Typography>

                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Check-in
                                            </Typography>
                                            <Typography variant="body1">
                                                {formatDate(
                                                    invoice.checkInDate
                                                )}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Check-out
                                            </Typography>
                                            <Typography variant="body1">
                                                {formatDate(
                                                    invoice.checkOutDate
                                                )}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={4}>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Nights
                                            </Typography>
                                            <Typography variant="body1">
                                                {invoice.nights}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={4}>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                Guests
                                            </Typography>
                                            <Typography variant="body1">
                                                {invoice.adults +
                                                    (invoice.children || 0)}
                                            </Typography>
                                        </Grid>
                                        {invoice.packageName && (
                                            <Grid item xs={4}>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    Package
                                                </Typography>
                                                <Typography variant="body1">
                                                    {invoice.packageName}
                                                </Typography>
                                            </Grid>
                                        )}
                                    </Grid>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Invoice Items */}
                <Grid item xs={12}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Invoice Items
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <TableContainer
                                component={Paper}
                                variant="outlined"
                            >
                                <Table>
                                    <TableHead>
                                        <TableRow
                                            sx={{
                                                bgcolor:
                                                    theme.palette.background
                                                        .alt,
                                            }}
                                        >
                                            <TableCell width="45%">
                                                Description
                                            </TableCell>
                                            <TableCell width="15%">
                                                Type
                                            </TableCell>
                                            <TableCell
                                                width="10%"
                                                align="center"
                                            >
                                                Quantity
                                            </TableCell>
                                            <TableCell
                                                width="15%"
                                                align="right"
                                            >
                                                Rate
                                            </TableCell>
                                            <TableCell
                                                width="15%"
                                                align="right"
                                            >
                                                Amount
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {invoice.items.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell>
                                                    {item.description}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={item.type}
                                                        size="small"
                                                        sx={{
                                                            textTransform:
                                                                "capitalize",
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    {item.quantity}
                                                </TableCell>
                                                <TableCell align="right">
                                                    {formatCurrency(item.rate)}
                                                </TableCell>
                                                <TableCell align="right">
                                                    {formatCurrency(
                                                        item.amount
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            {/* Totals Section */}
                            <Box
                                sx={{
                                    mt: 3,
                                    ml: "auto",
                                    width: { xs: "100%", sm: "50%", md: "40%" },
                                }}
                            >
                                <Grid container spacing={2}>
                                    <Grid item xs={6}>
                                        <Typography
                                            variant="body1"
                                            align="right"
                                        >
                                            Subtotal:
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography
                                            variant="body1"
                                            align="right"
                                        >
                                            {formatCurrency(invoice.subtotal)}
                                        </Typography>
                                    </Grid>

                                    {invoice.taxRate > 0 && (
                                        <>
                                            <Grid item xs={6}>
                                                <Typography
                                                    variant="body1"
                                                    align="right"
                                                >
                                                    Tax ({invoice.taxRate}%):
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography
                                                    variant="body1"
                                                    align="right"
                                                >
                                                    {formatCurrency(
                                                        invoice.taxAmount
                                                    )}
                                                </Typography>
                                            </Grid>
                                        </>
                                    )}

                                    {invoice.discountAmount > 0 && (
                                        <>
                                            <Grid item xs={6}>
                                                <Typography
                                                    variant="body1"
                                                    align="right"
                                                >
                                                    Discount:
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography
                                                    variant="body1"
                                                    align="right"
                                                    color="error"
                                                >
                                                    -
                                                    {formatCurrency(
                                                        invoice.discountAmount
                                                    )}
                                                </Typography>
                                            </Grid>
                                        </>
                                    )}

                                    <Grid item xs={12}>
                                        <Divider />
                                    </Grid>

                                    <Grid item xs={6}>
                                        <Typography variant="h6" align="right">
                                            Total:
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                        <Typography
                                            variant="h6"
                                            align="right"
                                            fontWeight="bold"
                                        >
                                            {formatCurrency(invoice.total)}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Notes Section */}
                {invoice.notes && (
                    <Grid item xs={12}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Notes
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                                <Typography variant="body1">
                                    {invoice.notes}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                )}
            </Grid>

            {/* Actions Menu */}
            <Menu
                anchorEl={menuAnchorEl}
                open={Boolean(menuAnchorEl)}
                onClose={handleMenuClose}
            >
                {invoice.status === "draft" && (
                    <MenuItem onClick={handleEditInvoice}>
                        <Edit fontSize="small" sx={{ mr: 1 }} />
                        Edit Invoice
                    </MenuItem>
                )}

                {(invoice.status === "draft" || invoice.status === "sent") && (
                    <MenuItem onClick={handleMarkAsPaidDialogOpen}>
                        <Money
                            fontSize="small"
                            sx={{ mr: 1, color: theme.palette.success.main }}
                        />
                        Mark as Paid
                    </MenuItem>
                )}

                {(invoice.status === "draft" ||
                    invoice.status === "sent" ||
                    invoice.status === "overdue") && (
                    <MenuItem onClick={handleSendEmailDialogOpen}>
                        <Send
                            fontSize="small"
                            sx={{ mr: 1, color: theme.palette.primary.main }}
                        />
                        Send to Customer
                    </MenuItem>
                )}

                <MenuItem onClick={handleDownloadPDF}>
                    <Download fontSize="small" sx={{ mr: 1 }} />
                    Download PDF
                </MenuItem>

                {invoice.status === "draft" && (
                    <>
                        <Divider />
                        <MenuItem
                            onClick={handleDeleteDialogOpen}
                            sx={{ color: theme.palette.error.main }}
                        >
                            <Delete fontSize="small" sx={{ mr: 1 }} />
                            Delete Invoice
                        </MenuItem>
                    </>
                )}
            </Menu>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={handleDeleteDialogClose}>
                <DialogTitle>Delete Invoice</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete invoice #
                        {invoice.invoiceNumber}? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDeleteDialogClose} color="primary">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteInvoice}
                        color="error"
                        variant="contained"
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Mark as Paid Dialog */}
            <Dialog
                open={markAsPaidDialogOpen}
                onClose={handleMarkAsPaidDialogClose}
            >
                <DialogTitle>Mark Invoice as Paid</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ mb: 2 }}>
                        Mark invoice #{invoice.invoiceNumber} as paid? The
                        payment date will be set to today.
                    </DialogContentText>

                    <FormControl fullWidth margin="normal">
                        <InputLabel>Payment Method</InputLabel>
                        <Select
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            label="Payment Method"
                        >
                            <MenuItem value="cash">Cash</MenuItem>
                            <MenuItem value="creditCard">Credit Card</MenuItem>
                            <MenuItem value="bankTransfer">
                                Bank Transfer
                            </MenuItem>
                            <MenuItem value="paypal">PayPal</MenuItem>
                            <MenuItem value="other">Other</MenuItem>
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={handleMarkAsPaidDialogClose}
                        color="primary"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleMarkInvoiceAsPaid}
                        color="success"
                        variant="contained"
                        disabled={isMarkingAsPaid}
                        startIcon={<AttachMoney />}
                    >
                        {isMarkingAsPaid ? "Processing..." : "Mark as Paid"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Send Email Dialog */}
            <Dialog
                open={sendEmailDialogOpen}
                onClose={handleSendEmailDialogClose}
            >
                <DialogTitle>Send Invoice Email</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Send invoice #{invoice.invoiceNumber} to{" "}
                        {invoice.customerEmail}? A PDF copy of the invoice will
                        be attached to the email.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={handleSendEmailDialogClose}
                        color="primary"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSendInvoiceEmail}
                        color="primary"
                        variant="contained"
                        disabled={isSendingEmail}
                        startIcon={<Send />}
                    >
                        {isSendingEmail ? "Sending..." : "Send Email"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Notification Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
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

export default InvoiceDetail;

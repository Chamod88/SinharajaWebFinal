/* eslint-disable no-unused-vars */
import React, { useState } from "react";
// At the top of your InvoiceList.jsx file, check your imports
import {
    Box,
    Typography,
    Button,
    TextField,
    InputAdornment,
    Card,
    Tabs,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Paper,
    Chip,
    CircularProgress,
    IconButton,
    Menu,
    MenuItem,
    useTheme,
    Tooltip,
    Divider,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    FormControl, // Make sure this is imported
    InputLabel,  // You might need this too for FormControl
    Select,      // And this for dropdown menus
    Snackbar,
    Alert,
  } from "@mui/material";
import {
    Search,
    Add,
    Edit,
    Delete,
    MoreVert,
    FilterList,
    Print,
    GetApp,
    Visibility,
    CheckCircle,
    LocalPrintshop,
    Send,
    AttachMoney,
    Money,
    Download,
} from "@mui/icons-material";
import { format } from "date-fns";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
    useGetInvoicesQuery,
    useDeleteInvoiceMutation,
    useMarkInvoiceAsPaidMutation,
    useSendInvoiceEmailMutation,
} from "@/state/api"; // Update this import to match your API setup
import { useNavigate } from "react-router-dom";
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const statusOptions = [
    { label: "All", value: "" },
    { label: "Draft", value: "draft" },
    { label: "Sent", value: "sent" },
    { label: "Paid", value: "paid" },
    { label: "Overdue", value: "overdue" },
    { label: "Cancelled", value: "cancelled" },
];

const InvoiceList = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    // Filtering & pagination state
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [tabValue, setTabValue] = useState(0);
    const [status, setStatus] = useState("");
    const [sortBy, setSortBy] = useState("createdAt");
    const [sortDirection, setSortDirection] = useState("desc");

    // Dialog states
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [markAsPaidDialogOpen, setMarkAsPaidDialogOpen] = useState(false);
    const [sendEmailDialogOpen, setSendEmailDialogOpen] = useState(false);

    // Menu state
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedInvoice, setSelectedInvoice] = useState(null);

    // Notification state
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // Payment method state
    const [paymentMethod, setPaymentMethod] = useState("cash");

    // API hooks
    const { data, isLoading, refetch } = useGetInvoicesQuery({
        page,
        pageSize,
        search,
        status,
        sort: JSON.stringify({ [sortBy]: sortDirection === "asc" ? 1 : -1 }),
    });

    const [deleteInvoice, { isLoading: isDeleting }] =
        useDeleteInvoiceMutation();
    const [markInvoiceAsPaid, { isLoading: isMarkingAsPaid }] =
        useMarkInvoiceAsPaidMutation();
    const [sendInvoiceEmail, { isLoading: isSendingEmail }] =
        useSendInvoiceEmailMutation();

    // Handle tab change
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
        setStatus(statusOptions[newValue].value);
        setPage(0); // Reset to first page on tab change
    };

    // Handle search
    const handleSearch = () => {
        setSearch(searchInput);
        setPage(0); // Reset to first page on search
    };

    // Handle search input keypress (search on Enter)
    const handleSearchKeyPress = (e) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    // Handle pagination changes
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangePageSize = (event) => {
        setPageSize(parseInt(event.target.value, 10));
        setPage(0);
    };

    // Handle action menu open
    const handleMenuOpen = (event, invoice) => {
        setAnchorEl(event.currentTarget);
        setSelectedInvoice(invoice);
    };

    // Handle action menu close
    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    // Handle view invoice details
    const handleViewInvoice = () => {
        if (selectedInvoice) {
            // Navigate to invoice details page
            navigate(`/invoices/${selectedInvoice._id}`);
        }
        handleMenuClose();
    };

    // Handle edit invoice
    const handleEditInvoice = () => {
        if (selectedInvoice) {
            // Navigate to edit invoice page
            navigate(`/edit-invoice/${selectedInvoice._id}`);
        }
        handleMenuClose();
    };

    // Handle create invoice
    const handleCreateInvoice = () => {
        navigate("/new-invoice");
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
        if (selectedInvoice) {
            try {
                await deleteInvoice(selectedInvoice._id).unwrap();
                setSnackbar({
                    open: true,
                    message: "Invoice deleted successfully",
                    severity: "success",
                });
                handleDeleteDialogClose();
                refetch();
            } catch (error) {
                setSnackbar({
                    open: true,
                    message: error.data?.message || "Failed to delete invoice",
                    severity: "error",
                });
                handleDeleteDialogClose();
            }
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
        if (selectedInvoice) {
            try {
                await markInvoiceAsPaid({
                    id: selectedInvoice._id,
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
        if (selectedInvoice) {
            try {
                await sendInvoiceEmail(selectedInvoice._id).unwrap();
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
        }
    };

    // Handle download PDF
    const handleDownloadPDF = () => {
        if (selectedInvoice) {
            window.open(`${API_BASE_URL}/api/invoices/${selectedInvoice._id}/pdf`, "_blank");
            handleMenuClose();
        }
    }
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

    // Format date to readable string
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return format(new Date(dateString), "MMM dd, yyyy");
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(amount);
    };

    return (
        <Box m="1.5rem 2.5rem">
            <FlexBetween mb={2}>
                <Header title="Invoices" subtitle="Manage your invoices" />
                <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<Add />}
                    onClick={handleCreateInvoice}
                >
                    Create Invoice
                </Button>
            </FlexBetween>

            {/* Search and Filters Bar */}
            <FlexBetween mb={2}>
                <Box
                    sx={{ display: "flex", alignItems: "center", width: "50%" }}
                >
                    <TextField
                        fullWidth
                        variant="outlined"
                        size="small"
                        placeholder="Search by invoice #, customer name or email..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        onKeyPress={handleSearchKeyPress}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ mr: 1 }}
                    />
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleSearch}
                        sx={{ minWidth: 100 }}
                    >
                        Search
                    </Button>
                </Box>

                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<FilterList />}
                        sx={{ mr: 1 }}
                    >
                        Filter
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<Print />}
                        sx={{ mr: 1 }}
                    >
                        Print
                    </Button>
                    <Button variant="outlined" startIcon={<GetApp />}>
                        Export
                    </Button>
                </Box>
            </FlexBetween>

            {/* Status Tabs */}
            <Tabs
                value={tabValue}
                onChange={handleTabChange}
                indicatorColor="primary"
                textColor="primary"
                sx={{
                    borderBottom: 1,
                    borderColor: "divider",
                    mb: 2,
                    "& .MuiTab-root": {
                        textTransform: "none",
                        minWidth: 100,
                    },
                }}
            >
                {statusOptions.map((option) => (
                    <Tab key={option.label} label={option.label} />
                ))}
            </Tabs>

            {/* Invoices Table */}
            <Card>
                <TableContainer component={Paper} sx={{ boxShadow: 0 }}>
                    <Table sx={{ minWidth: 1200 }}>
                        <TableHead>
                            <TableRow
                                sx={{
                                    backgroundColor:
                                        theme.palette.background.alt,
                                    "& th": {
                                        color: theme.palette.secondary[100],
                                    },
                                }}
                            >
                                <TableCell>Invoice #</TableCell>
                                <TableCell>Customer</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell>Due Date</TableCell>
                                <TableCell>Amount</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        sx={{ textAlign: "center", py: 3 }}
                                    >
                                        <CircularProgress />
                                        <Typography
                                            variant="body1"
                                            sx={{ mt: 1 }}
                                        >
                                            Loading invoices...
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : !data ||
                              !data.data ||
                              data.data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        sx={{ textAlign: "center", py: 3 }}
                                    >
                                        <Typography variant="body1">
                                            No invoices found
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data.data.map((invoice) => (
                                    <TableRow key={invoice._id} hover>
                                        <TableCell>
                                            <Typography
                                                fontWeight="bold"
                                                color="primary"
                                            >
                                                {invoice.invoiceNumber}
                                            </Typography>
                                            {invoice.reservationNumber && (
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    display="block"
                                                >
                                                    Res:{" "}
                                                    {invoice.reservationNumber}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Box>
                                                <Typography fontWeight="bold">
                                                    {invoice.customerName}
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    {invoice.customerEmail}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            {formatDate(invoice.issueDate)}
                                        </TableCell>
                                        <TableCell>
                                            {formatDate(invoice.dueDate)}
                                        </TableCell>
                                        <TableCell>
                                            <Typography fontWeight="bold">
                                                {formatCurrency(invoice.total)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={invoice.status}
                                                size="small"
                                                sx={{
                                                    bgcolor: `${getStatusColor(
                                                        invoice.status
                                                    )}20`,
                                                    color: getStatusColor(
                                                        invoice.status
                                                    ),
                                                    fontWeight: "bold",
                                                    textTransform: "capitalize",
                                                    minWidth: 100,
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <IconButton
                                                aria-label="more"
                                                onClick={(e) =>
                                                    handleMenuOpen(e, invoice)
                                                }
                                            >
                                                <MoreVert />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Pagination */}
                {data && data.pagination && (
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={data.total || 0}
                        rowsPerPage={pageSize}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangePageSize}
                    />
                )}
            </Card>

            {/* Actions Menu */}
            <Menu
                id="action-menu"
                anchorEl={anchorEl}
                keepMounted
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
            >
                <MenuItem onClick={handleViewInvoice}>
                    <Visibility fontSize="small" sx={{ mr: 1 }} />
                    View Details
                </MenuItem>

                {selectedInvoice && selectedInvoice.status === "draft" && (
                    <MenuItem onClick={handleEditInvoice}>
                        <Edit fontSize="small" sx={{ mr: 1 }} />
                        Edit
                    </MenuItem>
                )}

                <MenuItem onClick={handleDownloadPDF}>
                    <Download fontSize="small" sx={{ mr: 1 }} />
                    Download PDF
                </MenuItem>

                <Divider />

                {selectedInvoice &&
                    (selectedInvoice.status === "draft" ||
                        selectedInvoice.status === "sent") && (
                        <MenuItem onClick={handleMarkAsPaidDialogOpen}>
                            <Money
                                fontSize="small"
                                sx={{
                                    mr: 1,
                                    color: theme.palette.success.main,
                                }}
                            />
                            Mark as Paid
                        </MenuItem>
                    )}

                {selectedInvoice &&
                    (selectedInvoice.status === "draft" ||
                        selectedInvoice.status === "sent" ||
                        selectedInvoice.status === "overdue") && (
                        <MenuItem onClick={handleSendEmailDialogOpen}>
                            <Send
                                fontSize="small"
                                sx={{
                                    mr: 1,
                                    color: theme.palette.primary.main,
                                }}
                            />
                            Send to Customer
                        </MenuItem>
                    )}

                <Divider />

                {selectedInvoice && selectedInvoice.status === "draft" && (
                    <MenuItem
                        onClick={handleDeleteDialogOpen}
                        sx={{ color: theme.palette.error.main }}
                    >
                        <Delete fontSize="small" sx={{ mr: 1 }} />
                        Delete
                    </MenuItem>
                )}
            </Menu>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={handleDeleteDialogClose}>
                <DialogTitle>Delete Invoice</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete invoice #
                        {selectedInvoice?.invoiceNumber}? This action cannot be
                        undone.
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
                        Mark invoice #{selectedInvoice?.invoiceNumber} as paid?
                        The payment date will be set to today.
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
                        startIcon={<CheckCircle />}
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
                        Send invoice #{selectedInvoice?.invoiceNumber} to{" "}
                        {selectedInvoice?.customerEmail}? A PDF copy of the
                        invoice will be attached to the email.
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
                onClose={(event, reason) => {
                    if (reason === "clickaway") return;
                    setSnackbar({ ...snackbar, open: false });
                }}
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

export default InvoiceList;

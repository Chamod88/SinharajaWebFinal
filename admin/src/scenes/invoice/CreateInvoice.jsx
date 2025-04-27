import React, { useState, useEffect } from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    FormControl,
    Grid,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Snackbar,
    Alert,
    useTheme,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { Add, Delete, Save, ArrowBack, Search } from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import { format, addDays, differenceInDays } from "date-fns";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
    useCreateInvoiceMutation,
    useCreateInvoiceFromReservationMutation,
    useUpdateInvoiceMutation,
    useGetInvoiceQuery,
    useGetReservationsQuery,
} from "@/state/api"; // Update this import to match your API setup

const initialItem = {
    type: "accommodation",
    description: "",
    quantity: 1,
    rate: 0,
    amount: 0,
};

const CreateInvoice = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { id } = useParams(); // For editing existing invoice
    const isEditMode = Boolean(id);

    // State for invoice form
    const [invoiceData, setInvoiceData] = useState({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        customerAddress: "",
        issueDate: new Date(),
        dueDate: addDays(new Date(), 14),
        reservationId: "",
        reservationNumber: "",
        checkInDate: null,
        checkOutDate: null,
        nights: 0,
        adults: 1,
        children: 0,
        packageId: "",
        packageName: "",
        items: [{ ...initialItem }],
        taxRate: 0,
        discountAmount: 0,
        notes: "",
        status: "draft",
        subtotal: 0,
        taxAmount: 0,
        total: 0,
    });

    // State for reservation search
    const [searchReservation, setSearchReservation] = useState("");
    const [reservationDialogOpen, setReservationDialogOpen] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState(null);

    // State for notification
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // API hooks
    const [createInvoice, { isLoading: isCreating }] =
        useCreateInvoiceMutation();
    const [updateInvoice, { isLoading: isUpdating }] =
        useUpdateInvoiceMutation();
    const [
        createInvoiceFromReservation,
        { isLoading: isCreatingFromReservation },
    ] = useCreateInvoiceFromReservationMutation();

    // Fetch invoice data if in edit mode
    const {
        data: invoiceToEdit,
        isLoading: isLoadingInvoice,
        isError: isErrorInvoice,
    } = useGetInvoiceQuery(id, { skip: !isEditMode });

    // Fetch reservations for search
    const { data: reservationsData, isLoading: isLoadingReservations } =
        useGetReservationsQuery(
            {
                page: 0,
                pageSize: 10,
                search: searchReservation,
                status: "confirmed",
            },
            { skip: !reservationDialogOpen }
        );

    // Populate form with existing data if in edit mode
    useEffect(() => {
        if (isEditMode && invoiceToEdit?.data) {
            const invoice = invoiceToEdit.data;

            // Convert date strings to Date objects
            const issueDate = new Date(invoice.issueDate);
            const dueDate = new Date(invoice.dueDate);

            // Convert stay dates if present
            const checkInDate = invoice.checkInDate
                ? new Date(invoice.checkInDate)
                : null;
            const checkOutDate = invoice.checkOutDate
                ? new Date(invoice.checkOutDate)
                : null;

            setInvoiceData({
                ...invoice,
                issueDate,
                dueDate,
                checkInDate,
                checkOutDate,
                // Ensure these are never undefined
                items: invoice.items || [{ ...initialItem }],
                taxRate: invoice.taxRate || 0,
                discountAmount: invoice.discountAmount || 0,
                notes: invoice.notes || "",
            });
        }
    }, [isEditMode, invoiceToEdit]);

    // Calculate subtotal, tax, and total
    useEffect(() => {
        // Calculate subtotal
        const subtotal = invoiceData.items.reduce(
            (total, item) => total + item.amount,
            0
        );

        // Calculate tax amount
        const taxAmount = subtotal * (invoiceData.taxRate / 100);

        // Calculate total
        const total = subtotal + taxAmount - invoiceData.discountAmount;

        setInvoiceData((prev) => ({
            ...prev,
            subtotal,
            taxAmount,
            total,
        }));
    }, [invoiceData.items, invoiceData.taxRate, invoiceData.discountAmount]);

    // Handle input change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setInvoiceData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle date change
    const handleDateChange = (name) => (date) => {
        setInvoiceData((prev) => ({
            ...prev,
            [name]: date,
        }));

        // If check-in or check-out dates change, update nights
        if (
            (name === "checkInDate" || name === "checkOutDate") &&
            invoiceData.checkInDate &&
            invoiceData.checkOutDate
        ) {
            const checkIn =
                name === "checkInDate" ? date : invoiceData.checkInDate;
            const checkOut =
                name === "checkOutDate" ? date : invoiceData.checkOutDate;

            if (checkIn && checkOut && checkOut > checkIn) {
                const nights = differenceInDays(checkOut, checkIn);
                setInvoiceData((prev) => ({
                    ...prev,
                    nights,
                }));
            }
        }
    };

    // Handle item change
    const handleItemChange = (index, field, value) => {
        const newItems = [...invoiceData.items];
        newItems[index] = {
            ...newItems[index],
            [field]: value,
        };

        // Recalculate amount if quantity or rate changes
        if (field === "quantity" || field === "rate") {
            newItems[index].amount =
                newItems[index].quantity * newItems[index].rate;
        }

        setInvoiceData((prev) => ({
            ...prev,
            items: newItems,
        }));
    };

    // Add new item
    const handleAddItem = () => {
        setInvoiceData((prev) => ({
            ...prev,
            items: [...prev.items, { ...initialItem }],
        }));
    };

    // Remove item
    const handleRemoveItem = (index) => {
        if (invoiceData.items.length > 1) {
            const newItems = invoiceData.items.filter((_, i) => i !== index);
            setInvoiceData((prev) => ({
                ...prev,
                items: newItems,
            }));
        }
    };

    // Open reservation search dialog
    const handleOpenReservationDialog = () => {
        setReservationDialogOpen(true);
    };

    // Close reservation search dialog
    const handleCloseReservationDialog = () => {
        setReservationDialogOpen(false);
    };

    // Select reservation from dialog
    const handleSelectReservation = (reservation) => {
        setSelectedReservation(reservation);

        // Populate form with reservation data
        const checkInDate = new Date(reservation.checkInDate);
        const checkOutDate = new Date(reservation.checkOutDate);
        const nights = differenceInDays(checkOutDate, checkInDate);

        setInvoiceData((prev) => ({
            ...prev,
            reservationId: reservation._id,
            reservationNumber: reservation.reservationNumber,
            customerName: `${reservation.firstName} ${reservation.lastName}`,
            customerEmail: reservation.email,
            customerPhone: reservation.phone || "",
            customerAddress: reservation.address || "",
            checkInDate,
            checkOutDate,
            nights,
            adults: reservation.adults,
            children: reservation.children || 0,
            packageId: reservation.packageId || "",
            packageName: getPackageName(reservation.packageId),
        }));

        // Add accommodation item
        const baseRate = 150; // This should come from your rate configuration
        const accommodationItem = {
            type: "accommodation",
            description: `Villa Stay (${nights} nights)`,
            quantity: nights,
            rate: baseRate,
            amount: baseRate * nights,
        };

        // Add package item if applicable
        const packageItems = [];
        if (reservation.packageId) {
            const packageDetails = getPackageDetails(reservation.packageId);
            if (packageDetails.price > 0) {
                packageItems.push({
                    type: "package",
                    description: `${packageDetails.name} (${nights} nights)`,
                    quantity: nights,
                    rate: packageDetails.price,
                    amount: packageDetails.price * nights,
                });
            }
        }

        // Add add-on items if applicable
        const addonItems = [];
        if (reservation.addOns && reservation.addOns.length > 0) {
            reservation.addOns.forEach((addonId) => {
                const addonDetails = getAddonDetails(addonId);
                if (addonDetails) {
                    addonItems.push({
                        type: "addon",
                        description: addonDetails.name,
                        quantity: 1,
                        rate: addonDetails.price,
                        amount: addonDetails.price,
                    });
                }
            });
        }

        // Combine all items
        const allItems = [accommodationItem, ...packageItems, ...addonItems];

        setInvoiceData((prev) => ({
            ...prev,
            items: allItems,
        }));

        handleCloseReservationDialog();
    };

    // Create invoice from reservation directly
    const handleCreateFromReservation = async () => {
        if (!selectedReservation) return;

        try {
            const result = await createInvoiceFromReservation(
                selectedReservation._id
            ).unwrap();

            setSnackbar({
                open: true,
                message: "Invoice created successfully from reservation",
                severity: "success",
            });

            // Navigate to the created invoice
            navigate(`/invoices/${result.data._id}`);
        } catch (error) {
            setSnackbar({
                open: true,
                message:
                    error.data?.message ||
                    "Failed to create invoice from reservation",
                severity: "error",
            });
        }
    };

    // Submit form
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Create a new copy of invoice data with proper types
        const submissionData = {
            ...invoiceData,
            // Convert string numbers to actual numbers
            taxRate: parseFloat(invoiceData.taxRate) || 0,
            discountAmount: parseFloat(invoiceData.discountAmount) || 0,
            adults: parseInt(invoiceData.adults) || 1,
            children: parseInt(invoiceData.children) || 0,
            nights: parseInt(invoiceData.nights) || 0,

            // Ensure dates are in ISO format strings
            issueDate:
                invoiceData.issueDate instanceof Date
                    ? invoiceData.issueDate.toISOString()
                    : invoiceData.issueDate,
            dueDate:
                invoiceData.dueDate instanceof Date
                    ? invoiceData.dueDate.toISOString()
                    : invoiceData.dueDate,
            checkInDate:
                invoiceData.checkInDate instanceof Date
                    ? invoiceData.checkInDate.toISOString()
                    : invoiceData.checkInDate,
            checkOutDate:
                invoiceData.checkOutDate instanceof Date
                    ? invoiceData.checkOutDate.toISOString()
                    : invoiceData.checkOutDate,

            // Ensure items have proper types and all required fields
            items: invoiceData.items.map((item) => ({
                type: item.type || "other",
                description: item.description || "", // Validation will catch empty strings
                quantity: parseInt(item.quantity) || 1,
                rate: parseFloat(item.rate) || 0,
                amount: parseFloat(item.amount) || 0,
            })),
        };

        // Log the data being sent (for debugging)
        console.log("Submitting invoice data:", submissionData);

        try {
            if (isEditMode) {
                // Update existing invoice
                await updateInvoice({
                    id,
                    ...submissionData,
                }).unwrap();

                setSnackbar({
                    open: true,
                    message: "Invoice updated successfully",
                    severity: "success",
                });

                setTimeout(() => navigate(`/invoices/${id}`), 1500);
            } else {
                // Create new invoice
                const result = await createInvoice(submissionData).unwrap();

                setSnackbar({
                    open: true,
                    message: "Invoice created successfully",
                    severity: "success",
                });

                setTimeout(
                    () => navigate(`/invoices/${result.data._id}`),
                    1500
                );
            }
        } catch (error) {
            console.error("API Error:", error);

            // Better error handling with details
            const errorMessage = error.data?.errors
                ? `Validation errors: ${error.data.errors
                      .map((e) => e.message)
                      .join(", ")}`
                : error.data?.message ||
                  `Failed to ${isEditMode ? "update" : "create"} invoice`;

            setSnackbar({
                open: true,
                message: errorMessage,
                severity: "error",
            });
        }
    };

    // Handle snackbar close
    const handleCloseSnackbar = () => {
        setSnackbar((prev) => ({
            ...prev,
            open: false,
        }));
    };

    // Helper functions for package and add-on details
    const getPackageName = (packageId) => {
        if (!packageId) return "";

        const packages = {
            basic: "Basic Package",
            breakfast: "Breakfast Included",
            halfboard: "Half Board",
            fullboard: "Full Board",
            allInclusive: "All Inclusive",
        };

        return packages[packageId] || "";
    };

    const getPackageDetails = (packageId) => {
        if (!packageId) return { name: "", price: 0 };

        const packages = {
            basic: { name: "Basic Package", price: 0 },
            breakfast: { name: "Breakfast Included", price: 25 },
            halfboard: { name: "Half Board", price: 50 },
            fullboard: { name: "Full Board", price: 75 },
            allInclusive: { name: "All Inclusive", price: 100 },
        };

        return packages[packageId] || { name: "", price: 0 };
    };

    const getAddonDetails = (addonId) => {
        if (!addonId) return null;

        const addons = {
            airport: { name: "Airport Transfer", price: 30 },
            champagne: { name: "Welcome Champagne", price: 40 },
            spa: { name: "Spa Treatment", price: 90 },
            tour: { name: "City Tour", price: 50 },
        };

        return addons[addonId];
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-LK", {
          style: "currency",
          currency: "LKR",
        }).format(amount);
      };
      

    // Loading state
    if (isEditMode && isLoadingInvoice) {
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
    if (isEditMode && isErrorInvoice) {
        return (
            <Box m="1.5rem 2.5rem">
                <Header title="Edit Invoice" subtitle="Error loading invoice" />
                <Alert severity="error" sx={{ mt: 2 }}>
                    Failed to load invoice. It may have been deleted or you
                    don't have permission to view it.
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

    return (
        <Box m="1.5rem 2.5rem">
            <form onSubmit={handleSubmit}>
                <FlexBetween mb={2}>
                    <Header
                        title={
                            isEditMode ? "Edit Invoice" : "Create New Invoice"
                        }
                        subtitle={
                            isEditMode
                                ? `Editing invoice #${invoiceToEdit?.data?.invoiceNumber}`
                                : "Create a new invoice for your customers"
                        }
                    />
                    <Box>
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBack />}
                            onClick={() => navigate("/invoices")}
                            sx={{ mr: 1 }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            startIcon={<Save />}
                            disabled={isCreating || isUpdating}
                        >
                            {isEditMode
                                ? isUpdating
                                    ? "Updating..."
                                    : "Update Invoice"
                                : isCreating
                                ? "Creating..."
                                : "Create Invoice"}
                        </Button>
                    </Box>
                </FlexBetween>

                <Grid container spacing={3}>
                    {/* Customer Details Card */}
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Customer Details
                                </Typography>
                                <Divider sx={{ mb: 2 }} />

                                <Grid container spacing={2}>
                                    <Grid item xs={12}>
                                        <Button
                                            variant="outlined"
                                            color="primary"
                                            startIcon={<Search />}
                                            onClick={
                                                handleOpenReservationDialog
                                            }
                                            disabled={isEditMode} // Disable in edit mode
                                            sx={{ mb: 2 }}
                                        >
                                            Select from Reservations
                                        </Button>
                                    </Grid>

                                    <Grid item xs={12}>
                                        <TextField
                                            label="Customer Name"
                                            name="customerName"
                                            value={invoiceData.customerName}
                                            onChange={handleChange}
                                            fullWidth
                                            required
                                            margin="normal"
                                        />
                                    </Grid>

                                    <Grid item xs={12}>
                                        <TextField
                                            label="Email"
                                            name="customerEmail"
                                            value={invoiceData.customerEmail}
                                            onChange={handleChange}
                                            fullWidth
                                            required
                                            margin="normal"
                                            type="email"
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Phone"
                                            name="customerPhone"
                                            value={invoiceData.customerPhone}
                                            onChange={handleChange}
                                            fullWidth
                                            margin="normal"
                                        />
                                    </Grid>

                                    <Grid item xs={12}>
                                        <TextField
                                            label="Address"
                                            name="customerAddress"
                                            value={invoiceData.customerAddress}
                                            onChange={handleChange}
                                            fullWidth
                                            multiline
                                            rows={3}
                                            margin="normal"
                                        />
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Invoice Details Card */}
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Invoice Details
                                </Typography>
                                <Divider sx={{ mb: 2 }} />

                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6}>
                                        <LocalizationProvider
                                            dateAdapter={AdapterDateFns}
                                        >
                                            <DatePicker
                                                label="Issue Date"
                                                value={invoiceData.issueDate}
                                                onChange={(newDate) => {
                                                    setInvoiceData((prev) => ({
                                                        ...prev,
                                                        issueDate: newDate,
                                                    }));
                                                }}
                                                slotProps={{
                                                    textField: {
                                                        fullWidth: true,
                                                        margin: "normal",
                                                        required: true,
                                                        error: !invoiceData.issueDate,
                                                        helperText:
                                                            !invoiceData.issueDate
                                                                ? "Issue date is required"
                                                                : "",
                                                    },
                                                }}
                                            />
                                        </LocalizationProvider>
                                    </Grid>

                                    <Grid item xs={12} sm={6}>
                                        <LocalizationProvider
                                            dateAdapter={AdapterDateFns}
                                        >
                                            <DatePicker
                                                label="Due Date"
                                                value={invoiceData.dueDate}
                                                onChange={(newDate) => {
                                                    setInvoiceData((prev) => ({
                                                        ...prev,
                                                        dueDate: newDate,
                                                    }));
                                                }}
                                                minDate={invoiceData.issueDate}
                                                slotProps={{
                                                    textField: {
                                                        fullWidth: true,
                                                        margin: "normal",
                                                        required: true,
                                                        error: !invoiceData.dueDate,
                                                        helperText:
                                                            !invoiceData.dueDate
                                                                ? "Due date is required"
                                                                : "",
                                                    },
                                                }}
                                            />
                                        </LocalizationProvider>
                                    </Grid>

                                    {invoiceData.reservationNumber && (
                                        <Grid item xs={12}>
                                            <TextField
                                                label="Reservation Number"
                                                value={
                                                    invoiceData.reservationNumber
                                                }
                                                fullWidth
                                                margin="normal"
                                                InputProps={{
                                                    readOnly: true,
                                                }}
                                            />
                                        </Grid>
                                    )}

                                    {/* Stay details if available */}
                                    {invoiceData.checkInDate &&
                                        invoiceData.checkOutDate && (
                                            <>
                                                <Grid item xs={12} sm={6}>
                                                    <LocalizationProvider
                                                        dateAdapter={
                                                            AdapterDateFns
                                                        }
                                                    >
                                                        <DatePicker
                                                            label="Check-in Date"
                                                            value={
                                                                invoiceData.checkInDate
                                                            }
                                                            onChange={handleDateChange(
                                                                "checkInDate"
                                                            )}
                                                            renderInput={(
                                                                params
                                                            ) => (
                                                                <TextField
                                                                    {...params}
                                                                    fullWidth
                                                                    margin="normal"
                                                                />
                                                            )}
                                                        />
                                                    </LocalizationProvider>
                                                </Grid>

                                                <Grid item xs={12} sm={6}>
                                                    <LocalizationProvider
                                                        dateAdapter={
                                                            AdapterDateFns
                                                        }
                                                    >
                                                        <DatePicker
                                                            label="Check-out Date"
                                                            value={
                                                                invoiceData.checkOutDate
                                                            }
                                                            onChange={handleDateChange(
                                                                "checkOutDate"
                                                            )}
                                                            minDate={
                                                                invoiceData.checkInDate
                                                            }
                                                            renderInput={(
                                                                params
                                                            ) => (
                                                                <TextField
                                                                    {...params}
                                                                    fullWidth
                                                                    margin="normal"
                                                                />
                                                            )}
                                                        />
                                                    </LocalizationProvider>
                                                </Grid>

                                                <Grid item xs={12} sm={4}>
                                                    <TextField
                                                        label="Nights"
                                                        value={
                                                            invoiceData.nights
                                                        }
                                                        fullWidth
                                                        margin="normal"
                                                        InputProps={{
                                                            readOnly: true,
                                                        }}
                                                    />
                                                </Grid>

                                                <Grid item xs={12} sm={4}>
                                                    <TextField
                                                        label="Adults"
                                                        name="adults"
                                                        type="number"
                                                        value={
                                                            invoiceData.adults
                                                        }
                                                        onChange={handleChange}
                                                        fullWidth
                                                        margin="normal"
                                                        InputProps={{
                                                            inputProps: {
                                                                min: 1,
                                                            },
                                                        }}
                                                    />
                                                </Grid>

                                                <Grid item xs={12} sm={4}>
                                                    <TextField
                                                        label="Children"
                                                        name="children"
                                                        type="number"
                                                        value={
                                                            invoiceData.children
                                                        }
                                                        onChange={handleChange}
                                                        fullWidth
                                                        margin="normal"
                                                        InputProps={{
                                                            inputProps: {
                                                                min: 0,
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </>
                                        )}
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Invoice Items Card */}
                    <Grid item xs={12}>
                        <Card>
                            <CardContent>
                                <FlexBetween mb={2}>
                                    <Typography variant="h6">
                                        Invoice Items
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        size="small"
                                        color="primary"
                                        startIcon={<Add />}
                                        onClick={handleAddItem}
                                    >
                                        Add Item
                                    </Button>
                                </FlexBetween>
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
                                                <TableCell width="40%">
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
                                                <TableCell
                                                    width="5%"
                                                    align="center"
                                                >
                                                    Action
                                                </TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {invoiceData.items.map(
                                                (item, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell>
                                                            <TextField
                                                                fullWidth
                                                                size="small"
                                                                value={
                                                                    item.description
                                                                }
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "description",
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                placeholder="Item description"
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Select
                                                                fullWidth
                                                                size="small"
                                                                value={
                                                                    item.type
                                                                }
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "type",
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                            >
                                                                <MenuItem value="accommodation">
                                                                    Accommodation
                                                                </MenuItem>
                                                                <MenuItem value="package">
                                                                    Package
                                                                </MenuItem>
                                                                <MenuItem value="addon">
                                                                    Add-on
                                                                </MenuItem>
                                                                <MenuItem value="tax">
                                                                    Tax
                                                                </MenuItem>
                                                                <MenuItem value="discount">
                                                                    Discount
                                                                </MenuItem>
                                                                <MenuItem value="other">
                                                                    Other
                                                                </MenuItem>
                                                            </Select>
                                                        </TableCell>
                                                        <TableCell align="center">
                                                            <TextField
                                                                type="number"
                                                                size="small"
                                                                value={
                                                                    item.quantity
                                                                }
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "quantity",
                                                                        Number(
                                                                            e
                                                                                .target
                                                                                .value
                                                                        )
                                                                    )
                                                                }
                                                                InputProps={{
                                                                    inputProps:
                                                                        {
                                                                            min: 1,
                                                                            step: 1,
                                                                        },
                                                                }}
                                                                sx={{
                                                                    width: 80,
                                                                }}
                                                            />
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            <TextField
                                                                type="number"
                                                                size="small"
                                                                value={
                                                                    item.rate
                                                                }
                                                                onChange={(e) =>
                                                                    handleItemChange(
                                                                        index,
                                                                        "rate",
                                                                        Number(
                                                                            e
                                                                                .target
                                                                                .value
                                                                        )
                                                                    )
                                                                }
                                                                InputProps={{
                                                                    inputProps:
                                                                        {
                                                                            min: 0,
                                                                            step: 0.01,
                                                                        },
                                                                    startAdornment:
                                                                        (
                                                                            <InputAdornment position="start">
                                                                                LKR
                                                                            </InputAdornment>
                                                                        ),
                                                                }}
                                                                sx={{
                                                                    width: 120,
                                                                }}
                                                            />
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            {formatCurrency(
                                                                item.amount
                                                            )}
                                                        </TableCell>
                                                        <TableCell align="center">
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() =>
                                                                    handleRemoveItem(
                                                                        index
                                                                    )
                                                                }
                                                                disabled={
                                                                    invoiceData
                                                                        .items
                                                                        .length ===
                                                                    1
                                                                }
                                                            >
                                                                <Delete />
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>

                                {/* Totals Section */}
                                <Box
                                    sx={{
                                        mt: 3,
                                        ml: "auto",
                                        width: {
                                            xs: "100%",
                                            sm: "50%",
                                            md: "40%",
                                        },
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
                                                fontWeight="bold"
                                            >
                                                {formatCurrency(
                                                    invoiceData.subtotal
                                                )}
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={6}>
                                            <TextField
                                                label="Tax Rate (%)"
                                                type="number"
                                                name="taxRate"
                                                value={invoiceData.taxRate}
                                                onChange={handleChange}
                                                InputProps={{
                                                    inputProps: {
                                                        min: 0,
                                                        max: 100,
                                                        step: 0.1,
                                                    },
                                                }}
                                                size="small"
                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Typography
                                                variant="body1"
                                                align="right"
                                            >
                                                {formatCurrency(
                                                    invoiceData.taxAmount
                                                )}
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={6}>
                                            <TextField
                                                label="Discount"
                                                type="number"
                                                name="discountAmount"
                                                value={
                                                    invoiceData.discountAmount
                                                }
                                                onChange={handleChange}
                                                InputProps={{
                                                    inputProps: {
                                                        min: 0,
                                                        step: 0.01,
                                                    },
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            $
                                                        </InputAdornment>
                                                    ),
                                                }}
                                                size="small"
                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Typography
                                                variant="body1"
                                                align="right"
                                                color="error"
                                            >
                                                -
                                                {formatCurrency(
                                                    invoiceData.discountAmount
                                                )}
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={12}>
                                            <Divider />
                                        </Grid>

                                        <Grid item xs={6}>
                                            <Typography
                                                variant="h6"
                                                align="right"
                                            >
                                                Total:
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Typography
                                                variant="h6"
                                                align="right"
                                                fontWeight="bold"
                                            >
                                                {formatCurrency(
                                                    invoiceData.total
                                                )}
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Notes Card */}
                    <Grid item xs={12}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Notes & Terms
                                </Typography>
                                <Divider sx={{ mb: 2 }} />

                                <TextField
                                    label="Invoice Notes"
                                    name="notes"
                                    value={invoiceData.notes}
                                    onChange={handleChange}
                                    fullWidth
                                    multiline
                                    rows={4}
                                    placeholder="Add notes, payment terms, or other information to appear on the invoice"
                                />
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </form>

            {/* Reservation Search Dialog */}
            <Dialog
                open={reservationDialogOpen}
                onClose={handleCloseReservationDialog}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>Select Reservation</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Search Reservations"
                        fullWidth
                        variant="outlined"
                        value={searchReservation}
                        onChange={(e) => setSearchReservation(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ mb: 2 }}
                    />

                    {isLoadingReservations ? (
                        <Box display="flex" justifyContent="center" py={3}>
                            <CircularProgress />
                        </Box>
                    ) : !reservationsData ||
                      !reservationsData.data ||
                      reservationsData.data.length === 0 ? (
                        <Typography
                            color="text.secondary"
                            align="center"
                            py={3}
                        >
                            No reservations found
                        </Typography>
                    ) : (
                        <TableContainer component={Paper} variant="outlined">
                            <Table>
                                <TableHead>
                                    <TableRow
                                        sx={{
                                            bgcolor:
                                                theme.palette.background.alt,
                                        }}
                                    >
                                        <TableCell>Reservation #</TableCell>
                                        <TableCell>Guest</TableCell>
                                        <TableCell>Dates</TableCell>
                                        <TableCell>Amount</TableCell>
                                        <TableCell>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {reservationsData.data.map(
                                        (reservation) => (
                                            <TableRow
                                                key={reservation._id}
                                                hover
                                            >
                                                <TableCell>
                                                    {
                                                        reservation.reservationNumber
                                                    }
                                                </TableCell>
                                                <TableCell>
                                                    {`${reservation.firstName} ${reservation.lastName}`}
                                                    <Typography
                                                        variant="caption"
                                                        display="block"
                                                    >
                                                        {reservation.email}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    {format(
                                                        new Date(
                                                            reservation.checkInDate
                                                        ),
                                                        "MMM dd, yyyy"
                                                    )}{" "}
                                                    -
                                                    {format(
                                                        new Date(
                                                            reservation.checkOutDate
                                                        ),
                                                        "MMM dd, yyyy"
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {formatCurrency(
                                                        reservation.totalAmount
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        onClick={() =>
                                                            handleSelectReservation(
                                                                reservation
                                                            )
                                                        }
                                                    >
                                                        Select
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseReservationDialog}>
                        Cancel
                    </Button>
                    {selectedReservation && (
                        <Button
                            onClick={handleCreateFromReservation}
                            variant="contained"
                            color="primary"
                            disabled={isCreatingFromReservation}
                        >
                            {isCreatingFromReservation
                                ? "Creating..."
                                : "Create Direct"}
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            {/* Notification Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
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

export default CreateInvoice;

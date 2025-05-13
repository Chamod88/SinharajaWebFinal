import React, { useState, useEffect } from "react";
import {
    Box,
    Button,
    CircularProgress,
    Alert,
    Snackbar,
    useTheme,
} from "@mui/material";
import { Save, ArrowBack } from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import { addDays, differenceInDays } from "date-fns";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
    useCreateInvoiceMutation,
    useCreateInvoiceFromReservationMutation,
    useUpdateInvoiceMutation,
    useGetInvoiceQuery,
    useGetReservationsQuery,
} from "@/state/api";

// Import components
import CustomerDetailsCard from "@/components/invoices/CustomerDetailsCard";
import InvoiceDetailsCard from "@/components/invoices/InvoiceDetailsCard";
import InvoiceItemsCard from "@/components/invoices/InvoiceItemsCard";
import NotesCard from "@/components/invoices/NoteCard";
import ReservationSearchDialog from "@/components/invoices/ReservationSearchDialog";

// Import helper functions
import {
    formatCurrency,
    getPackageName,
    getPackageDetails,
    getAddonDetails,
} from "@/components/invoices/utils/invoiceHelper";

const initialItem = {
    type: "accommodation",
    description: "",
    quantity: 1,
    rate: 0,
    amount: 0,
};

const initialInvoiceData = {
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
};

const CreateInvoice = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { id } = useParams(); // For editing existing invoice
    const isEditMode = Boolean(id);

    // State for invoice form
    const [invoiceData, setInvoiceData] = useState(initialInvoiceData);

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

        // Calculate the nightly rate from the reservation's total amount
        // If we have totalAmount and nights, we can derive the nightly rate
        const totalReservationAmount = reservation.totalAmount || 0;
        const nightlyRate =
            nights > 0 ? Math.round(totalReservationAmount / nights) : 0;

        // Add accommodation item with the calculated rate
        const accommodationItem = {
            type: "accommodation",
            description: `Dome Stay (${nights} nights)`,
            quantity: nights,
            rate: nightlyRate,
            amount: nightlyRate * nights,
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

        // If the reservation includes itemized costs, use those instead
        // This is assuming your reservation object might have a breakdown of costs
        const allItems = reservation.itemizedCosts
            ? reservation.itemizedCosts.map((item) => ({
                  type: item.type || "accommodation",
                  description:
                      item.description || `Villa Stay (${nights} nights)`,
                  quantity: item.quantity || nights,
                  rate: item.rate || item.amount / (item.quantity || 1),
                  amount: item.amount || 0,
              }))
            : [accommodationItem, ...packageItems, ...addonItems];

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
                    color="secondary"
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
                            color="secondary"
                            startIcon={<ArrowBack />}
                            onClick={() => navigate("/invoices")}
                            sx={{ mr: 1 }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            color="secondary"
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

                <CustomerDetailsCard
                    invoiceData={invoiceData}
                    handleChange={handleChange}
                    handleOpenReservationDialog={handleOpenReservationDialog}
                    isEditMode={isEditMode}
                />

                <InvoiceDetailsCard
                    invoiceData={invoiceData}
                    handleChange={handleChange}
                    handleDateChange={handleDateChange}
                />

                <InvoiceItemsCard
                    invoiceData={invoiceData}
                    handleChange={handleChange}
                    handleItemChange={handleItemChange}
                    handleAddItem={handleAddItem}
                    handleRemoveItem={handleRemoveItem}
                    formatCurrency={formatCurrency}
                    theme={theme}
                />

                <NotesCard
                    invoiceData={invoiceData}
                    handleChange={handleChange}
                />

                {/* Bottom buttons */}
                <Box display="flex" justifyContent="flex-end" mt={3} mb={2}>
                    <Button
                        type="submit"
                        variant="contained"
                        color="secondary"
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
            </form>

            <ReservationSearchDialog
                open={reservationDialogOpen}
                onClose={handleCloseReservationDialog}
                searchReservation={searchReservation}
                setSearchReservation={setSearchReservation}
                reservationsData={reservationsData}
                isLoadingReservations={isLoadingReservations}
                selectedReservation={selectedReservation}
                handleSelectReservation={handleSelectReservation}
                handleCreateFromReservation={handleCreateFromReservation}
                isCreatingFromReservation={isCreatingFromReservation}
                formatCurrency={formatCurrency}
                theme={theme}
            />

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

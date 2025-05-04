/* eslint-disable no-unused-vars */
import React, { useState, useCallback, useEffect } from "react";
import {
    Box,
    Button,
    Paper,
    CircularProgress,
    Alert,
    Snackbar,
    useTheme,
    Zoom,
    Tooltip,
    Typography,
} from "@mui/material";
import { addDays } from "date-fns";
import {
    NavigateNext,
    NavigateBefore,
    Restore,
    Save,
    ArrowBack,
} from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import {
    useCreateReservationMutation,
    useUpdateReservationMutation,
    useGetReservationQuery,
    useGetPackagesQuery,
    useGetAddOnsQuery,
} from "@/state/api";
import GuestInformationStep from "@/components/reservation/GuestInformationStep";
import DatesOptionsStep from "@/components/reservation/DateOptionsStep";
import PackagesAddOnsStep from "@/components/reservation/PackageAddOnsStep";
import ConfirmationStep from "@/components/reservation/ConfirmationStep";
import ReservationStepper from "@/components/reservation/ReservationStepper";
import FlexBetween from "@/components/FlexBetween";

const steps = [
    "Guest Information",
    "Dates & Options",
    "Packages & Add-ons",
    "Confirmation",
];

const NewReservation = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { id } = useParams(); // Get ID from URL if present (for editing)
    const isEditMode = Boolean(id);

    const [activeStep, setActiveStep] = useState(0);
    const [createReservation, { isLoading: isCreating }] =
        useCreateReservationMutation();
    const [updateReservation, { isLoading: isUpdating }] =
        useUpdateReservationMutation();

    // Fetch packages and add-ons from API
    const { data: packagesData, isLoading: isLoadingPackages } =
        useGetPackagesQuery({ active: true });
    const { data: addOnsData, isLoading: isLoadingAddOns } = useGetAddOnsQuery({
        active: true,
    });

    // Fetch reservation data if in edit mode
    const {
        data: existingReservation,
        isLoading: isFetching,
        isError,
    } = useGetReservationQuery(id, { skip: !isEditMode });

    const [notification, setNotification] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    const initialFormState = {
        // Guest Information
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        idType: "passport",
        idNumber: "",
        address: "",

        // Dates & Options
        checkInDate: addDays(new Date(), 1),
        checkOutDate: addDays(new Date(), 2),
        checkInTime: "14:00", // Default check-in time
        checkOutTime: "12:00", // Default check-out time
        adults: 1,
        children: 0,
        specialRequests: "",

        // Packages & Add-ons
        packageId: "",
        addOns: [],

        // Payment status
        advancePaymentDone: false,
    };

    const [reservationData, setReservationData] = useState(initialFormState);

    // Populate form with existing data when in edit mode
    useEffect(() => {
        if (isEditMode && existingReservation && existingReservation.data) {
            const res = existingReservation.data;

            // Convert string dates to Date objects
            const checkInDate = new Date(res.checkInDate);
            const checkOutDate = new Date(res.checkOutDate);

            setReservationData({
                // Guest Information
                firstName: res.firstName,
                lastName: res.lastName,
                email: res.email,
                phone: res.phone,
                idType: res.idType || "passport",
                idNumber: res.idNumber || "",
                address: res.address || "",

                // Dates & Options
                checkInDate,
                checkOutDate,
                checkInTime: res.checkInTime || "14:00",
                checkOutTime: res.checkOutTime || "12:00",
                adults: res.adults,
                children: res.children || 0,
                specialRequests: res.specialRequests || "",

                // Packages & Add-ons
                packageId: res.packageId || "",
                addOns: res.addOns || [],

                // Payment status
                advancePaymentDone: res.advancePaymentDone || false,

                // Keep original status for edit mode
                status: res.status,
            });
        }
    }, [isEditMode, existingReservation]);

    // Set default package when packages data loads
    // Modify the useEffect hook in NewReservation.jsx to safely handle potential undefined values

    useEffect(() => {
        if (
            packagesData?.data?.length > 0 &&
            !reservationData.packageId &&
            !isEditMode
        ) {
            // Find the basic package or use the first one - with safer property access
            const basicPackage = packagesData.data.find(
                (pkg) =>
                    pkg._id === "basic" ||
                    (pkg.title && pkg.title.toLowerCase().includes("basic")) || // Check title field
                    (pkg.name && pkg.name.toLowerCase().includes("basic")) // Also check name field
            );

            setReservationData((prev) => ({
                ...prev,
                packageId: basicPackage
                    ? basicPackage._id || basicPackage.packageId // Try both potential ID fields
                    : packagesData.data[0]._id ||
                      packagesData.data[0].packageId,
            }));
        }
    }, [packagesData, reservationData.packageId, isEditMode]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setReservationData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleDateChange = (name) => (newDate) => {
        // Make sure we have a valid date
        if (!newDate || isNaN(new Date(newDate).getTime())) {
            console.warn(`Invalid date provided for ${name}:`, newDate);
            return;
        }

        // Ensure we're working with a Date object
        const dateObj = newDate instanceof Date ? newDate : new Date(newDate);

        setReservationData((prev) => ({
            ...prev,
            [name]: dateObj,
        }));

        // If check-in date changes and is after check-out, update check-out
        // But allow for same-day reservations by not forcing an added day
        if (name === "checkInDate") {
            const currentCheckOut = new Date(reservationData.checkOutDate);
            if (dateObj > currentCheckOut) {
                setReservationData((prev) => ({
                    ...prev,
                    checkOutDate: addDays(dateObj, 1),
                }));
            }
        }
    };

    const handleAddOnToggle = (addonId) => {
        setReservationData((prev) => {
            const current = [...prev.addOns];
            const index = current.indexOf(addonId);

            if (index === -1) {
                current.push(addonId);
            } else {
                current.splice(index, 1);
            }

            return {
                ...prev,
                addOns: current,
            };
        });
    };

    const handleGuestCountChange = (type, action) => {
        setReservationData((prev) => {
            let newCount;

            if (action === "increase") {
                newCount = prev[type] + 1;
            } else {
                newCount = Math.max(type === "adults" ? 1 : 0, prev[type] - 1);
            }

            return {
                ...prev,
                [type]: newCount,
            };
        });
    };

    const handleNext = () => {
        if (activeStep === steps.length - 1) {
            handleSubmit();
        } else {
            setActiveStep((prevActiveStep) => prevActiveStep + 1);
        }
    };

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    const handleClearForm = () => {
        // Show confirmation dialog
        if (
            window.confirm(
                "Are you sure you want to clear the form? All entered data will be lost."
            )
        ) {
            // Reset form but keep default package if available
            const defaultPackageId =
                packagesData?.data?.length > 0
                    ? packagesData.data.find(
                          (pkg) =>
                              pkg.id === "basic" ||
                              pkg.name.toLowerCase().includes("basic")
                      )?.id || packagesData.data[0].id
                    : "";

            setReservationData({
                ...initialFormState,
                packageId: defaultPackageId,
            });
            setActiveStep(0);
            setNotification({
                open: true,
                message: "Form has been cleared",
                severity: "info",
            });
        }
    };

    const handleSubmit = async () => {
        try {
            // Format the data if needed (e.g., date conversion)
            const formattedData = {
                ...reservationData,
                // Convert Date objects to ISO strings if needed
                checkInDate: reservationData.checkInDate instanceof Date
                    ? reservationData.checkInDate.toISOString()
                    : reservationData.checkInDate,
                checkOutDate: reservationData.checkOutDate instanceof Date
                    ? reservationData.checkOutDate.toISOString()
                    : reservationData.checkOutDate,
                // Ensure numeric fields are properly parsed
                adults: parseInt(reservationData.adults) || 1,
                children: parseInt(reservationData.children) || 0,
                nights: parseInt(reservationData.nights) || 0,
                // Ensure addOns is an array
                addOns: Array.isArray(reservationData.addOns)
                    ? reservationData.addOns
                    : reservationData.addOns ? [reservationData.addOns] : [],
                // Ensure boolean values
                advancePaymentDone: Boolean(reservationData.advancePaymentDone),
                // Ensure totalAmount is included - this is crucial
                totalAmount: parseFloat(reservationData.totalAmount) || 0,
                // Include package price and add-on prices
                packagePrice: reservationData.packagePrice || 0,
                addOnPrices: reservationData.addOnPrices || []
            };
        
            console.log("Submitting reservation data:", formattedData);
        
            let response;
            
            if (isEditMode) {
                // Update existing reservation
                response = await updateReservation({
                    id, // Add the ID for the update endpoint
                    ...formattedData,
                }).unwrap();
                
                setNotification({
                    open: true,
                    message: "Reservation updated successfully!",
                    severity: "success",
                });
                
                // Navigate back to reservation details
                setTimeout(() => navigate(`/reservations/${id}`), 1500);
            } else {
                // Create new reservation
                console.log("Creating new reservation with data:", formattedData);
                
                try {
                    // Create new reservation with proper error handling
                    response = await createReservation(formattedData).unwrap();
                    console.log("Reservation created successfully:", response);
                    
                    setNotification({
                        open: true,
                        message: "Reservation created successfully!",
                        severity: "success",
                    });
                    
                    // Reset form after successful submission
                    const defaultPackageId = packagesData?.data?.length > 0
                        ? packagesData.data.find(pkg => 
                            pkg.packageId === "basic" || 
                            (pkg.title && pkg.title.toLowerCase().includes("basic"))
                        )?.packageId || packagesData.data[0].packageId
                        : "";
                    
                    setReservationData({
                        ...initialFormState,
                        packageId: defaultPackageId,
                    });
                    setActiveStep(0);
                    
                } catch (innerError) {
                    console.error("Inner error creating reservation:", innerError);
                    throw innerError; // Re-throw to be caught by outer catch
                }
            }
        } catch (error) {
            console.error("Reservation operation error:", error);
            
            // Enhanced error message handling with better details
            let errorMsg = "";
            
            if (error.data && error.data.errors && Array.isArray(error.data.errors)) {
                // Format validation errors nicely
                errorMsg = `Validation errors: ${error.data.errors
                    .map(e => e.message)
                    .join(", ")}`;
            } else if (error.data && error.data.message) {
                // Use server-provided error message
                errorMsg = error.data.message;
            } else if (error.status === 201) {
                // If status is 201 but reached catch block, it's likely a parsing error
                console.warn("Received 201 success status but caught in error handler");
                
                setNotification({
                    open: true,
                    message: "Reservation may have been created successfully, but there was an issue processing the response.",
                    severity: "warning",
                });
                
                return; // Don't show error notification
            } else {
                // Generic error message
                errorMsg = `Failed to ${isEditMode ? "update" : "create"} reservation: ${error.message || "Unknown error"}`;
            }
            
            setNotification({
                open: true,
                message: errorMsg,
                severity: "error",
            });
        }
    };


    const handleCloseNotification = () => {
        setNotification((prev) => ({
            ...prev,
            open: false,
        }));
    };

    const isStepValid = () => {
        switch (activeStep) {
            case 0: // Guest Information
                return (
                    reservationData.firstName.trim() !== "" &&
                    reservationData.lastName.trim() !== "" &&
                    reservationData.email.trim() !== "" &&
                    reservationData.phone.trim() !== ""
                );
            case 1: // Dates & Options
                return (
                    reservationData.checkInDate &&
                    reservationData.checkOutDate &&
                    reservationData.adults > 0
                );
            case 2: // Packages & Add-ons
                return reservationData.packageId !== ""; // Ensure a package is selected
            case 3: // Confirmation
                return true; // Just review, so always valid
            default:
                return true;
        }
    };

    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <GuestInformationStep
                        reservationData={reservationData}
                        handleChange={handleChange}
                    />
                );
            case 1:
                return (
                    <DatesOptionsStep
                        reservationData={reservationData}
                        handleDateChange={handleDateChange}
                        handleGuestCountChange={handleGuestCountChange}
                        handleChange={handleChange}
                    />
                );
            case 2:
                return (
                    <PackagesAddOnsStep
                        reservationData={reservationData}
                        handleChange={handleChange}
                        handleAddOnToggle={handleAddOnToggle}
                        packages={packagesData?.data || []}
                        addOns={addOnsData?.data || []}
                        isLoading={isLoadingPackages || isLoadingAddOns}
                    />
                );
            case 3:
                return (
                    <ConfirmationStep
                        reservationData={reservationData}
                        setReservationData={setReservationData}
                        packages={packagesData?.data || []}
                        addOns={addOnsData?.data || []}
                        isEditMode={isEditMode}
                    />
                );
            default:
                return "Unknown step";
        }
    };

    // Show loading state while fetching reservation data in edit mode
    if (isEditMode && isFetching) {
        return (
            <Box m="1.5rem 2.5rem">
                <Header
                    title="Edit Reservation"
                    subtitle="Loading reservation details..."
                />
                <Box display="flex" justifyContent="center" my={5}>
                    <CircularProgress />
                </Box>
            </Box>
        );
    }

    // Show loading state while fetching packages and add-ons (on initial load)
    if (
        (isLoadingPackages || isLoadingAddOns) &&
        !packagesData &&
        !addOnsData
    ) {
        return (
            <Box m="1.5rem 2.5rem">
                <Header
                    title={
                        isEditMode
                            ? "Edit Reservation"
                            : "Create New Reservation"
                    }
                    subtitle="Loading required data..."
                />
                <Box display="flex" justifyContent="center" my={5}>
                    <CircularProgress />
                </Box>
            </Box>
        );
    }

    // Show error message if reservation not found in edit mode
    if (isEditMode && isError) {
        return (
            <Box m="1.5rem 2.5rem">
                <Header
                    title="Edit Reservation"
                    subtitle="Error loading reservation"
                />
                <Paper sx={{ p: 3, textAlign: "center", mt: 3 }}>
                    <Typography variant="h6" color="error" gutterBottom>
                        Reservation not found or has been deleted
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate("/all-reservations")}
                        sx={{ mt: 2 }}
                    >
                        Back to Reservations
                    </Button>
                </Paper>
            </Box>
        );
    }

    return (
        <Box m="1.5rem 2.5rem">
            <FlexBetween mb={2}>
                <Header
                    title={
                        isEditMode
                            ? "Edit Reservation"
                            : "Create New Reservation"
                    }
                    subtitle={
                        isEditMode
                            ? `Editing reservation #${existingReservation?.data?.reservationNumber}`
                            : "Book a new stay for your guests"
                    }
                />
                <Box>
                    {isEditMode && (
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBack />}
                            onClick={() => navigate(`/reservations/${id}`)}
                            sx={{ mr: 1 }}
                        >
                            Cancel
                        </Button>
                    )}
                    <Tooltip
                        title="Clear Form"
                        placement="top"
                        TransitionComponent={Zoom}
                    >
                        <Button
                            variant="outlined"
                            color="secondary"
                            onClick={handleClearForm}
                            startIcon={<Restore />}
                            sx={{ mr: 1 }}
                        >
                            Clear Form
                        </Button>
                    </Tooltip>
                </Box>
            </FlexBetween>

            <ReservationStepper
                steps={steps}
                activeStep={activeStep}
                setActiveStep={setActiveStep}
                isStepValid={isStepValid}
            />

            <Paper
                sx={{
                    p: 3,
                    mb: 3,
                    boxShadow: 3,
                    borderRadius: 2,
                    transition: "all 0.3s ease-in-out",
                    "&:hover": {
                        boxShadow: 5,
                    },
                }}
            >
                {getStepContent(activeStep)}
            </Paper>

            <Box
                sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}
            >
                <Button
                    variant={activeStep === 0 ? "outlined" : "contained"}
                    color="secondary"
                    onClick={handleBack}
                    startIcon={<NavigateBefore />}
                    disabled={activeStep === 0}
                    sx={{
                        minWidth: 120,
                        transition: "all 0.2s ease",
                        opacity: activeStep === 0 ? 0.5 : 1,
                    }}
                >
                    Back
                </Button>
                <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleNext}
                    disabled={!isStepValid() || isCreating || isUpdating}
                    endIcon={
                        isCreating || isUpdating ? (
                            <CircularProgress size={20} color="inherit" />
                        ) : activeStep === steps.length - 1 ? (
                            <Save />
                        ) : (
                            <NavigateNext />
                        )
                    }
                    sx={{
                        minWidth: 120,
                        background: theme.palette.secondary[300],
                        "&:hover": {
                            background: theme.palette.secondary[400],
                        },
                    }}
                >
                    {activeStep === steps.length - 1
                        ? isEditMode
                            ? "Update Reservation"
                            : "Create Reservation"
                        : "Next"}
                </Button>
            </Box>

            <Snackbar
                open={notification.open}
                autoHideDuration={6000}
                onClose={handleCloseNotification}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    onClose={handleCloseNotification}
                    severity={notification.severity}
                    variant="filled"
                    elevation={6}
                    sx={{ width: "100%" }}
                >
                    {notification.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default NewReservation;

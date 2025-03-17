/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useCallback } from "react";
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
} from "@mui/material";
import { addDays } from "date-fns";
import {
    NavigateNext,
    NavigateBefore,
    Restore,
    Save,
} from "@mui/icons-material";
import Header from "@/components/Header";
import { useCreateReservationMutation } from "@/state/api";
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
    const [activeStep, setActiveStep] = useState(0);
    const [createReservation, { isLoading }] = useCreateReservationMutation();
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

    // Sample data (would come from API in real implementation)
    const packages = [
        { id: "basic", name: "Basic Package", price: 0 },
        { id: "breakfast", name: "Breakfast Included", price: 25 },
        { id: "halfboard", name: "Half Board", price: 50 },
        { id: "fullboard", name: "Full Board", price: 75 },
        { id: "allInclusive", name: "All Inclusive", price: 100 },
    ];

    const addOns = [
        { id: "airport", name: "Airport Transfer", price: 30 },
        { id: "champagne", name: "Welcome Champagne", price: 40 },
        { id: "spa", name: "Spa Treatment", price: 90 },
        { id: "tour", name: "City Tour", price: 50 },
    ];

    const handleChange = (event) => {
        const { name, value } = event.target;
        setReservationData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleDateChange = (name) => (newDate) => {
        setReservationData((prev) => ({
            ...prev,
            [name]: newDate,
        }));

        // If check-in date changes and is after check-out, update check-out
        if (name === "checkInDate" && newDate > reservationData.checkOutDate) {
            setReservationData((prev) => ({
                ...prev,
                checkOutDate: addDays(newDate, 1),
            }));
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
            setReservationData(initialFormState);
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
            // Submit reservation data to backend
            // The backend will handle all calculations and validations
            const response = await createReservation(reservationData).unwrap();

            setNotification({
                open: true,
                message: "Reservation created successfully!",
                severity: "success",
            });

            // Reset form after successful submission
            setReservationData(initialFormState);
            setActiveStep(0);
        } catch (error) {
            console.error("Reservation creation error:", error);
            setNotification({
                open: true,
                message: error.data?.message || "Failed to create reservation",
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
                return true; // Optional, so always valid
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
                        packages={packages}
                        addOns={addOns}
                    />
                );
            case 3:
                return (
                    <ConfirmationStep
                        reservationData={reservationData}
                        setReservationData={setReservationData}
                        packages={packages}
                        addOns={addOns}
                    />
                );
            default:
                return "Unknown step";
        }
    };

    return (
        <Box m="1.5rem 2.5rem">
            <FlexBetween mb={2}>
                <Header
                    title="Create New Reservation"
                    subtitle="Book a new stay for your guests"
                />
                <Box>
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
                    disabled={!isStepValid() || isLoading}
                    endIcon={
                        isLoading ? (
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
                        ? "Create Reservation"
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

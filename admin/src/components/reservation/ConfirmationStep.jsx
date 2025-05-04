import React, { useState, useEffect } from "react";
import {
    Grid,
    Paper,
    Typography,
    Divider,
    Button,
    Box,
    useTheme,
    Chip,
    FormControlLabel,
    Switch,
    TextField,
    InputAdornment,
} from "@mui/material";
import { format } from "date-fns";
import FlexBetween from "@/components/FlexBetween";

const ConfirmationStep = ({
    reservationData,
    setReservationData,
    packages,
    addOns,
    isEditMode = false,
}) => {
    const theme = useTheme();
    
    // Add state for custom total amount
    const [customTotal, setCustomTotal] = useState(null);
    const [isCustomPrice, setIsCustomPrice] = useState(false);
    const [calculatedTotal, setCalculatedTotal] = useState(0);

    // Calculate nights
    const startDate = new Date(reservationData.checkInDate);
    const endDate = new Date(reservationData.checkOutDate);
    const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));

    // Find selected package details
    const selectedPackage = packages?.find(
        (p) => p._id === reservationData.packageId
    );

    // Find selected add-ons details
    const selectedAddOns = reservationData.addOns
        .map((id) => addOns?.find((a) => a._id === id))
        .filter((addon) => addon); // Filter out any undefined values
    
    // Calculate and update total amount when relevant inputs change
    useEffect(() => {
        // Calculate package cost - using actual package price
        const packagePrice = selectedPackage ? selectedPackage.price * nights : 0;
        
        // Calculate add-ons cost - using actual add-on prices
        const addOnsTotal = selectedAddOns ? selectedAddOns.reduce((total, addon) => {
            return total + (addon.price || 0);
        }, 0) : 0;
        
        // Calculate total
        const total = packagePrice + addOnsTotal;
        setCalculatedTotal(total);
        
        // Update reservation data with calculated total if not using custom price
        if (!isCustomPrice) {
            setReservationData(prev => ({
                ...prev,
                totalAmount: total,
                // Store the package price and add-on prices for backend calculations
                packagePrice: selectedPackage ? selectedPackage.price : 0,
                addOnPrices: selectedAddOns ? selectedAddOns.map(addon => addon.price || 0) : []
            }));
            setCustomTotal(total);
        }
    }, [
        nights,
        selectedPackage,
        selectedAddOns,
        isCustomPrice,
        setReservationData
    ]);
    
    // Handle custom price change
    const handleCustomTotalChange = (e) => {
        const value = parseFloat(e.target.value);
        setCustomTotal(value);
        
        setReservationData(prev => ({
            ...prev,
            totalAmount: value
        }));
    };

    return (
        <Grid container spacing={3}>
            <Grid item xs={12}>
                <Paper
                    elevation={3}
                    sx={{
                        p: 3,
                        bgcolor: theme.palette.background.alt,
                        border: `1px solid ${theme.palette.primary.light}`,
                    }}
                >
                    <Typography variant="h5" gutterBottom>
                        {isEditMode ? "Review Changes" : "Reservation Summary"}
                    </Typography>

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2">Guest</Typography>
                            <Typography variant="body1" fontWeight="bold">
                                {`${reservationData.firstName} ${reservationData.lastName}`}
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2">Contact</Typography>
                            <Typography variant="body1" fontWeight="bold">
                                {reservationData.email}
                            </Typography>
                            <Typography variant="body1">
                                {reservationData.phone}
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider sx={{ my: 1 }} />
                        </Grid>

                        <Grid item xs={12} sm={3}>
                            <Typography variant="body2">
                                Check-in Date
                            </Typography>
                            <Typography variant="body1" fontWeight="bold">
                                {format(
                                    reservationData.checkInDate,
                                    "MMM dd, yyyy"
                                )}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Time: {reservationData.checkInTime || "14:00"}
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                            <Typography variant="body2">
                                Check-out Date
                            </Typography>
                            <Typography variant="body1" fontWeight="bold">
                                {format(
                                    reservationData.checkOutDate,
                                    "MMM dd, yyyy"
                                )}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Time: {reservationData.checkOutTime || "12:00"}
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={2}>
                            <Typography variant="body2">Nights</Typography>
                            <Typography variant="body1" fontWeight="bold">
                                {nights}
                            </Typography>
                        </Grid>

                        <Grid item xs={12} sm={4}>
                            <Typography variant="body2">Guests</Typography>
                            <Typography variant="body1" fontWeight="bold">
                                {reservationData.adults +
                                    reservationData.children}
                                ({reservationData.adults} adults,{" "}
                                {reservationData.children} children)
                            </Typography>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2">Package</Typography>
                            <Typography variant="body1" fontWeight="bold">
                                {selectedPackage
                                    ? selectedPackage.name
                                    : "No package selected"}
                            </Typography>
                            {selectedPackage && selectedPackage.price > 0 && (
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    LKR {selectedPackage.price}/night
                                </Typography>
                            )}
                        </Grid>

                        {reservationData.addOns.length > 0 && (
                            <Grid item xs={12}>
                                <Typography variant="body2">Add-ons</Typography>
                                <Box sx={{ mt: 1 }}>
                                    {selectedAddOns.map((addon) => (
                                        <Chip
                                            key={addon._id}
                                            label={`${addon.name} (+LKR ${addon.price})`}
                                            size="small"
                                            sx={{ mr: 1, mb: 1 }}
                                        />
                                    ))}
                                </Box>
                            </Grid>
                        )}

                        {reservationData.specialRequests && (
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    Special Requests
                                </Typography>
                                <Typography variant="body1">
                                    {reservationData.specialRequests}
                                </Typography>
                            </Grid>
                        )}

                        <Grid item xs={12}>
                            <Divider sx={{ my: 1 }} />
                        </Grid>

                        {/* Price Breakdown Section */}
                        <Grid item xs={12}>
                            <Typography variant="h6" gutterBottom>
                                Price Breakdown
                            </Typography>
                            
                            <Box 
                                mt={2}
                                p={2}
                                bgcolor={theme.palette.background.default}
                                borderRadius={1}
                            >
                                <Grid container spacing={2}>
                                    {selectedPackage && (
                                        <Grid item xs={12} sm={6}>
                                            <Typography variant="subtitle2" color="text.secondary">
                                                Package ({selectedPackage.name}):
                                            </Typography>
                                            <Typography variant="body1" fontWeight="medium">
                                                LKR {selectedPackage.price} × {nights} night{nights !== 1 ? 's' : ''}
                                            </Typography>
                                            <Typography variant="body1" fontWeight="bold" textAlign="right">
                                                LKR {selectedPackage.price * nights}
                                            </Typography>
                                        </Grid>
                                    )}
                                    
                                    {selectedAddOns && selectedAddOns.length > 0 && (
                                        <Grid item xs={12} sm={6}>
                                            <Typography variant="subtitle2" color="text.secondary">
                                                Add-ons:
                                            </Typography>
                                            {selectedAddOns.map(addon => (
                                                <Box key={addon._id} display="flex" justifyContent="space-between">
                                                    <Typography variant="body1">
                                                        {addon.name}
                                                    </Typography>
                                                    <Typography variant="body1" fontWeight="bold">
                                                        LKR {addon.price}
                                                    </Typography>
                                                </Box>
                                            ))}
                                        </Grid>
                                    )}
                                    
                                    <Grid item xs={12}>
                                        <Divider sx={{ my: 1 }} />
                                        <Box display="flex" justifyContent="space-between" alignItems="center">
                                            <Box>
                                                <FormControlLabel
                                                    control={
                                                        <Switch
                                                            checked={isCustomPrice}
                                                            onChange={(e) => setIsCustomPrice(e.target.checked)}
                                                            color="primary"
                                                        />
                                                    }
                                                    label="Custom Price"
                                                />
                                            </Box>
                                            
                                            {isCustomPrice ? (
                                                <TextField
                                                    label="Total Amount"
                                                    type="number"
                                                    value={customTotal || 0}
                                                    onChange={handleCustomTotalChange}
                                                    InputProps={{
                                                        startAdornment: <InputAdornment position="start">LKR</InputAdornment>,
                                                    }}
                                                    sx={{ width: '200px' }}
                                                />
                                            ) : (
                                                <Typography variant="h6" fontWeight="bold" color="primary">
                                                    Total: LKR {calculatedTotal}
                                                </Typography>
                                            )}
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider sx={{ my: 1 }} />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="h6" gutterBottom>
                                Payment Status
                            </Typography>
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    mt: 1,
                                }}
                            >
                                <Button
                                    variant={
                                        reservationData.advancePaymentDone
                                            ? "contained"
                                            : "outlined"
                                    }
                                    color="success"
                                    onClick={() =>
                                        setReservationData((prev) => ({
                                            ...prev,
                                            advancePaymentDone: true,
                                        }))
                                    }
                                    sx={{ mr: 2, flex: 1 }}
                                >
                                    Advance Payment Done
                                </Button>

                                <Button
                                    variant={
                                        !reservationData.advancePaymentDone
                                            ? "contained"
                                            : "outlined"
                                    }
                                    color="warning"
                                    onClick={() =>
                                        setReservationData((prev) => ({
                                            ...prev,
                                            advancePaymentDone: false,
                                        }))
                                    }
                                    sx={{ flex: 1 }}
                                >
                                    Payment Pending
                                </Button>
                            </Box>

                            <Box
                                mt={2}
                                p={2}
                                bgcolor={theme.palette.background.default}
                                borderRadius={1}
                            >
                                {isEditMode && reservationData.status ? (
                                    <FlexBetween>
                                        <Typography
                                            variant="body2"
                                            fontWeight="medium"
                                        >
                                            Current Status:
                                        </Typography>
                                        <Chip
                                            label={reservationData.status}
                                            color={
                                                reservationData.status ===
                                                "confirmed"
                                                    ? "success"
                                                    : reservationData.status ===
                                                      "checkedIn"
                                                    ? "primary"
                                                    : reservationData.status ===
                                                      "checkedOut"
                                                    ? "info"
                                                    : reservationData.status ===
                                                      "cancelled"
                                                    ? "error"
                                                    : "warning"
                                            }
                                            size="small"
                                            sx={{ textTransform: "capitalize" }}
                                        />
                                    </FlexBetween>
                                ) : (
                                    <Typography
                                        variant="body2"
                                        fontWeight="medium"
                                    >
                                        Reservation Status:{" "}
                                        <span
                                            style={{
                                                color: reservationData.advancePaymentDone
                                                    ? "green"
                                                    : "orange",
                                                fontWeight: "bold",
                                            }}
                                        >
                                            {reservationData.advancePaymentDone
                                                ? "CONFIRMED"
                                                : "PENDING"}
                                        </span>
                                    </Typography>
                                )}

                                {isEditMode ? (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        mt={1}
                                    >
                                        {reservationData.advancePaymentDone
                                            ? "Payment status will be marked as paid in this reservation."
                                            : "Payment status will be marked as pending in this reservation."}
                                        {reservationData.status === "pending" &&
                                            reservationData.advancePaymentDone &&
                                            " Status will be updated to CONFIRMED automatically."}
                                    </Typography>
                                ) : (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        mt={1}
                                    >
                                        {reservationData.advancePaymentDone
                                            ? "This reservation will be created with CONFIRMED status as advance payment is done."
                                            : "This reservation will be created with PENDING status. Status will change to CONFIRMED once payment is received."}
                                    </Typography>
                                )}
                            </Box>

                            {isEditMode && (
                                <Box
                                    mt={2}
                                    p={2}
                                    bgcolor={theme.palette.background.default}
                                    borderRadius={1}
                                >
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        <strong>Note:</strong> Updating this
                                        reservation may impact existing
                                        confirmations and schedules.
                                        {reservationData.status ===
                                            "checkedIn" &&
                                            " This reservation is currently checked in. Modifying key details is not recommended."}
                                        {reservationData.status ===
                                            "cancelled" &&
                                            " This reservation is currently cancelled. Modifying it will not automatically reactivate it."}
                                    </Typography>
                                </Box>
                            )}
                        </Grid>

                        <Grid item xs={12}>
                            <Divider sx={{ my: 1 }} />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="body2" color="text.secondary">
                                * The total amount is calculated based on your selection of
                                package, add-ons, and number of nights.
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                * Please review all the information before
                                proceeding to {isEditMode ? "update" : "create"}{" "}
                                the reservation.
                            </Typography>
                        </Grid>
                    </Grid>
                </Paper>
            </Grid>
        </Grid>
    );
};

export default ConfirmationStep;
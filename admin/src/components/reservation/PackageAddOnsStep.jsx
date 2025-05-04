import React from "react";
import {
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Divider,
    Paper,
    useTheme,
    CircularProgress,
    Box,
    Skeleton,
} from "@mui/material";

const PackagesAddOnsStep = ({
    reservationData,
    handleChange,
    handleAddOnToggle,
    packages,
    addOns,
    isLoading,
}) => {
    const theme = useTheme();

    // Show loading state while fetching data
    if (isLoading) {
        return (
            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                        Package Selection
                    </Typography>
                    <Skeleton variant="rectangular" height={56} width="100%" />
                </Grid>

                <Grid item xs={12}>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" gutterBottom>
                        Add-Ons
                    </Typography>
                    <Grid container spacing={2}>
                        {[1, 2, 3, 4].map((i) => (
                            <Grid item xs={12} sm={6} md={3} key={i}>
                                <Skeleton
                                    variant="rectangular"
                                    height={80}
                                    width="100%"
                                />
                            </Grid>
                        ))}
                    </Grid>
                </Grid>
            </Grid>
        );
    }

    // Check if we have packages and add-ons data
    const hasPackages = Array.isArray(packages) && packages.length > 0;
    const hasAddOns = Array.isArray(addOns) && addOns.length > 0;

    // Handle case when no data is available
    if (!hasPackages && !hasAddOns) {
        return (
            <Box textAlign="center" py={4}>
                <Typography variant="body1" color="text.secondary">
                    No packages or add-ons are currently available. Please
                    contact an administrator.
                </Typography>
            </Box>
        );
    }

    // Modified handlePackageChange to specifically handle package price data
    const handlePackageChange = (e) => {
        const packageId = e.target.value;
        const selectedPkg = packages.find(pkg => pkg._id === packageId);
        
        // Update with package ID and also store the package price
        handleChange({
            target: {
                name: 'packageId',
                value: packageId
            }
        });
        
        // Update packagePrice in the reservationData
        if (selectedPkg) {
            handleChange({
                target: {
                    name: 'packagePrice',
                    value: selectedPkg.price || 0
                }
            });
        }
    };

    return (
        <Grid container spacing={3}>
            <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                    Package Selection
                </Typography>
            </Grid>

            <Grid item xs={12}>
                <FormControl fullWidth>
                    <InputLabel>Package</InputLabel>
                    <Select
                        name="packageId"
                        value={reservationData.packageId}
                        label="Package"
                        onChange={handlePackageChange}
                    >
                        {hasPackages ? (
                            packages.map((pkg) => (
                                <MenuItem 
                                    key={pkg._id} 
                                    value={pkg._id}
                                    data-price={pkg.price}
                                >
                                    {pkg.name}{" "}
                                    {pkg.price > 0
                                        ? `(+LKR ${pkg.price}/night)`
                                        : ""}
                                </MenuItem>
                            ))
                        ) : (
                            <MenuItem value="">No packages available</MenuItem>
                        )}
                    </Select>
                </FormControl>
            </Grid>

            <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>
                    Add-Ons
                </Typography>
            </Grid>

            <Grid item xs={12}>
                {hasAddOns ? (
                    <Grid container spacing={2}>
                        {addOns.map((addon) => (
                            <Grid item xs={12} sm={6} md={3} key={addon._id}>
                                <Paper
                                    elevation={
                                        reservationData.addOns.includes(
                                            addon._id
                                        )
                                            ? 8
                                            : 1
                                    }
                                    sx={{
                                        p: 2,
                                        cursor: "pointer",
                                        borderColor:
                                            reservationData.addOns.includes(
                                                addon._id
                                            )
                                                ? theme.palette.primary.main
                                                : "transparent",
                                        borderWidth: "2px",
                                        borderStyle: "solid",
                                        bgcolor:
                                            reservationData.addOns.includes(
                                                addon._id
                                            )
                                                ? `${theme.palette.primary.light}10`
                                                : "background.paper",
                                    }}
                                    onClick={() => {
                                        // Toggle the add-on selection
                                        handleAddOnToggle(addon._id);
                                        
                                        // Update the addOnPrices array
                                        const updatedAddOns = reservationData.addOns.includes(addon._id)
                                            ? reservationData.addOns.filter(id => id !== addon._id)
                                            : [...reservationData.addOns, addon._id];
                                            
                                        const updatedAddOnPrices = updatedAddOns
                                            .map(id => {
                                                const selectedAddon = addOns.find(a => a._id === id);
                                                return selectedAddon ? selectedAddon.price : 0;
                                            });
                                            
                                        // Update addOnPrices in reservation data
                                        handleChange({
                                            target: {
                                                name: 'addOnPrices',
                                                value: updatedAddOnPrices
                                            }
                                        });
                                    }}
                                >
                                    <Typography variant="subtitle1">
                                        {addon.name}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        +LKR {addon.price}
                                    </Typography>
                                    {addon.description && (
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            sx={{ mt: 1, display: "block" }}
                                        >
                                            {addon.description}
                                        </Typography>
                                    )}
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                ) : (
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        textAlign="center"
                    >
                        No add-ons available at this time.
                    </Typography>
                )}
            </Grid>
        </Grid>
    );
};

export default PackagesAddOnsStep;
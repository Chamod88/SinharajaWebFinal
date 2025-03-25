import React, { useState } from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    CardMedia,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Divider,
    FormControlLabel,
    Grid,
    IconButton,
    Menu,
    MenuItem,
    Paper,
    Switch,
    Snackbar,
    Alert,
    Typography,
    useTheme,
} from "@mui/material";
import {
    Add,
    Delete,
    Edit,
    MoreVert,
    CheckCircle,
    Cancel,
    Star,
    StarBorder,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
    useGetPackagesQuery,
    useDeletePackageMutation,
    useTogglePackageStatusMutation,
} from "@/state/api"; // Update this import to match your API setup

const PackageList = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    // Filter state
    const [showInactive, setShowInactive] = useState(false);

    // Menu state
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedPackage, setSelectedPackage] = useState(null);

    // Dialog state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    // Notification state
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // Fetch packages data
    const { data, isLoading, refetch } = useGetPackagesQuery({
        active: showInactive ? undefined : true,
    });

    // API mutations
    const [deletePackage, { isLoading: isDeleting }] =
        useDeletePackageMutation();
    const [togglePackageStatus, { isLoading: isToggling }] =
        useTogglePackageStatusMutation();

    // Handle menu open
    const handleMenuOpen = (event, packageItem) => {
        setAnchorEl(event.currentTarget);
        setSelectedPackage(packageItem);
    };

    // Handle menu close
    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    // Handle edit package
    const handleEditPackage = () => {
        if (selectedPackage) {
            navigate(`/edit-package/${selectedPackage._id}`);
        }
        handleMenuClose();
    };

    // Handle delete dialog open
    const handleDeleteDialogOpen = () => {
        setDeleteDialogOpen(true);
        handleMenuClose();
    };

    // Handle delete dialog close
    const handleDeleteDialogClose = () => {
        setDeleteDialogOpen(false);
    };

    // Handle delete package
    const handleDeletePackage = async () => {
        if (selectedPackage) {
            try {
                await deletePackage(selectedPackage._id).unwrap();
                setSnackbar({
                    open: true,
                    message: "Package deleted successfully",
                    severity: "success",
                });
                handleDeleteDialogClose();
                refetch();
            } catch (error) {
                setSnackbar({
                    open: true,
                    message: error.data?.message || "Failed to delete package",
                    severity: "error",
                });
                handleDeleteDialogClose();
            }
        }
    };

    // Handle toggle package status
    const handleToggleStatus = async (packageId) => {
        try {
            await togglePackageStatus(packageId).unwrap();
            setSnackbar({
                open: true,
                message: "Package status updated successfully",
                severity: "success",
            });
            refetch();
        } catch (error) {
            setSnackbar({
                open: true,
                message:
                    error.data?.message || "Failed to update package status",
                severity: "error",
            });
        }
    };

    // Handle create new package
    const handleCreatePackage = () => {
        navigate("/new-package");
    };

    // Handle snackbar close
    const handleSnackbarClose = () => {
        setSnackbar({
            ...snackbar,
            open: false,
        });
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
                <Header
                    title="Packages"
                    subtitle="Manage your accommodation packages"
                />
                <Box>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={showInactive}
                                onChange={(e) =>
                                    setShowInactive(e.target.checked)
                                }
                                color="primary"
                            />
                        }
                        label="Show Inactive"
                        sx={{ mr: 2 }}
                    />
                    <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<Add />}
                        onClick={handleCreatePackage}
                    >
                        Add Package
                    </Button>
                </Box>
            </FlexBetween>

            {/* Packages Grid */}
            {isLoading ? (
                <Box display="flex" justifyContent="center" my={5}>
                    <CircularProgress />
                </Box>
            ) : !data || !data.data || data.data.length === 0 ? (
                <Paper sx={{ p: 3, textAlign: "center" }}>
                    <Typography variant="h6" color="textSecondary" gutterBottom>
                        No packages found
                    </Typography>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<Add />}
                        onClick={handleCreatePackage}
                        sx={{ mt: 2 }}
                    >
                        Add Your First Package
                    </Button>
                </Paper>
            ) : (
                <Grid container spacing={3}>
                    {data.data.map((packageItem) => (
                        <Grid item xs={12} sm={6} md={4} key={packageItem._id}>
                            <Card
                                sx={{
                                    height: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    position: "relative",
                                    opacity: packageItem.isActive ? 1 : 0.7,
                                }}
                            >
                                {/* Status Indicator */}
                                <Box
                                    sx={{
                                        position: "absolute",
                                        top: 8,
                                        left: 8,
                                        zIndex: 1,
                                    }}
                                >
                                    <Chip
                                        label={
                                            packageItem.isActive
                                                ? "Active"
                                                : "Inactive"
                                        }
                                        color={
                                            packageItem.isActive
                                                ? "success"
                                                : "default"
                                        }
                                        size="small"
                                        sx={{ mr: 1 }}
                                    />
                                    {packageItem.isPopular && (
                                        <Chip
                                            icon={<Star fontSize="small" />}
                                            label="Popular"
                                            color="warning"
                                            size="small"
                                        />
                                    )}
                                </Box>

                                {/* Menu Button */}
                                <IconButton
                                    sx={{
                                        position: "absolute",
                                        top: 8,
                                        right: 8,
                                        zIndex: 1,
                                        color: "white",
                                        bgcolor: "rgba(0,0,0,0.2)",
                                        "&:hover": {
                                            bgcolor: "rgba(0,0,0,0.4)",
                                        },
                                    }}
                                    onClick={(e) =>
                                        handleMenuOpen(e, packageItem)
                                    }
                                >
                                    <MoreVert />
                                </IconButton>

                                {/* Package Image */}
                                <CardMedia
                                    component="img"
                                    height="140"
                                    image={
                                        packageItem.imageUrl ||
                                        "https://source.unsplash.com/random?villa"
                                    }
                                    alt={packageItem.title}
                                />

                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Typography
                                        gutterBottom
                                        variant="h5"
                                        component="div"
                                        fontWeight="bold"
                                    >
                                        {packageItem.title}
                                    </Typography>

                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "baseline",
                                            mb: 2,
                                        }}
                                    >
                                        <Typography
                                            variant="h6"
                                            color="primary"
                                            component="span"
                                            fontWeight="bold"
                                        >
                                            {formatCurrency(packageItem.price)}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            component="span"
                                            sx={{ ml: 0.5 }}
                                        >
                                            /
                                            {packageItem.priceType ===
                                            "perNight"
                                                ? "night"
                                                : packageItem.priceType ===
                                                  "perStay"
                                                ? "stay"
                                                : "person"}
                                        </Typography>
                                    </Box>

                                    {packageItem.description && (
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{
                                                mb: 2,
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                display: "-webkit-box",
                                                WebkitLineClamp: 3,
                                                WebkitBoxOrient: "vertical",
                                            }}
                                        >
                                            {packageItem.description}
                                        </Typography>
                                    )}

                                    <Divider sx={{ my: 1.5 }} />

                                    <Typography
                                        variant="subtitle2"
                                        gutterBottom
                                    >
                                        Includes:
                                    </Typography>

                                    {packageItem.includes &&
                                    packageItem.includes.length > 0 ? (
                                        <Box sx={{ mt: 1 }}>
                                            {packageItem.includes.map(
                                                (item, index) => (
                                                    <Chip
                                                        key={index}
                                                        label={item}
                                                        size="small"
                                                        sx={{
                                                            mr: 0.5,
                                                            mb: 0.5,
                                                        }}
                                                    />
                                                )
                                            )}
                                        </Box>
                                    ) : (
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            No inclusions specified
                                        </Typography>
                                    )}
                                </CardContent>

                                <Divider />

                                <Box
                                    sx={{
                                        p: 2,
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                    }}
                                >
                                    <Button
                                        size="small"
                                        startIcon={<Edit />}
                                        onClick={() => {
                                            setSelectedPackage(packageItem);
                                            handleEditPackage();
                                        }}
                                    >
                                        Edit
                                    </Button>

                                    <Button
                                        size="small"
                                        color={
                                            packageItem.isActive
                                                ? "error"
                                                : "success"
                                        }
                                        startIcon={
                                            packageItem.isActive ? (
                                                <Cancel />
                                            ) : (
                                                <CheckCircle />
                                            )
                                        }
                                        onClick={() =>
                                            handleToggleStatus(packageItem._id)
                                        }
                                        disabled={isToggling}
                                    >
                                        {packageItem.isActive
                                            ? "Deactivate"
                                            : "Activate"}
                                    </Button>
                                </Box>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* Actions Menu */}
            <Menu
                id="package-menu"
                anchorEl={anchorEl}
                keepMounted
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
            >
                <MenuItem onClick={handleEditPackage}>
                    <Edit fontSize="small" sx={{ mr: 1 }} />
                    Edit Package
                </MenuItem>
                <MenuItem
                    onClick={() => handleToggleStatus(selectedPackage?._id)}
                >
                    {selectedPackage?.isActive ? (
                        <>
                            <Cancel
                                fontSize="small"
                                sx={{ mr: 1, color: theme.palette.error.main }}
                            />
                            Deactivate
                        </>
                    ) : (
                        <>
                            <CheckCircle
                                fontSize="small"
                                sx={{
                                    mr: 1,
                                    color: theme.palette.success.main,
                                }}
                            />
                            Activate
                        </>
                    )}
                </MenuItem>
                <Divider />
                <MenuItem
                    onClick={handleDeleteDialogOpen}
                    sx={{ color: theme.palette.error.main }}
                >
                    <Delete fontSize="small" sx={{ mr: 1 }} />
                    Delete
                </MenuItem>
            </Menu>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={handleDeleteDialogClose}>
                <DialogTitle>Delete Package</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete the package "
                        {selectedPackage?.title}"? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleDeleteDialogClose} color="primary">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeletePackage}
                        color="error"
                        variant="contained"
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Notification Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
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

export default PackageList;

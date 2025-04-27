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
    FormControlLabel,
    Grid,
    IconButton,
    Paper,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Snackbar,
    Alert,
    Typography,
    useTheme,
} from "@mui/material";
import {
    Add,
    Delete,
    Edit,
    CheckCircle,
    Cancel,
    Save,
} from "@mui/icons-material";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
    useGetAddOnsQuery,
    useCreateAddOnMutation,
    useUpdateAddOnMutation,
    useDeleteAddOnMutation,
    useToggleAddOnStatusMutation,
} from "@/state/api";

const AddOnList = () => {
    const theme = useTheme();

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        price: "",
    });

    // Form errors
    const [errors, setErrors] = useState({});

    // Dialog states
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editingAddOn, setEditingAddOn] = useState(null);

    // Filter state
    const [showInactive, setShowInactive] = useState(false);

    // Notification state
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // API hooks
    const { data, isLoading, refetch } = useGetAddOnsQuery({
        active: showInactive ? undefined : true,
    });

    const [createAddOn, { isLoading: isCreating }] = useCreateAddOnMutation();
    const [updateAddOn, { isLoading: isUpdating }] = useUpdateAddOnMutation();
    const [deleteAddOn, { isLoading: isDeleting }] = useDeleteAddOnMutation();
    const [toggleAddOnStatus, { isLoading: isToggling }] =
        useToggleAddOnStatusMutation();

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]:
                name === "price"
                    ? value === ""
                        ? ""
                        : parseFloat(value)
                    : value,
        });

        // Clear error for the field
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: null,
            });
        }
    };

    // Validate form
    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = "Name is required";
        }

        if (formData.price === "" || isNaN(formData.price)) {
            newErrors.price = "Price is required and must be a number";
        } else if (formData.price < 0) {
            newErrors.price = "Price cannot be negative";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Open add dialog
    const handleOpenAddDialog = () => {
        setFormData({
            name: "",
            price: "",
        });
        setErrors({});
        setAddDialogOpen(true);
    };

    // Close add dialog
    const handleCloseAddDialog = () => {
        setAddDialogOpen(false);
    };

    // Open edit dialog
    const handleOpenEditDialog = (addon) => {
        setEditingAddOn(addon);
        setFormData({
            name: addon.name,
            price: addon.price,
        });
        setErrors({});
        setEditDialogOpen(true);
    };

    // Close edit dialog
    const handleCloseEditDialog = () => {
        setEditDialogOpen(false);
        setEditingAddOn(null);
    };

    // Open delete dialog
    const handleOpenDeleteDialog = (addon) => {
        setEditingAddOn(addon);
        setDeleteDialogOpen(true);
    };

    // Close delete dialog
    const handleCloseDeleteDialog = () => {
        setDeleteDialogOpen(false);
        setEditingAddOn(null);
    };

    // Handle add add-on
    const handleAddAddOn = async () => {
        if (!validateForm()) return;

        try {
            await createAddOn({
                name: formData.name,
                price: formData.price,
            }).unwrap();

            setSnackbar({
                open: true,
                message: "Add-on created successfully",
                severity: "success",
            });

            handleCloseAddDialog();
            refetch();
        } catch (error) {
            console.error("Error creating add-on:", error);
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to create add-on",
                severity: "error",
            });
        }
    };

    // Handle edit add-on
    const handleEditAddOn = async () => {
        if (!validateForm() || !editingAddOn) return;

        try {
            await updateAddOn({
                id: editingAddOn._id,
                name: formData.name,
                price: formData.price,
            }).unwrap();

            setSnackbar({
                open: true,
                message: "Add-on updated successfully",
                severity: "success",
            });

            handleCloseEditDialog();
            refetch();
        } catch (error) {
            console.error("Error updating add-on:", error);
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to update add-on",
                severity: "error",
            });
        }
    };

    // Handle delete add-on
    const handleDeleteAddOn = async () => {
        if (!editingAddOn) return;

        try {
            await deleteAddOn(editingAddOn._id).unwrap();

            setSnackbar({
                open: true,
                message: "Add-on deleted successfully",
                severity: "success",
            });

            handleCloseDeleteDialog();
            refetch();
        } catch (error) {
            console.error("Error deleting add-on:", error);
            setSnackbar({
                open: true,
                message: error.data?.message || "Failed to delete add-on",
                severity: "error",
            });
        }
    };

    // Handle toggle add-on status
    const handleToggleStatus = async (id) => {
        try {
            await toggleAddOnStatus(id).unwrap();

            setSnackbar({
                open: true,
                message: "Add-on status updated successfully",
                severity: "success",
            });

            refetch();
        } catch (error) {
            console.error("Error toggling add-on status:", error);
            setSnackbar({
                open: true,
                message:
                    error.data?.message || "Failed to update add-on status",
                severity: "error",
            });
        }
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
        return new Intl.NumberFormat("en-LK", {
            style: "currency",
            currency: "LKR",
        }).format(amount);
    };

    return (
        <Box m="1.5rem 2.5rem">
            <FlexBetween mb={2}>
                <Header
                    title="Add-Ons"
                    subtitle="Manage your add-on services"
                />
                <Box>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={showInactive}
                                onChange={(e) =>
                                    setShowInactive(e.target.checked)
                                }
                                color="secondary"
                            />
                        }
                        label="Show Inactive"
                        sx={{ mr: 2 }}
                    />
                    <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<Add />}
                        onClick={handleOpenAddDialog}
                        sx={{
                            backgroundColor: theme.palette.secondary.main,
                            color:
                                theme.palette.mode === "dark"
                                    ? theme.palette.grey[0]
                                    : theme.palette.grey[900],
                            "&:hover": {
                                backgroundColor: theme.palette.secondary[400],
                            },
                        }}
                    >
                        Add Service
                    </Button>
                </Box>
            </FlexBetween>

            <Card>
                <CardContent>
                    {isLoading ? (
                        <Box
                            display="flex"
                            justifyContent="center"
                            alignItems="center"
                            minHeight="200px"
                        >
                            <CircularProgress color="secondary" />
                        </Box>
                    ) : !data || !data.data || data.data.length === 0 ? (
                        <Paper
                            sx={{
                                p: 3,
                                textAlign: "center",
                                bgcolor: theme.palette.background.alt,
                            }}
                        >
                            <Typography
                                variant="h6"
                                color="textSecondary"
                                gutterBottom
                            >
                                No add-ons found
                            </Typography>
                            <Button
                                variant="outlined"
                                color="secondary"
                                startIcon={<Add />}
                                onClick={handleOpenAddDialog}
                                sx={{ mt: 2 }}
                            >
                                Add Your First Service
                            </Button>
                        </Paper>
                    ) : (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Service Name</TableCell>
                                        <TableCell align="right">
                                            Price
                                        </TableCell>
                                        <TableCell align="center">
                                            Status
                                        </TableCell>
                                        <TableCell align="right">
                                            Actions
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {data.data.map((addon) => (
                                        <TableRow key={addon._id} hover>
                                            <TableCell
                                                component="th"
                                                scope="row"
                                            >
                                                <Typography
                                                    variant="body1"
                                                    fontWeight="medium"
                                                >
                                                    {addon.name}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Typography
                                                    variant="body1"
                                                    fontWeight="bold"
                                                    color="secondary"
                                                >
                                                    {formatCurrency(
                                                        addon.price
                                                    )}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="center">
                                                {addon.isActive ? (
                                                    <Chip
                                                        icon={
                                                            <CheckCircle fontSize="small" />
                                                        }
                                                        label="Active"
                                                        color="success"
                                                        size="small"
                                                    />
                                                ) : (
                                                    <Chip
                                                        icon={
                                                            <Cancel fontSize="small" />
                                                        }
                                                        label="Inactive"
                                                        size="small"
                                                    />
                                                )}
                                            </TableCell>
                                            <TableCell align="right">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() =>
                                                        handleOpenEditDialog(
                                                            addon
                                                        )
                                                    }
                                                    size="small"
                                                    sx={{ mr: 0.5 }}
                                                >
                                                    <Edit fontSize="small" />
                                                </IconButton>
                                                <IconButton
                                                    color={
                                                        addon.isActive
                                                            ? "error"
                                                            : "success"
                                                    }
                                                    onClick={() =>
                                                        handleToggleStatus(
                                                            addon._id
                                                        )
                                                    }
                                                    size="small"
                                                    sx={{ mr: 0.5 }}
                                                    disabled={isToggling}
                                                >
                                                    {addon.isActive ? (
                                                        <Cancel fontSize="small" />
                                                    ) : (
                                                        <CheckCircle fontSize="small" />
                                                    )}
                                                </IconButton>
                                                <IconButton
                                                    color="error"
                                                    onClick={() =>
                                                        handleOpenDeleteDialog(
                                                            addon
                                                        )
                                                    }
                                                    size="small"
                                                >
                                                    <Delete fontSize="small" />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </CardContent>
            </Card>

            {/* Add Dialog */}
            <Dialog
                open={addDialogOpen}
                onClose={handleCloseAddDialog}
                PaperProps={{
                    sx: {
                        width: "400px",
                        maxWidth: "90vw",
                        bgcolor: theme.palette.background.alt,
                    },
                }}
            >
                <DialogTitle>Add New Service</DialogTitle>
                <DialogContent>
                    <Box component="form" sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Service Name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            margin="dense"
                            required
                            error={Boolean(errors.name)}
                            helperText={errors.name}
                            sx={{
                                mb: 2,
                                "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                                    {
                                        borderColor:
                                            theme.palette.secondary.main,
                                        borderWidth: 2,
                                    },
                            }}
                        />
                        <TextField
                            fullWidth
                            label="Price"
                            name="price"
                            type="number"
                            value={formData.price}
                            onChange={handleChange}
                            margin="dense"
                            required
                            error={Boolean(errors.price)}
                            helperText={errors.price}
                            inputProps={{
                                min: 0,
                                step: 0.01,
                                style: {
                                    "-webkit-appearance": "none",
                                    "-moz-appearance": "textfield",
                                },
                            }}
                            sx={{
                                "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
                                    {
                                        "-webkit-appearance": "none",
                                        margin: 0,
                                    },
                                "& input[type=number]": {
                                    "-moz-appearance": "textfield",
                                },
                                "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                                    {
                                        borderColor:
                                            theme.palette.secondary.main,
                                        borderWidth: 2,
                                    },
                            }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={handleCloseAddDialog} color="inherit">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleAddAddOn}
                        color="secondary"
                        variant="contained"
                        startIcon={
                            isCreating ? (
                                <CircularProgress size={20} />
                            ) : (
                                <Save />
                            )
                        }
                        disabled={isCreating}
                        sx={{
                            backgroundColor: theme.palette.secondary.main,
                            color:
                                theme.palette.mode === "dark"
                                    ? theme.palette.grey[0]
                                    : theme.palette.grey[900],
                            "&:hover": {
                                backgroundColor: theme.palette.secondary[400],
                            },
                        }}
                    >
                        {isCreating ? "Saving..." : "Save"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog
                open={editDialogOpen}
                onClose={handleCloseEditDialog}
                PaperProps={{
                    sx: {
                        width: "400px",
                        maxWidth: "90vw",
                        bgcolor: theme.palette.background.alt,
                    },
                }}
            >
                <DialogTitle>Edit Service</DialogTitle>
                <DialogContent>
                    <Box component="form" sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Service Name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            margin="dense"
                            required
                            error={Boolean(errors.name)}
                            helperText={errors.name}
                            sx={{
                                mb: 2,
                                "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                                    {
                                        borderColor:
                                            theme.palette.secondary.main,
                                        borderWidth: 2,
                                    },
                            }}
                        />
                        <TextField
                            fullWidth
                            label="Price"
                            name="price"
                            type="number"
                            value={formData.price}
                            onChange={handleChange}
                            margin="dense"
                            required
                            error={Boolean(errors.price)}
                            helperText={errors.price}
                            inputProps={{
                                min: 0,
                                step: 0.01,
                                style: {
                                    "-webkit-appearance": "none",
                                    "-moz-appearance": "textfield",
                                },
                            }}
                            sx={{
                                "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
                                    {
                                        "-webkit-appearance": "none",
                                        margin: 0,
                                    },
                                "& input[type=number]": {
                                    "-moz-appearance": "textfield",
                                },
                                "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                                    {
                                        borderColor:
                                            theme.palette.secondary.main,
                                        borderWidth: 2,
                                    },
                            }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={handleCloseEditDialog} color="inherit">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleEditAddOn}
                        color="secondary"
                        variant="contained"
                        startIcon={
                            isUpdating ? (
                                <CircularProgress size={20} />
                            ) : (
                                <Save />
                            )
                        }
                        disabled={isUpdating}
                        sx={{
                            backgroundColor: theme.palette.secondary.main,
                            color:
                                theme.palette.mode === "dark"
                                    ? theme.palette.grey[0]
                                    : theme.palette.grey[900],
                            "&:hover": {
                                backgroundColor: theme.palette.secondary[400],
                            },
                        }}
                    >
                        {isUpdating ? "Saving..." : "Save"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onClose={handleCloseDeleteDialog}
                PaperProps={{
                    sx: {
                        bgcolor: theme.palette.background.alt,
                    },
                }}
            >
                <DialogTitle>Delete Service</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete the service "
                        {editingAddOn?.name}"? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={handleCloseDeleteDialog} color="inherit">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteAddOn}
                        color="error"
                        variant="contained"
                        startIcon={
                            isDeleting ? (
                                <CircularProgress size={20} />
                            ) : (
                                <Delete />
                            )
                        }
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

export default AddOnList;

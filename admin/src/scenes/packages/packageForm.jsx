import React, { useState, useEffect } from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    TextField,
    FormControl,
    FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Switch,
    Typography,
    IconButton,
    Divider,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Alert,
    Snackbar,
    useTheme,
} from "@mui/material";
import { Add, Delete, ArrowBack, Save, CloudUpload } from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
    useCreatePackageMutation,
    useUpdatePackageMutation,
    useGetPackageQuery,
} from "@/state/api";

const PackageForm = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { id } = useParams(); // For edit mode
    const isEditMode = Boolean(id);

    // Form state
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        price: 0,
        priceType: "perNight",
        includes: [],
        imageUrl: "",
        isActive: true,
        isPopular: false,
    });

    // Image upload state
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [isUploading, setIsUploading] = useState(false);

    // New inclusion state
    const [newInclusion, setNewInclusion] = useState("");

    // Validation state
    const [errors, setErrors] = useState({});

    // Notification state
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // API hooks
    const [createPackage, { isLoading: isCreating }] =
        useCreatePackageMutation();
    const [updatePackage, { isLoading: isUpdating }] =
        useUpdatePackageMutation();
    const {
        data: packageData,
        isLoading: isFetching,
        error: fetchError,
    } = useGetPackageQuery(id, { skip: !isEditMode });

    // Load package data when in edit mode
    useEffect(() => {
        if (isEditMode && packageData && packageData.data) {
            setFormData({
                title: packageData.data.title || "",
                description: packageData.data.description || "",
                price: packageData.data.price || 0,
                priceType: packageData.data.priceType || "perNight",
                includes: packageData.data.includes || [],
                imageUrl: packageData.data.imageUrl || "",
                isActive:
                    packageData.data.isActive !== undefined
                        ? packageData.data.isActive
                        : true,
                isPopular: packageData.data.isPopular || false,
            });

            // Set image preview if image URL exists
            if (packageData.data.imageUrl) {
                setImagePreview(packageData.data.imageUrl);
            }
        }
    }, [isEditMode, packageData]);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Handle different input types
        const newValue =
            type === "checkbox"
                ? checked
                : name === "price"
                ? value === ""
                    ? ""
                    : Number(value)
                : value;

        setFormData({
            ...formData,
            [name]: newValue,
        });

        // Clear error for the field when it's changed
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: null,
            });
        }
    };

    // Handle image file selection
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            setSnackbar({
                open: true,
                message: "Image size should be less than 5MB",
                severity: "error",
            });
            return;
        }

        // Validate file type
        const acceptedFormats = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/jpg",
        ];
        if (!acceptedFormats.includes(file.type)) {
            setSnackbar({
                open: true,
                message: "Please upload JPG, PNG or WebP images only",
                severity: "error",
            });
            return;
        }

        setImageFile(file);

        // Create a preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    // Remove selected image
    const handleRemoveImage = (e) => {
        e.stopPropagation(); // Prevent triggering the parent click event
        setImageFile(null);
        setImagePreview("");
        setFormData({
            ...formData,
            imageUrl: "",
        });
    };

    // Upload image to Cloudinary using our backend endpoint
    // Add this before uploading
    console.log("Starting image upload with file:", imageFile);

    // In your uploadImageToCloudinary function
    const uploadImageToCloudinary = async (file) => {
        console.log(
            "Preparing to upload image to Cloudinary:",
            file.name,
            file.size
        );
        const formData = new FormData();
        formData.append("image", file);
        formData.append("folder", "villa_packages");

        try {
            console.log("Sending image to upload endpoint");
            const response = await fetch(
                `${import.meta.env.VITE_APP_BASE_URL}/api/upload/image`,
                {
                    method: "POST",
                    body: formData,
                    credentials: "include",
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                console.error("Upload failed:", errorData);
                throw new Error(errorData.message || "Failed to upload image");
            }

            const result = await response.json();
            console.log("Upload successful, received data:", result);
            return result.data;
        } catch (error) {
            console.error("Error in uploadImageToCloudinary:", error);
            throw error;
        }
    };

    // Add a new inclusion
    const handleAddInclusion = () => {
        if (newInclusion.trim()) {
            setFormData({
                ...formData,
                includes: [...formData.includes, newInclusion.trim()],
            });
            setNewInclusion("");
        }
    };

    // Remove an inclusion
    const handleRemoveInclusion = (index) => {
        const updatedIncludes = [...formData.includes];
        updatedIncludes.splice(index, 1);
        setFormData({
            ...formData,
            includes: updatedIncludes,
        });
    };

    // Validate form before submission
    const validateForm = () => {
        const newErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = "Title is required";
        }

        if (formData.price < 0) {
            newErrors.price = "Price cannot be negative";
        }

        if (formData.price === "") {
            newErrors.price = "Price is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        // First upload the image if a file is selected
        // In your handleSubmit function, after image upload
        if (imageFile) {
            setIsUploading(true);
            try {
                const imageData = await uploadImageToCloudinary(imageFile);
                console.log("Received image data:", imageData);

                // Update the formData with the new image URL
                formData.imageUrl = imageData.url; // Make sure this matches your API response
                console.log(
                    "Updated formData with imageUrl:",
                    formData.imageUrl
                );
                setIsUploading(false);
            } catch (error) {
                console.error("Error uploading image:", error);
                setSnackbar({
                    open: true,
                    message: "Failed to upload image. Please try again.",
                    severity: "error",
                });
                setIsUploading(false);
                return;
            }
        }

        // Create a data object from the form data and ensure packageId is set
        const dataToSubmit = { ...formData };

        // Generate packageId from title if not in edit mode
        if (!isEditMode) {
            dataToSubmit.packageId = formData.title
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "")
                .substring(0, 30);
        }

        try {
            if (isEditMode) {
                // Update existing package
                await updatePackage({
                    id,
                    ...dataToSubmit,
                }).unwrap();

                setSnackbar({
                    open: true,
                    message: "Package updated successfully!",
                    severity: "success",
                });
            } else {
                // Create new package
                await createPackage(dataToSubmit).unwrap();

                setSnackbar({
                    open: true,
                    message: "Package created successfully!",
                    severity: "success",
                });

                // Reset form after successful creation
                setFormData({
                    title: "",
                    description: "",
                    price: 0,
                    priceType: "perNight",
                    includes: [],
                    imageUrl: "",
                    isActive: true,
                    isPopular: false,
                });
                setImageFile(null);
                setImagePreview("");
            }

            // Navigate back to package list after a short delay
            setTimeout(() => {
                navigate("/packages");
            }, 1500);
        } catch (error) {
            console.error("Error saving package:", error);

            setSnackbar({
                open: true,
                message:
                    error.data?.message ||
                    `Failed to ${isEditMode ? "update" : "create"} package`,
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

    // Handle cancel button click
    const handleCancel = () => {
        navigate("/packages");
    };

    if (isEditMode && isFetching) {
        return (
            <Box m="1.5rem 2.5rem">
                <Header
                    title="Edit Package"
                    subtitle="Loading package details..."
                />
                <Box display="flex" justifyContent="center" my={5}>
                    <CircularProgress />
                </Box>
            </Box>
        );
    }

    if (isEditMode && fetchError) {
        return (
            <Box m="1.5rem 2.5rem">
                <Header title="Edit Package" subtitle="Error loading package" />
                <Alert severity="error" sx={{ mt: 2 }}>
                    {fetchError.data?.message ||
                        "Failed to load package details"}
                </Alert>
                <Button
                    variant="contained"
                    startIcon={<ArrowBack />}
                    onClick={handleCancel}
                    sx={{ mt: 2 }}
                >
                    Back to Packages
                </Button>
            </Box>
        );
    }

    return (
        <Box m="1.5rem 2.5rem">
            <FlexBetween mb={2}>
                <Header
                    title={isEditMode ? "Edit Package" : "Create New Package"}
                    subtitle={
                        isEditMode
                            ? "Update package details"
                            : "Add a new accommodation package"
                    }
                />
                <Button
                    variant="outlined"
                    startIcon={<ArrowBack />}
                    onClick={handleCancel}
                    sx={{
                        borderColor: theme.palette.secondary.main,
                        color: theme.palette.secondary.main,
                        "&:hover": {
                            borderColor: theme.palette.secondary[400],
                            backgroundColor: "rgba(255, 209, 102, 0.08)",
                        },
                    }}
                >
                    Back
                </Button>
            </FlexBetween>

            <Card component="form" onSubmit={handleSubmit}>
                <CardContent>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Package Title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                error={Boolean(errors.title)}
                                helperText={errors.title}
                                sx={{
                                    "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                                        {
                                            borderColor:
                                                theme.palette.secondary.main,
                                            borderWidth: 2,
                                        },
                                }}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Price"
                                name="price"
                                type="number"
                                value={formData.price}
                                onChange={handleChange}
                                required
                                error={Boolean(errors.price)}
                                helperText={errors.price}
                                inputProps={{ step: 0.01 }}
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
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <FormControl
                                fullWidth
                                sx={{
                                    "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                                        {
                                            borderColor:
                                                theme.palette.secondary.main,
                                            borderWidth: 2,
                                        },
                                }}
                            >
                                <InputLabel>Price Type</InputLabel>
                                <Select
                                    name="priceType"
                                    value={formData.priceType}
                                    label="Price Type"
                                    onChange={handleChange}
                                >
                                    <MenuItem value="perNight">
                                        Per Night
                                    </MenuItem>
                                    <MenuItem value="perStay">
                                        Per Stay
                                    </MenuItem>
                                    <MenuItem value="perPerson">
                                        Per Person
                                    </MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Description"
                                name="description"
                                multiline
                                rows={4}
                                value={formData.description}
                                onChange={handleChange}
                                sx={{
                                    "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                                        {
                                            borderColor:
                                                theme.palette.secondary.main,
                                            borderWidth: 2,
                                        },
                                }}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="subtitle1" gutterBottom>
                                Package Image
                            </Typography>
                            <Box
                                sx={{
                                    border: "1px dashed",
                                    borderColor:
                                        theme.palette.mode === "dark"
                                            ? "grey.700"
                                            : "grey.400",
                                    borderRadius: 1,
                                    p: 2,
                                    textAlign: "center",
                                    mb: 2,
                                    cursor: "pointer",
                                    "&:hover": {
                                        borderColor:
                                            theme.palette.secondary.main,
                                        backgroundColor:
                                            theme.palette.mode === "dark"
                                                ? "rgba(255, 209, 102, 0.08)"
                                                : "rgba(255, 209, 102, 0.04)",
                                    },
                                }}
                                onClick={() =>
                                    document
                                        .getElementById("package-image-upload")
                                        .click()
                                }
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    e.currentTarget.style.borderColor =
                                        theme.palette.secondary.main;
                                    e.currentTarget.style.backgroundColor =
                                        theme.palette.mode === "dark"
                                            ? "rgba(255, 209, 102, 0.12)"
                                            : "rgba(255, 209, 102, 0.08)";
                                }}
                                onDragLeave={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    e.currentTarget.style.borderColor =
                                        theme.palette.mode === "dark"
                                            ? "grey.700"
                                            : "grey.400";
                                    e.currentTarget.style.backgroundColor =
                                        "transparent";
                                }}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    e.currentTarget.style.borderColor =
                                        theme.palette.mode === "dark"
                                            ? "grey.700"
                                            : "grey.400";
                                    e.currentTarget.style.backgroundColor =
                                        "transparent";

                                    if (
                                        e.dataTransfer.files &&
                                        e.dataTransfer.files.length > 0
                                    ) {
                                        const file = e.dataTransfer.files[0];

                                        // Validate file type and size
                                        const acceptedFormats = [
                                            "image/jpeg",
                                            "image/png",
                                            "image/webp",
                                            "image/jpg",
                                        ];
                                        if (
                                            !acceptedFormats.includes(file.type)
                                        ) {
                                            setSnackbar({
                                                open: true,
                                                message:
                                                    "Please upload JPG, PNG or WebP images only",
                                                severity: "error",
                                            });
                                            return;
                                        }

                                        if (file.size > 5 * 1024 * 1024) {
                                            setSnackbar({
                                                open: true,
                                                message:
                                                    "Image size should be less than 5MB",
                                                severity: "error",
                                            });
                                            return;
                                        }

                                        setImageFile(file);

                                        // Create preview
                                        const reader = new FileReader();
                                        reader.onloadend = () => {
                                            setImagePreview(reader.result);
                                        };
                                        reader.readAsDataURL(file);
                                    }
                                }}
                            >
                                <input
                                    id="package-image-upload"
                                    type="file"
                                    accept="image/*"
                                    style={{ display: "none" }}
                                    onChange={handleImageChange}
                                />

                                {imagePreview ? (
                                    <Box sx={{ position: "relative" }}>
                                        <img
                                            src={imagePreview}
                                            alt="Package preview"
                                            style={{
                                                maxWidth: "100%",
                                                maxHeight: "200px",
                                                borderRadius: "4px",
                                            }}
                                        />
                                        <IconButton
                                            sx={{
                                                position: "absolute",
                                                top: 8,
                                                right: 8,
                                                bgcolor: "rgba(0,0,0,0.5)",
                                                color: "white",
                                                "&:hover": {
                                                    bgcolor: "rgba(0,0,0,0.7)",
                                                },
                                            }}
                                            onClick={handleRemoveImage}
                                        >
                                            <Delete />
                                        </IconButton>
                                    </Box>
                                ) : (
                                    <>
                                        <CloudUpload
                                            sx={{
                                                fontSize: 40,
                                                color: theme.palette.secondary
                                                    .main,
                                                mb: 1,
                                            }}
                                        />
                                        <Typography>
                                            Click to upload an image or drag and
                                            drop
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            color="textSecondary"
                                            sx={{ display: "block", mt: 1 }}
                                        >
                                            Supports: JPG, PNG, WebP (max 5MB)
                                        </Typography>
                                    </>
                                )}
                            </Box>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider sx={{ my: 1 }} />
                            <Typography variant="h6" gutterBottom>
                                Includes
                            </Typography>
                            <Box display="flex" gap={1} mb={2}>
                                <TextField
                                    fullWidth
                                    label="Add Include"
                                    value={newInclusion}
                                    onChange={(e) =>
                                        setNewInclusion(e.target.value)
                                    }
                                    onKeyPress={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            handleAddInclusion();
                                        }
                                    }}
                                    sx={{
                                        "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                                            {
                                                borderColor:
                                                    theme.palette.secondary
                                                        .main,
                                                borderWidth: 2,
                                            },
                                    }}
                                />
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    startIcon={<Add />}
                                    onClick={handleAddInclusion}
                                    disabled={!newInclusion.trim()}
                                    sx={{
                                        backgroundColor:
                                            theme.palette.secondary.main,
                                        color:
                                            theme.palette.mode === "dark"
                                                ? theme.palette.grey[0]
                                                : theme.palette.grey[900],
                                        "&:hover": {
                                            backgroundColor:
                                                theme.palette.secondary[400],
                                        },
                                    }}
                                >
                                    Add
                                </Button>
                            </Box>

                            <TableContainer
                                component={Paper}
                                sx={{
                                    bgcolor: theme.palette.background.alt,
                                    maxHeight: 300,
                                    overflow: "auto",
                                }}
                            >
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell width="80%">
                                                Include Item
                                            </TableCell>
                                            <TableCell align="right">
                                                Action
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {formData.includes.length > 0 ? (
                                            formData.includes.map(
                                                (item, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell>
                                                            {item}
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            <IconButton
                                                                color="error"
                                                                size="small"
                                                                onClick={() =>
                                                                    handleRemoveInclusion(
                                                                        index
                                                                    )
                                                                }
                                                            >
                                                                <Delete fontSize="small" />
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            )
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={2}
                                                    align="center"
                                                >
                                                    <Typography
                                                        variant="body2"
                                                        color="textSecondary"
                                                    >
                                                        No includes added yet
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Grid>

                        <Grid item xs={12}>
                            <Divider sx={{ my: 1 }} />
                            <Typography variant="h6" gutterBottom>
                                Package Settings
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            border: `2px solid ${
                                                formData.isActive
                                                    ? theme.palette.secondary
                                                          .main
                                                    : "transparent"
                                            }`,
                                            backgroundColor:
                                                theme.palette.background.alt,
                                            borderRadius: 1,
                                            transition: "all 0.3s ease",
                                        }}
                                    >
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={formData.isActive}
                                                    onChange={handleChange}
                                                    name="isActive"
                                                    color="secondary"
                                                />
                                            }
                                            label={
                                                <Box>
                                                    <Typography variant="subtitle1">
                                                        Active
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        color="textSecondary"
                                                    >
                                                        Package will be
                                                        displayed to customers
                                                    </Typography>
                                                </Box>
                                            }
                                        />
                                    </Paper>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            border: `2px solid ${
                                                formData.isPopular
                                                    ? theme.palette.secondary
                                                          .main
                                                    : "transparent"
                                            }`,
                                            backgroundColor:
                                                theme.palette.background.alt,
                                            borderRadius: 1,
                                            transition: "all 0.3s ease",
                                        }}
                                    >
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={formData.isPopular}
                                                    onChange={handleChange}
                                                    name="isPopular"
                                                    color="secondary"
                                                />
                                            }
                                            label={
                                                <Box>
                                                    <Typography variant="subtitle1">
                                                        Mark as Popular
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        color="textSecondary"
                                                    >
                                                        Will be highlighted in
                                                        package listings
                                                    </Typography>
                                                </Box>
                                            }
                                        />
                                    </Paper>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>

                    <Box display="flex" justifyContent="flex-end" mt={3}>
                        <Button
                            type="submit"
                            variant="contained"
                            color="secondary"
                            startIcon={
                                isUploading || isCreating || isUpdating ? (
                                    <CircularProgress
                                        size={20}
                                        color="inherit"
                                    />
                                ) : (
                                    <Save />
                                )
                            }
                            disabled={isUploading || isCreating || isUpdating}
                            sx={{
                                backgroundColor: theme.palette.secondary.main,
                                color:
                                    theme.palette.mode === "dark"
                                        ? theme.palette.grey[0]
                                        : theme.palette.grey[900],
                                "&:hover": {
                                    backgroundColor:
                                        theme.palette.secondary[400],
                                },
                                minWidth: 180,
                            }}
                        >
                            {isUploading
                                ? "Uploading Image..."
                                : isCreating || isUpdating
                                ? isEditMode
                                    ? "Updating..."
                                    : "Creating..."
                                : isEditMode
                                ? "Update Package"
                                : "Create Package"}
                        </Button>
                    </Box>
                </CardContent>
            </Card>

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

export default PackageForm;

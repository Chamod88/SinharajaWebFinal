// scenes/gallery/GalleryUpload.jsx
import React, { useState, useRef } from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    Grid,
    IconButton,
    LinearProgress,
    Typography,
    useTheme,
    ImageList,
    ImageListItem,
    Snackbar,
    Alert,
} from "@mui/material";
import {
    CloudUpload as CloudUploadIcon,
    Save as SaveIcon,
    ArrowBack as ArrowBackIcon,
    Clear as ClearIcon,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import { useUploadGalleryImageMutation } from "@/state/api";

const GalleryUpload = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    // State
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [alert, setAlert] = useState({
        open: false,
        message: "",
        severity: "success",
    });
    const [error, setError] = useState("");

    // RTK Query hooks
    const [uploadGalleryImage, { isLoading }] = useUploadGalleryImageMutation();

    // Handle file selection
    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;

        // Validate files
        const validTypes = ["image/jpeg", "image/png"];
        const maxSize = 5 * 1024 * 1024; // 5MB

        // Check for valid files
        const invalidFiles = files.filter(
            (file) => !validTypes.includes(file.type) || file.size > maxSize
        );

        if (invalidFiles.length > 0) {
            setError(
                "Some files were rejected. Please only upload images (JPEG, PNG) under 5MB."
            );

            // Filter out invalid files
            const validFiles = files.filter(
                (file) => validTypes.includes(file.type) && file.size <= maxSize
            );

            if (validFiles.length === 0) return;

            // Process only valid files
            setSelectedFiles((prevFiles) => [...prevFiles, ...validFiles]);
            processFiles(validFiles);
        } else {
            // All files are valid
            setError("");
            setSelectedFiles((prevFiles) => [...prevFiles, ...files]);
            processFiles(files);
        }
    };

    // Process files to create previews
    const processFiles = (files) => {
        files.forEach((file) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreviews((prev) => [
                    ...prev,
                    {
                        id:
                            Date.now() +
                            Math.random().toString(36).substring(2, 9),
                        src: reader.result,
                        name: file.name,
                    },
                ]);
            };
            reader.readAsDataURL(file);
        });
    };

    // Remove a file from selection
    const removeFile = (previewId) => {
        const previewIndex = imagePreviews.findIndex((p) => p.id === previewId);
        if (previewIndex === -1) return;

        // Remove from previews
        setImagePreviews((prev) => prev.filter((p) => p.id !== previewId));

        // Remove corresponding file
        setSelectedFiles((prev) => {
            const newFiles = [...prev];
            newFiles.splice(previewIndex, 1);
            return newFiles;
        });
    };

    // Trigger file input click
    const handleBrowseClick = () => {
        fileInputRef.current.click();
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (selectedFiles.length === 0) {
            setError("Please select at least one image to upload");
            return;
        }

        // Create form data for upload
        const uploadData = new FormData();
        selectedFiles.forEach((file) => {
            uploadData.append("images", file);
        });

        try {
            const result = await uploadGalleryImage(uploadData).unwrap();
            setAlert({
                open: true,
                message: `${result.data.length} ${
                    result.data.length === 1 ? "image" : "images"
                } uploaded successfully!`,
                severity: "success",
            });

            // Redirect to gallery manager after successful upload
            setTimeout(() => {
                navigate("/gallery");
            }, 2000);
        } catch (error) {
            setAlert({
                open: true,
                message: `Failed to upload images: ${
                    error.data?.message || error.message
                }`,
                severity: "error",
            });
        }
    };

    return (
        <Box m="1.5rem 2.5rem">
            <FlexBetween>
                <Header
                    title="Upload Images"
                    subtitle="Add new images to the website gallery"
                />
                <Button
                    variant="outlined"
                    component={Link}
                    to="/gallery"
                    startIcon={<ArrowBackIcon />}
                >
                    Back to Gallery
                </Button>
            </FlexBetween>

            <Card sx={{ mt: 3 }}>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            {/* Image Upload Section */}
                            <Grid item xs={12}>
                                <Box
                                    sx={{
                                        border: `2px dashed ${theme.palette.primary.main}`,
                                        borderRadius: 2,
                                        p: 4,
                                        textAlign: "center",
                                        backgroundColor:
                                            theme.palette.mode === "dark"
                                                ? "rgba(255, 255, 255, 0.05)"
                                                : "rgba(0, 0, 0, 0.02)",
                                        mb: 3,
                                    }}
                                >
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png"
                                        onChange={handleFileChange}
                                        style={{ display: "none" }}
                                        ref={fileInputRef}
                                        multiple
                                    />

                                    <CloudUploadIcon
                                        sx={{
                                            fontSize: 64,
                                            color: "secondary.main",
                                            mb: 2,
                                        }}
                                    />

                                    <Typography variant="h5" gutterBottom>
                                        Drag & Drop Images
                                    </Typography>

                                    <Typography
                                        variant="body1"
                                        color="text.secondary"
                                        paragraph
                                    >
                                        or
                                    </Typography>

                                    <Button
                                        variant="contained"
                                        color="secondary"
                                        onClick={handleBrowseClick}
                                        disabled={isLoading}
                                        sx={{ px: 4, py: 1.5 }}
                                    >
                                        Browse Files
                                    </Button>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mt: 2 }}
                                    >
                                        Supported formats: JPEG, PNG (max 5MB
                                        per image)
                                    </Typography>

                                    {error && (
                                        <Typography
                                            variant="body2"
                                            color="error"
                                            sx={{ mt: 1 }}
                                        >
                                            {error}
                                        </Typography>
                                    )}
                                </Box>

                                {/* Selected Images Preview */}
                                {imagePreviews.length > 0 && (
                                    <Box sx={{ mt: 3 }}>
                                        <Typography variant="h6" gutterBottom>
                                            Selected Images (
                                            {imagePreviews.length})
                                        </Typography>

                                        <ImageList
                                            cols={4}
                                            gap={12}
                                            sx={{
                                                maxHeight: 400,
                                                overflow: "auto",
                                            }}
                                        >
                                            {imagePreviews.map((preview) => (
                                                <ImageListItem
                                                    key={preview.id}
                                                    sx={{
                                                        position: "relative",
                                                    }}
                                                >
                                                    <img
                                                        src={preview.src}
                                                        alt={preview.name}
                                                        loading="lazy"
                                                        style={{
                                                            height: 120,
                                                            objectFit: "cover",
                                                            borderRadius: "4px",
                                                        }}
                                                    />
                                                    <IconButton
                                                        size="small"
                                                        onClick={() =>
                                                            removeFile(
                                                                preview.id
                                                            )
                                                        }
                                                        sx={{
                                                            position:
                                                                "absolute",
                                                            top: 4,
                                                            right: 4,
                                                            bgcolor:
                                                                "rgba(0, 0, 0, 0.5)",
                                                            "&:hover": {
                                                                bgcolor:
                                                                    "rgba(0, 0, 0, 0.7)",
                                                            },
                                                            color: "white",
                                                            p: "4px",
                                                        }}
                                                    >
                                                        <ClearIcon fontSize="small" />
                                                    </IconButton>
                                                </ImageListItem>
                                            ))}
                                        </ImageList>
                                    </Box>
                                )}
                            </Grid>

                            {/* Submit Button */}
                            <Grid item xs={12}>
                                <Divider sx={{ mb: 2 }} />

                                {isLoading && (
                                    <Box sx={{ width: "100%", mb: 2 }}>
                                        <LinearProgress />
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ mt: 1, textAlign: "center" }}
                                        >
                                            Uploading {selectedFiles.length}{" "}
                                            {selectedFiles.length === 1
                                                ? "image"
                                                : "images"}
                                            ...
                                        </Typography>
                                    </Box>
                                )}

                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="secondary"
                                    startIcon={<SaveIcon />}
                                    disabled={
                                        isLoading || selectedFiles.length === 0
                                    }
                                    size="large"
                                    fullWidth
                                >
                                    {isLoading
                                        ? "Uploading..."
                                        : "Upload Images"}
                                </Button>
                            </Grid>
                        </Grid>
                    </form>
                </CardContent>
            </Card>

            {/* Alert Snackbar */}
            <Snackbar
                open={alert.open}
                autoHideDuration={6000}
                onClose={() => setAlert({ ...alert, open: false })}
            >
                <Alert
                    onClose={() => setAlert({ ...alert, open: false })}
                    severity={alert.severity}
                    variant="filled"
                    sx={{ width: "100%" }}
                >
                    {alert.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default GalleryUpload;

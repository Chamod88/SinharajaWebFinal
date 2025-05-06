/* eslint-disable no-unused-vars */
// scenes/gallery/GalleryManager.jsx
import React, { useState, useEffect } from "react";
import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Divider,
    IconButton,
    ImageList,
    ImageListItem,
    Snackbar,
    Alert,
    Typography,
    useTheme,
    useMediaQuery,
} from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import {
    useGetGalleryImagesQuery,
    useDeleteGalleryImageMutation,
    useUpdateGalleryPositionsMutation,
} from "@/state/api";

const GalleryManager = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const isTablet = useMediaQuery(theme.breakpoints.down("md"));

    // State
    const [sortOrder, setSortOrder] = useState("sortOrder");
    const [updateGalleryPositions] = useUpdateGalleryPositionsMutation();
    const [images, setImages] = useState([]);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteImageId, setDeleteImageId] = useState(null);
    const [alert, setAlert] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // Update the handleDragEnd function to properly format the IDs
    const handleDragEnd = (result) => {
        // If dropped outside the list or no movement, do nothing
        if (
            !result.destination ||
            result.destination.index === result.source.index
        ) {
            return;
        }

        // Create a copy of images array
        const reorderedImages = [...images];

        // Remove dragged item
        const [removed] = reorderedImages.splice(result.source.index, 1);

        // Insert at new position
        reorderedImages.splice(result.destination.index, 0, removed);

        // Update state with new order
        setImages(reorderedImages);

        // Update the sortOrder property for each image
        const positions = reorderedImages.map((image, index) => ({
            id: image._id.toString(), // Ensure ID is a string
            sortOrder: index,
        }));

        // Check if we have valid data before sending
        if (
            positions.length > 0 &&
            positions.every((pos) => pos.id && typeof pos.id === "string")
        ) {
            // Save the new order to the server
            updateGalleryPositions({ positions })
                .unwrap()
                .then(() => {
                    setAlert({
                        open: true,
                        message: "Gallery order updated successfully",
                        severity: "success",
                    });
                })
                .catch((error) => {
                    console.error("Update positions error:", error);
                    setAlert({
                        open: true,
                        message: `Failed to update gallery order: ${
                            error.data?.message || error.message
                        }`,
                        severity: "error",
                    });
                });
        } else {
            console.error("Invalid positions data:", positions);
            setAlert({
                open: true,
                message: "Failed to update gallery order: Invalid image data",
                severity: "error",
            });
        }
    };

    // Calculate columns based on screen size
    const getCols = () => {
        if (isMobile) return 2;
        if (isTablet) return 3;
        return 4;
    };

    // RTK Query hooks
    const {
        data: galleryData,
        isLoading,
        refetch,
    } = useGetGalleryImagesQuery({
        sort: sortOrder,
    });

    const [deleteGalleryImage] = useDeleteGalleryImageMutation();

    // Update local images state when data changes
    useEffect(() => {
        if (galleryData?.data) {
            setImages(galleryData.data);
        }
    }, [galleryData]);

    // Handle image deletion
    const handleDeleteClick = (id) => {
        setDeleteImageId(id);
        setDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        try {
            await deleteGalleryImage(deleteImageId).unwrap();
            setAlert({
                open: true,
                message: "Image deleted successfully",
                severity: "success",
            });
            setDeleteDialogOpen(false);
        } catch (error) {
            setAlert({
                open: true,
                message: `Failed to delete image: ${
                    error.data?.message || error.message
                }`,
                severity: "error",
            });
        }
    };

    return (
        <Box m="1.5rem 2.5rem">
            <Header
                title="Gallery Manager"
                subtitle="Manage website gallery images"
            />

            {/* Actions */}
            <FlexBetween mb={2}>
                <Box></Box>
                <Box>
                    <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<AddIcon />}
                        component={Link}
                        to="/gallery/upload"
                    >
                        Upload Images
                    </Button>
                </Box>
            </FlexBetween>

            <Divider sx={{ mb: 3 }} />

            {/* Gallery Grid */}
            {isLoading ? (
                <Box
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    height="400px"
                >
                    <CircularProgress />
                </Box>
            ) : images.length === 0 ? (
                <Box textAlign="center" p={4}>
                    <Typography
                        variant="h5"
                        color="text.secondary"
                        gutterBottom
                    >
                        No images found
                    </Typography>
                    <Typography
                        variant="body1"
                        color="text.secondary"
                        paragraph
                    >
                        Get started by uploading your first image to the
                        gallery.
                    </Typography>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<AddIcon />}
                        component={Link}
                        to="/gallery/upload"
                    >
                        Upload Images
                    </Button>
                </Box>
            ) : (
                <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="gallery" direction="horizontal">
                        {(provided) => (
                            <Box
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: `repeat(${getCols()}, 1fr)`,
                                    gap: "12px",
                                    mb: 8,
                                }}
                            >
                                {images.map((image, index) => (
                                    <Draggable
                                        key={image._id}
                                        draggableId={image._id}
                                        index={index}
                                    >
                                        {(provided, snapshot) => (
                                            <Box
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                                sx={{
                                                    position: "relative",
                                                    overflow: "hidden",
                                                    aspectRatio: "1/1",
                                                    borderRadius: "8px",
                                                    transition:
                                                        "transform 0.2s",
                                                    transform:
                                                        snapshot.isDragging
                                                            ? "scale(1.05)"
                                                            : "scale(1)",
                                                    boxShadow:
                                                        snapshot.isDragging
                                                            ? "0 5px 10px rgba(0,0,0,0.2)"
                                                            : "none",
                                                }}
                                            >
                                                <img
                                                    src={image.imageUrl}
                                                    alt={
                                                        image.name ||
                                                        "Gallery image"
                                                    }
                                                    loading="lazy"
                                                    style={{
                                                        width: "100%",
                                                        height: "100%",
                                                        objectFit: "cover",
                                                        borderRadius: "8px",
                                                    }}
                                                />
                                                {/* Delete icon in top right corner */}
                                                <IconButton
                                                    size="small"
                                                    onClick={() =>
                                                        handleDeleteClick(
                                                            image._id
                                                        )
                                                    }
                                                    sx={{
                                                        position: "absolute",
                                                        top: 8,
                                                        right: 8,
                                                        backgroundColor:
                                                            "rgba(0,0,0,0.5)",
                                                        "&:hover": {
                                                            backgroundColor:
                                                                "rgba(0,0,0,0.7)",
                                                        },
                                                        color: "error.light",
                                                        padding: "4px",
                                                    }}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Box>
                                        )}
                                    </Draggable>
                                ))}
                                {provided.placeholder}
                            </Box>
                        )}
                    </Droppable>
                </DragDropContext>
            )}

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
            >
                <DialogTitle>Confirm Deletion</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this image? This action
                        cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={confirmDelete} color="error" autoFocus>
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>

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

export default GalleryManager;

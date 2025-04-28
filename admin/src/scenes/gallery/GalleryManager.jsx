/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Alert,
  Typography,
  useTheme,
} from "@mui/material";
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  ToggleOn as ToggleOnIcon,
  ToggleOff as ToggleOffIcon,
  Visibility as VisibilityIcon,
  DragIndicator as DragIndicatorIcon,
  Save as SaveIcon,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
  useGetGalleryImagesQuery,
  useDeleteGalleryImageMutation,
  useToggleGalleryImageStatusMutation,
  useUpdateGalleryPositionsMutation,
} from "@/state/api";

// DnD Item Types
const ItemTypes = {
  GALLERY_ITEM: "galleryItem",
};

// Draggable Gallery Item
const DraggableGalleryItem = ({
  image,
  index,
  handleDelete,
  handleToggleStatus,
  moveItem,
}) => {
  const theme = useTheme();
  
  // DnD setup
  const [{ isDragging }, drag, dragPreview] = useDrag(() => ({
    type: ItemTypes.GALLERY_ITEM,
    item: { id: image._id, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const [, drop] = useDrop({
    accept: ItemTypes.GALLERY_ITEM,
    hover: (item, monitor) => {
      if (!drag) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      // Don't replace items with themselves
      if (dragIndex === hoverIndex) {
        return;
      }

      moveItem(dragIndex, hoverIndex);
      
      // Update the dragged item's index
      item.index = hoverIndex;
    },
  });

  return (
    <Card 
      ref={(node) => drag(drop(node))}
      sx={{
        opacity: isDragging ? 0.5 : 1,
        cursor: "move",
        transition: "all 0.2s ease",
        "&:hover": {
          boxShadow: 3,
        }
      }}
    >
      <CardMedia
        component="img"
        height="140"
        image={image.imageUrl}
        alt={image.title}
      />
      <CardContent sx={{ pb: 1 }}>
        <Typography variant="h5" noWrap title={image.title}>
          {image.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" noWrap>
          {image.description || "No description"}
        </Typography>
        <Box sx={{ mt: 1 }}>
          <Chip 
            label={image.category} 
            size="small" 
            sx={{ mr: 0.5 }}
          />
          <Chip 
            label={image.isActive ? 'Active' : 'Inactive'} 
            color={image.isActive ? 'success' : 'default'}
            size="small" 
          />
        </Box>
      </CardContent>
      <CardActions disableSpacing>
        <IconButton 
          aria-label="toggle status" 
          onClick={() => handleToggleStatus(image._id)}
          color={image.isActive ? "success" : "default"}
        >
          {image.isActive ? <ToggleOnIcon /> : <ToggleOffIcon />}
        </IconButton>
        <IconButton 
          aria-label="edit" 
          component={Link} 
          to={`/gallery/edit/${image._id}`}
          color="primary"
        >
          <EditIcon />
        </IconButton>
        <IconButton 
          aria-label="delete" 
          onClick={() => handleDelete(image._id)}
          color="error"
        >
          <DeleteIcon />
        </IconButton>
        <Box sx={{ flex: 1 }}></Box>
        <DragIndicatorIcon color="action" sx={{ mr: 1 }} />
      </CardActions>
    </Card>
  );
};

const GalleryManager = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  // State
  const [category, setCategory] = useState("all");
  const [sortOrder, setSortOrder] = useState("sortOrder");
  const [images, setImages] = useState([]);
  const [positionsChanged, setPositionsChanged] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteImageId, setDeleteImageId] = useState(null);
  const [alert, setAlert] = useState({ open: false, message: "", severity: "success" });
  
  // RTK Query hooks
  const { data: galleryData, isLoading, refetch } = useGetGalleryImagesQuery({ 
    category: category !== "all" ? category : undefined,
    sort: sortOrder 
  });
  
  const [deleteGalleryImage] = useDeleteGalleryImageMutation();
  const [toggleGalleryImageStatus] = useToggleGalleryImageStatusMutation();
  const [updateGalleryPositions, { isLoading: isSaving }] = useUpdateGalleryPositionsMutation();
  
  // Update local images state when data changes
  useEffect(() => {
    if (galleryData?.data) {
      setImages(galleryData.data);
      setPositionsChanged(false);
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
        severity: "success" 
      });
      setDeleteDialogOpen(false);
    } catch (error) {
      setAlert({ 
        open: true, 
        message: `Failed to delete image: ${error.data?.message || error.message}`, 
        severity: "error" 
      });
    }
  };
  
  // Handle toggle image status
  const handleToggleStatus = async (id) => {
    try {
      await toggleGalleryImageStatus(id).unwrap();
      setAlert({ 
        open: true, 
        message: "Image status updated successfully", 
        severity: "success" 
      });
    } catch (error) {
      setAlert({ 
        open: true, 
        message: `Failed to update image status: ${error.data?.message || error.message}`, 
        severity: "error" 
      });
    }
  };
  
  // Handle image reordering
  const moveItem = useCallback((dragIndex, hoverIndex) => {
    setImages((prevImages) => {
      const newImages = [...prevImages];
      const draggedItem = newImages[dragIndex];
      
      // Remove the item from its original position
      newImages.splice(dragIndex, 1);
      
      // Insert it at the new position
      newImages.splice(hoverIndex, 0, draggedItem);
      
      // Update sort orders
      newImages.forEach((item, index) => {
        item.sortOrder = index;
      });
      
      setPositionsChanged(true);
      return newImages;
    });
  }, []);
  
  // Save positions to backend
  const savePositions = async () => {
    try {
      const positions = images.map((image, index) => ({
        id: image._id,
        sortOrder: index
      }));
      
      await updateGalleryPositions(positions).unwrap();
      setPositionsChanged(false);
      setAlert({ 
        open: true, 
        message: "Image order saved successfully", 
        severity: "success" 
      });
    } catch (error) {
      setAlert({ 
        open: true, 
        message: `Failed to save image order: ${error.data?.message || error.message}`, 
        severity: "error" 
      });
    }
  };
  
  return (
    <Box m="1.5rem 2.5rem">
      <Header title="Gallery Manager" subtitle="Manage website gallery images" />
      
      {/* Filters and Actions */}
      <FlexBetween mb={2}>
        <Box>
          <FormControl sx={{ minWidth: 120, mr: 2 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={category}
              label="Category"
              onChange={(e) => setCategory(e.target.value)}
            >
              <MenuItem value="all">All Categories</MenuItem>
              <MenuItem value="villa">Villa</MenuItem>
              <MenuItem value="rooms">Rooms</MenuItem>
              <MenuItem value="amenities">Amenities</MenuItem>
              <MenuItem value="surroundings">Surroundings</MenuItem>
              <MenuItem value="food">Food</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortOrder}
              label="Sort By"
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <MenuItem value="sortOrder">Custom Order</MenuItem>
              <MenuItem value="newest">Newest First</MenuItem>
              <MenuItem value="oldest">Oldest First</MenuItem>
              <MenuItem value="title">Title</MenuItem>
            </Select>
          </FormControl>
        </Box>
        
        <Box>
          {positionsChanged && (
            <Button 
              variant="contained" 
              startIcon={<SaveIcon />}
              onClick={savePositions}
              disabled={isSaving}
              sx={{ mr: 2 }}
            >
              Save Order
            </Button>
          )}
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            component={Link}
            to="/gallery/upload"
          >
            Upload Image
          </Button>
        </Box>
      </FlexBetween>
      
      <Divider sx={{ mb: 3 }} />
      
      {/* Gallery Grid */}
      {isLoading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="400px">
          <CircularProgress />
        </Box>
      ) : images.length === 0 ? (
        <Box textAlign="center" p={4}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            No images found
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Get started by uploading your first image to the gallery.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            component={Link}
            to="/gallery/upload"
          >
            Upload Image
          </Button>
        </Box>
      ) : (
        <DndProvider backend={HTML5Backend}>
          <Grid container spacing={3}>
            {images.map((image, index) => (
              <Grid item key={image._id} xs={12} sm={6} md={4} lg={3}>
                <DraggableGalleryItem
                  image={image}
                  index={index}
                  handleDelete={handleDeleteClick}
                  handleToggleStatus={handleToggleStatus}
                  moveItem={moveItem}
                />
              </Grid>
            ))}
          </Grid>
        </DndProvider>
      )}
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this image? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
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
          sx={{ width: '100%' }}
        >
          {alert.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default GalleryManager;
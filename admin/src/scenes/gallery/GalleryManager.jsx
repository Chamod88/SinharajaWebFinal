/* eslint-disable no-unused-vars */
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
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  ImageList,
  ImageListItem,
  MenuItem,
  Select,
  Snackbar,
  Alert,
  Typography,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ToggleOn as ToggleOnIcon,
  ToggleOff as ToggleOffIcon,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
  useGetGalleryImagesQuery,
  useDeleteGalleryImageMutation,
  useToggleGalleryImageStatusMutation,
} from "@/state/api";

const GalleryManager = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  
  // State
  const [category, setCategory] = useState("all");
  const [sortOrder, setSortOrder] = useState("sortOrder");
  const [images, setImages] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteImageId, setDeleteImageId] = useState(null);
  const [alert, setAlert] = useState({ open: false, message: "", severity: "success" });
  
  // Calculate columns based on screen size
  const getCols = () => {
    if (isMobile) return 2;
    if (isTablet) return 3;
    return 4;
  };
  
  // RTK Query hooks
  const { data: galleryData, isLoading, refetch } = useGetGalleryImagesQuery({ 
    category: category !== "all" ? category : undefined,
    sort: sortOrder 
  });
  
  const [deleteGalleryImage] = useDeleteGalleryImageMutation();
  const [toggleGalleryImageStatus] = useToggleGalleryImageStatusMutation();
  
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
        </Box>
        
        <Box>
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
            Upload Images
          </Button>
        </Box>
      ) : (
        <ImageList cols={getCols()} gap={12}>
          {images.map((image) => (
            <ImageListItem key={image._id} sx={{ position: 'relative', overflow: 'hidden' }}>
              <img
                src={image.imageUrl}
                alt={image.title || 'Gallery image'}
                loading="lazy"
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'cover',
                  borderRadius: '8px',
                  opacity: image.isActive ? 1 : 0.6
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  bgcolor: 'rgba(0,0,0,0.6)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px',
                  borderBottomLeftRadius: '8px',
                  borderBottomRightRadius: '8px',
                }}
              >
                <IconButton
                  size="small"
                  onClick={() => handleToggleStatus(image._id)}
                  sx={{ color: image.isActive ? 'success.light' : 'grey.500' }}
                >
                  {image.isActive ? <ToggleOnIcon /> : <ToggleOffIcon />}
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => handleDeleteClick(image._id)}
                  sx={{ color: 'error.light' }}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  bgcolor: 'primary.main',
                  color: 'white',
                  padding: '2px 8px',
                  fontSize: '0.7rem',
                  borderBottomLeftRadius: '8px',
                }}
              >
                {image.category}
              </Box>
            </ImageListItem>
          ))}
        </ImageList>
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
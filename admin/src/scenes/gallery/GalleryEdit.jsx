import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Alert,
  Switch,
  TextField,
  Typography,
  CircularProgress,
  useTheme,
} from "@mui/material";
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
} from "@mui/icons-material";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
  useGetGalleryImageQuery,
  useUpdateGalleryImageMutation,
} from "@/state/api";

const GalleryEdit = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  
  // State
  const [formData, setFormData] = useState({
    title: "",
    category: "other",
    description: "",
    isActive: true,
  });
  const [alert, setAlert] = useState({ open: false, message: "", severity: "success" });
  const [errors, setErrors] = useState({});
  
  // RTK Query hooks
  const { data: imageData, isLoading: isLoadingImage, error: fetchError } = useGetGalleryImageQuery(id);
  const [updateGalleryImage, { isLoading: isUpdating }] = useUpdateGalleryImageMutation();
  
  // Initialize form with image data
  useEffect(() => {
    if (imageData?.data) {
      const { title, category, description, isActive } = imageData.data;
      setFormData({
        title: title || "",
        category: category || "other",
        description: description || "",
        isActive: isActive !== undefined ? isActive : true,
      });
    }
  }, [imageData]);
  
  // Handle fetch error
  useEffect(() => {
    if (fetchError) {
      setAlert({
        open: true,
        message: `Error loading image: ${fetchError.data?.message || fetchError.error}`,
        severity: "error",
      });
    }
  }, [fetchError]);
  
  // Handle form field changes
  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({
      ...formData,
      [name]: name === "isActive" ? checked : value,
    });
    
    // Clear error when field is updated
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };
  
  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      await updateGalleryImage({
        id,
        ...formData,
      }).unwrap();
      
      setAlert({
        open: true,
        message: "Image updated successfully!",
        severity: "success",
      });
      
      // Redirect back to gallery manager after successful update
      setTimeout(() => {
        navigate("/gallery");
      }, 2000);
    } catch (error) {
      setAlert({
        open: true,
        message: `Failed to update image: ${error.data?.message || error.message}`,
        severity: "error",
      });
    }
  };
  
  if (isLoadingImage) {
    return (
      <Box m="1.5rem 2.5rem" display="flex" justifyContent="center" alignItems="center" height="60vh">
        <CircularProgress />
      </Box>
    );
  }
  
  if (!imageData?.data && !isLoadingImage) {
    return (
      <Box m="1.5rem 2.5rem">
        <Typography variant="h4" color="error" gutterBottom>
          Image not found
        </Typography>
        <Button
          variant="contained"
          component={Link}
          to="/gallery"
          startIcon={<ArrowBackIcon />}
        >
          Back to Gallery
        </Button>
      </Box>
    );
  }
  
  return (
    <Box m="1.5rem 2.5rem">
      <FlexBetween>
        <Header title="Edit Image" subtitle="Update gallery image details" />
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
              {/* Image Preview */}
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 1,
                    p: 2,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Box
                    component="img"
                    src={imageData?.data?.imageUrl}
                    alt={imageData?.data?.title}
                    sx={{
                      maxWidth: "100%",
                      maxHeight: "300px",
                      objectFit: "contain",
                      mb: 2,
                    }}
                  />
                  
                  <Typography variant="caption" color="text.secondary">
                    Public ID: {imageData?.data?.publicId}
                  </Typography>
                </Box>
              </Grid>
              
              {/* Form Fields */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Image Title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  margin="normal"
                  error={!!errors.title}
                  helperText={errors.title}
                  disabled={isUpdating}
                  required
                />
                
                <FormControl fullWidth margin="normal">
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    label="Category"
                    disabled={isUpdating}
                  >
                    <MenuItem value="villa">Villa</MenuItem>
                    <MenuItem value="rooms">Rooms</MenuItem>
                    <MenuItem value="amenities">Amenities</MenuItem>
                    <MenuItem value="surroundings">Surroundings</MenuItem>
                    <MenuItem value="food">Food</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
                
                <TextField
                  fullWidth
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  margin="normal"
                  multiline
                  rows={4}
                  disabled={isUpdating}
                  placeholder="Optional description for the image"
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isActive}
                      onChange={handleChange}
                      name="isActive"
                      color="primary"
                      disabled={isUpdating}
                    />
                  }
                  label="Active (visible on website)"
                  sx={{ mt: 2 }}
                />
                
                <Divider sx={{ my: 2 }} />
                
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Created: {new Date(imageData?.data?.createdAt).toLocaleString()}
                </Typography>
                
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Last updated: {new Date(imageData?.data?.updatedAt).toLocaleString()}
                </Typography>
                
                <Box mt={3}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    fullWidth
                    disabled={isUpdating}
                    size="large"
                  >
                    {isUpdating ? "Saving..." : "Save Changes"}
                  </Button>
                </Box>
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
          sx={{ width: '100%' }}
        >
          {alert.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default GalleryEdit;
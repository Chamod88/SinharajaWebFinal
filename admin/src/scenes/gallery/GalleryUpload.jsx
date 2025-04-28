/* eslint-disable no-unused-vars */
import React, { useState, useRef } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Alert,
  TextField,
  Typography,
  LinearProgress,
  useTheme,
  Switch,
  FormControlLabel,
} from "@mui/material";
import {
  CloudUpload as CloudUploadIcon,
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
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
  const [formData, setFormData] = useState({
    title: "",
    category: "other",
    description: "",
    isActive: true,
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [alert, setAlert] = useState({ open: false, message: "", severity: "success" });
  const [errors, setErrors] = useState({});
  
  // RTK Query hooks
  const [uploadGalleryImage, { isLoading }] = useUploadGalleryImageMutation();
  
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
  
  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setErrors({ ...errors, file: "Please select a valid image file (JPEG, PNG, GIF, WEBP)" });
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrors({ ...errors, file: "File size should not exceed 5MB" });
      return;
    }
    
    // Clear file error
    setErrors({ ...errors, file: "" });
    
    // Set selected file
    setSelectedFile(file);
    
    // Create image preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };
  
  // Trigger file input click
  const handleBrowseClick = () => {
    fileInputRef.current.click();
  };
  
  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }
    
    if (!selectedFile) {
      newErrors.file = "Please select an image to upload";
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
    
    // Create form data for upload
    const uploadData = new FormData();
    uploadData.append("image", selectedFile);
    uploadData.append("title", formData.title);
    uploadData.append("category", formData.category);
    uploadData.append("description", formData.description);
    uploadData.append("isActive", formData.isActive);
    
    try {
      const result = await uploadGalleryImage(uploadData).unwrap();
      setAlert({
        open: true,
        message: "Image uploaded successfully!",
        severity: "success",
      });
      
      // Redirect to gallery manager after successful upload
      setTimeout(() => {
        navigate("/gallery");
      }, 2000);
    } catch (error) {
      setAlert({
        open: true,
        message: `Failed to upload image: ${error.data?.message || error.message}`,
        severity: "error",
      });
    }
  };
  
  return (
    <Box m="1.5rem 2.5rem">
      <FlexBetween>
        <Header title="Upload Image" subtitle="Add a new image to the website gallery" />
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
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    border: `1px dashed ${theme.palette.primary.main}`,
                    borderRadius: 1,
                    p: 3,
                    textAlign: "center",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {imagePreview ? (
                    <Box
                      sx={{
                        position: "relative",
                        width: "100%",
                        height: "300px",
                        backgroundImage: `url(${imagePreview})`,
                        backgroundSize: "contain",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                        mb: 2,
                      }}
                    />
                  ) : (
                    <CloudUploadIcon
                      sx={{ fontSize: 64, color: "text.secondary", mb: 2 }}
                    />
                  )}
                  
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                    ref={fileInputRef}
                  />
                  
                  <Button
                    variant="contained"
                    onClick={handleBrowseClick}
                    disabled={isLoading}
                  >
                    {imagePreview ? "Change Image" : "Select Image"}
                  </Button>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Supported formats: JPEG, PNG, GIF, WEBP (max 5MB)
                  </Typography>
                  
                  {errors.file && (
                    <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                      {errors.file}
                    </Typography>
                  )}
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
                  disabled={isLoading}
                  required
                />
                
                <FormControl fullWidth margin="normal">
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    label="Category"
                    disabled={isLoading}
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
                  disabled={isLoading}
                  placeholder="Optional description for the image"
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isActive}
                      onChange={handleChange}
                      name="isActive"
                      color="primary"
                      disabled={isLoading}
                    />
                  }
                  label="Active (visible on website)"
                  sx={{ mt: 2 }}
                />
                
                <Box mt={3}>
                  {isLoading && <LinearProgress sx={{ mb: 2 }} />}
                  
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    fullWidth
                    disabled={isLoading}
                    size="large"
                  >
                    {isLoading ? "Uploading..." : "Upload Image"}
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

export default GalleryUpload;
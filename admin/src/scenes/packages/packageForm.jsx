/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  useTheme,
} from "@mui/material";
import {
  Add,
  Edit,
  Delete,
  Visibility,
  CheckCircle,
  Cancel,
  Star,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import {
  useGetPackagesQuery,
  useDeletePackageMutation,
} from "@/state/api"; // Update to match your API setup

const PackageList = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  // Table pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Delete confirmation dialog state
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    packageId: null,
    packageTitle: "",
  });
  
  // API hooks
  const { data, isLoading, error, refetch } = useGetPackagesQuery();
  const [deletePackage, { isLoading: isDeleting }] = useDeletePackageMutation();
  
  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  
  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Open delete confirmation dialog
  const handleOpenDeleteDialog = (packageId, packageTitle) => {
    setDeleteDialog({
      open: true,
      packageId,
      packageTitle,
    });
  };
  
  // Close delete confirmation dialog
  const handleCloseDeleteDialog = () => {
    setDeleteDialog({
      ...deleteDialog,
      open: false,
    });
  };
  
  // Handle delete package
  const handleDeletePackage = async () => {
    try {
      await deletePackage(deleteDialog.packageId).unwrap();
      handleCloseDeleteDialog();
      refetch();
    } catch (error) {
      console.error("Failed to delete package:", error);
    }
  };
  
  // Navigate to edit package page
  const handleEditPackage = (packageId) => {
    navigate(`/packages/edit/${packageId}`);
  };
  
  // Navigate to view package details page
  const handleViewPackage = (packageId) => {
    navigate(`/packages/view/${packageId}`);
  };
  
  // Format currency for display
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };
  
  // Format price type for display
  const formatPriceType = (priceType) => {
    switch (priceType) {
      case "perNight":
        return "per night";
      case "perStay":
        return "per stay";
      case "perPerson":
        return "per person";
      default:
        return priceType;
    }
  };
  
  return (
    <Box m="1.5rem 2.5rem">
      <FlexBetween mb={2}>
        <Header
          title="Accommodation Packages"
          subtitle="Manage accommodation packages for your property"
        />
        <Button
          variant="contained"
          color="primary"
          startIcon={<Add />}
          onClick={() => navigate("/packages/create")}
        >
          Add New Package
        </Button>
      </FlexBetween>
      
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.data?.message || "Failed to load packages"}
        </Alert>
      ) : null}
      
      <Card>
        <CardContent>
          {isLoading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
              <CircularProgress />
            </Box>
          ) : (!data || !data.data || data.data.length === 0) ? (
            <Paper sx={{ p: 3, textAlign: "center" }}>
              <Typography variant="h6" color="textSecondary" gutterBottom>
                No Packages Found
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                Create your first accommodation package to get started
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<Add />}
                onClick={() => navigate("/packages/create")}
              >
                Add New Package
              </Button>
            </Paper>
          ) : (
            <>
              <TableContainer>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Title</TableCell>
                      <TableCell>Price</TableCell>
                      <TableCell align="center">Status</TableCell>
                      <TableCell align="center">Popular</TableCell>
                      <TableCell align="center">Sort Order</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.data
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((row) => (
                        <TableRow key={row._id}>
                          <TableCell component="th" scope="row">
                            <Typography variant="body1" fontWeight="bold">
                              {row.title}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              {row.description && row.description.length > 60
                                ? `${row.description.substring(0, 60)}...`
                                : row.description}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatCurrency(row.price)} {formatPriceType(row.priceType)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            {row.isActive ? (
                              <Chip
                                icon={<CheckCircle fontSize="small" />}
                                label="Active"
                                color="success"
                                size="small"
                              />
                            ) : (
                              <Chip
                                icon={<Cancel fontSize="small" />}
                                label="Inactive"
                                size="small"
                              />
                            )}
                          </TableCell>
                          <TableCell align="center">
                            {row.isPopular ? (
                              <Chip
                                icon={<Star fontSize="small" />}
                                label="Popular"
                                color="warning"
                                size="small"
                              />
                            ) : (
                              <Typography variant="body2">—</Typography>
                            )}
                          </TableCell>
                          <TableCell align="center">
                            <Typography variant="body2">{row.sortOrder}</Typography>
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              color="info"
                              onClick={() => handleViewPackage(row._id)}
                              size="small"
                              sx={{ mr: 0.5 }}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                            <IconButton
                              color="primary"
                              onClick={() => handleEditPackage(row._id)}
                              size="small"
                              sx={{ mr: 0.5 }}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                            <IconButton
                              color="error"
                              onClick={() => handleOpenDeleteDialog(row._id, row.title)}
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
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={data.data.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </>
          )}
        </CardContent>
      </Card>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={handleCloseDeleteDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"Delete Accommodation Package?"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete "{deleteDialog.packageTitle}"?
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} color="primary">
            Cancel
          </Button>
          <Button
            onClick={handleDeletePackage}
            color="error"
            disabled={isDeleting}
            autoFocus
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PackageList;
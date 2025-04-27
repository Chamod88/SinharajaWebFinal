/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Card,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Chip,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
  useTheme,
  Tooltip,
  Divider,
  Alert,
  Snackbar,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
} from "@mui/material";
import { DesktopDatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import {
  Search,
  Edit,
  Delete,
  MoreVert,
  FilterList,
  Print,
  GetApp,
  Visibility,
  CheckCircle,
  Cancel,
  DateRange,
  Close,
} from "@mui/icons-material";
import { format } from "date-fns";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import { 
  useGetReservationsQuery, 
  useDeleteReservationMutation, 
  useUpdateReservationMutation,
  useCancelReservationMutation 
} from "@/state/api";
import { useNavigate } from "react-router-dom";

const AllReservations = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  // Filtering & pagination state
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  
  // Dialog states
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  
  // Snackbar notification state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success"
  });
  
  // Menu state
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedReservation, setSelectedReservation] = useState(null);

  // API hooks
  const { data, isLoading, refetch } = useGetReservationsQuery({ 
    page,
    pageSize,
    search,
    status,
    startDate: startDate ? format(startDate, 'yyyy-MM-dd') : '',
    endDate: endDate ? format(endDate, 'yyyy-MM-dd') : '',
    sort: JSON.stringify({ [sortBy]: sortDirection === "asc" ? 1 : -1 })
  });
  
  const [deleteReservation, { isLoading: isDeleting }] = useDeleteReservationMutation();
  const [updateReservation, { isLoading: isUpdating }] = useUpdateReservationMutation();
  const [cancelReservation, { isLoading: isCancelling }] = useCancelReservationMutation();

  // Tab labels and corresponding status filters
  const tabs = [
    { label: "All", value: "" },
    { label: "Pending", value: "pending" },
    { label: "Confirmed", value: "confirmed" },
    { label: "Checked In", value: "checkedIn" },
    { label: "Checked Out", value: "checkedOut" },
    { label: "Cancelled", value: "cancelled" },
  ];

  // Format currency to use LKR
  const formatCurrency = (amount) => {
    if (!amount) return 'N/A';
    return `LKR ${Number(amount).toFixed(2)}`;
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setStatus(tabs[newValue].value);
    setPage(0); // Reset to first page on tab change
  };

  // Handle search
  const handleSearch = () => {
    setSearch(searchInput);
    setPage(0); // Reset to first page on search
  };

  // Handle search input keypress (search on Enter)
  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // Handle pagination changes
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangePageSize = (event) => {
    setPageSize(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Handle filter actions
  const handleFilterToggle = () => {
    setShowFilterDrawer(!showFilterDrawer);
  };

  const handleClearFilters = () => {
    setStartDate(null);
    setEndDate(null);
    refetch();
  };

  const handleApplyFilters = () => {
    setPage(0); // Reset to first page
    refetch();
    setShowFilterDrawer(false);
  };

  // Handle action menu open
  const handleMenuOpen = (event, reservation) => {
    setAnchorEl(event.currentTarget);
    setSelectedReservation(reservation);
  };

  // Handle action menu close
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Handle view reservation details
  const handleViewReservation = () => {
    if (selectedReservation) {
      // Navigate to reservation details page
      navigate(`/reservations/${selectedReservation._id}`);
    }
    handleMenuClose();
  };

  // Handle edit reservation
  const handleEditReservation = () => {
    if (selectedReservation) {
      // Navigate to edit reservation page
      navigate(`/edit-reservation/${selectedReservation._id}`);
    }
    handleMenuClose();
  };

  // Handle delete reservation dialog
  const handleDeleteDialogOpen = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteDialogClose = () => {
    setDeleteDialogOpen(false);
  };

  // Handle delete reservation
  const handleDeleteReservation = async () => {
    if (selectedReservation) {
      try {
        await deleteReservation(selectedReservation._id).unwrap();
        setSnackbar({
          open: true,
          message: "Reservation deleted successfully",
          severity: "success"
        });
        handleDeleteDialogClose();
      } catch (error) {
        console.error("Failed to delete reservation:", error);
        setSnackbar({
          open: true,
          message: error.data?.message || "Failed to delete reservation",
          severity: "error"
        });
      }
    }
  };

  // Handle cancel reservation dialog
  const handleCancelDialogOpen = () => {
    setCancelDialogOpen(true);
    handleMenuClose();
  };

  const handleCancelDialogClose = () => {
    setCancelDialogOpen(false);
    setCancelReason("");
  };

  // Handle cancel reservation
  const handleCancelReservation = async () => {
    if (selectedReservation) {
      try {
        await cancelReservation({
          id: selectedReservation._id,
          reason: cancelReason || "No reason provided"
        }).unwrap();
        setSnackbar({
          open: true,
          message: "Reservation cancelled successfully",
          severity: "success"
        });
        handleCancelDialogClose();
      } catch (error) {
        console.error("Failed to cancel reservation:", error);
        setSnackbar({
          open: true,
          message: error.data?.message || "Failed to cancel reservation",
          severity: "error"
        });
      }
    }
  };

  // Handle change status
  const handleChangeStatus = async (newStatus) => {
    if (selectedReservation) {
      try {
        await updateReservation({
          id: selectedReservation._id,
          status: newStatus
        }).unwrap();
        setSnackbar({
          open: true,
          message: `Reservation marked as ${newStatus} successfully`,
          severity: "success"
        });
      } catch (error) {
        console.error("Failed to update reservation status:", error);
        setSnackbar({
          open: true,
          message: error.data?.message || "Failed to update reservation status",
          severity: "error"
        });
      }
    }
    handleMenuClose();
  };

  // Handle snackbar close
  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  // Get color for status chip
  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return theme.palette.success.main;
      case 'pending':
        return theme.palette.warning.main;
      case 'checkedIn':
        return theme.palette.info.main;
      case 'checkedOut':
        return theme.palette.success.dark;
      case 'cancelled':
        return theme.palette.error.main;
      default:
        return theme.palette.grey[500];
    }
  };

  // Format date to readable string
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return format(new Date(dateString), "MMM dd, yyyy");
  };

  return (
    <Box m="1.5rem 2.5rem">
      <Header title="All Reservations" subtitle="Manage your reservation records" />
      
      {/* Search and Filters Bar */}
      <FlexBetween mb={2}>
        <Box sx={{ display: 'flex', alignItems: 'center', width: '50%' }}>
          <TextField
            fullWidth
            variant="outlined"
            size="small"
            placeholder="Search by name, email, phone or reservation #..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyPress={handleSearchKeyPress}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ mr: 1 }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleSearch}
            sx={{ minWidth: 100 }}
          >
            Search
          </Button>
        </Box>
        
        <Box>
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            sx={{ mr: 1 }}
            onClick={handleFilterToggle}
          >
            Filter
          </Button>
          <Button
            variant="outlined"
            startIcon={<Print />}
            sx={{ mr: 1 }}
          >
            Print
          </Button>
          <Button
            variant="outlined"
            startIcon={<GetApp />}
          >
            Export
          </Button>
        </Box>
      </FlexBetween>
      
      {/* Date Filter Panel */}
      {showFilterDrawer && (
        <Card sx={{ mb: 2, p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Filter Reservations</Typography>
            <IconButton onClick={handleFilterToggle} size="small">
              <Close />
            </IconButton>
          </Box>
          
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={5}>
                <DesktopDatePicker
                  label="Check-in Date From"
                  inputFormat="MM/dd/yyyy"
                  value={startDate}
                  onChange={setStartDate}
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                />
              </Grid>
              <Grid item xs={12} md={5}>
                <DesktopDatePicker
                  label="Check-in Date To"
                  inputFormat="MM/dd/yyyy"
                  value={endDate}
                  onChange={setEndDate}
                  renderInput={(params) => <TextField {...params} fullWidth size="small" />}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <Box sx={{ display: 'flex', height: '100%', alignItems: 'center' }}>
                  <Button 
                    variant="outlined" 
                    color="secondary" 
                    onClick={handleClearFilters} 
                    sx={{ mr: 1 }}
                  >
                    Clear
                  </Button>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    onClick={handleApplyFilters}
                  >
                    Apply
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </LocalizationProvider>
        </Card>
      )}
      
      {/* Status Tabs */}
      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        indicatorColor="primary"
        textColor="primary"
        sx={{ 
          borderBottom: 1, 
          borderColor: 'divider',
          mb: 2,
          '& .MuiTab-root': {
            textTransform: 'none',
            minWidth: 120,
          }
        }}
      >
        {tabs.map((tab, index) => (
          <Tab key={tab.label} label={tab.label} />
        ))}
      </Tabs>
      
      {/* Reservations Table */}
      <Card>
        <TableContainer component={Paper} sx={{ boxShadow: 0 }}>
          <Table sx={{ minWidth: 1200 }}>
            <TableHead>
              <TableRow
                sx={{
                  backgroundColor: theme.palette.background.alt,
                  "& th": { color: theme.palette.secondary[100] },
                }}
              >
                <TableCell>Reservation #</TableCell>
                <TableCell>Guest</TableCell>
                <TableCell>Check-In</TableCell>
                <TableCell>Check-Out</TableCell>
                <TableCell>Nights</TableCell>
                <TableCell>Guests</TableCell>
                <TableCell>Amount (LKR)</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} sx={{ textAlign: 'center', py: 3 }}>
                    <CircularProgress />
                    <Typography variant="body1" sx={{ mt: 1 }}>
                      Loading reservations...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : !data || !data.data || data.data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} sx={{ textAlign: 'center', py: 3 }}>
                    <Typography variant="body1">
                      No reservations found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                data.data.map((reservation) => (
                  <TableRow key={reservation._id} hover>
                    <TableCell>
                      <Typography fontWeight="bold" color={theme.palette.secondary.main}>
                        {reservation.reservationNumber}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography fontWeight="bold">
                          {`${reservation.firstName} ${reservation.lastName}`}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {reservation.email}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {formatDate(reservation.checkInDate)}
                      <Typography variant="caption" display="block" color="text.secondary">
                        {reservation.checkInTime || "14:00"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {formatDate(reservation.checkOutDate)}
                      <Typography variant="caption" display="block" color="text.secondary">
                        {reservation.checkOutTime || "12:00"}
                      </Typography>
                    </TableCell>
                    <TableCell>{reservation.nights || 'N/A'}</TableCell>
                    <TableCell>
                      {`${reservation.adults + (reservation.children || 0)} (${reservation.adults}A, ${reservation.children || 0}C)`}
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">
                        {formatCurrency(reservation.totalAmount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={reservation.status}
                        size="small"
                        sx={{
                          bgcolor: `${getStatusColor(reservation.status)}20`,
                          color: getStatusColor(reservation.status),
                          fontWeight: 'bold',
                          textTransform: 'capitalize',
                          minWidth: 100,
                          border: `1px solid ${getStatusColor(reservation.status)}40`,
                          boxShadow: `0 0 2px ${getStatusColor(reservation.status)}30`,
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        aria-label="more"
                        onClick={(e) => handleMenuOpen(e, reservation)}
                      >
                        <MoreVert />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        {/* Pagination */}
        {data && data.pagination && (
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={data.total || 0}
            rowsPerPage={pageSize}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangePageSize}
          />
        )}
      </Card>
      
      {/* Actions Menu */}
      <Menu
        id="action-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleViewReservation}>
          <Visibility fontSize="small" sx={{ mr: 1 }} />
          View Details
        </MenuItem>
        <MenuItem onClick={handleEditReservation}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <Divider />
        {selectedReservation && selectedReservation.status !== 'confirmed' && (
          <MenuItem onClick={() => handleChangeStatus('confirmed')}>
            <CheckCircle fontSize="small" sx={{ mr: 1, color: theme.palette.success.main }} />
            Mark as Confirmed
          </MenuItem>
        )}
        {selectedReservation && selectedReservation.status !== 'checkedIn' && (
          <MenuItem onClick={() => handleChangeStatus('checkedIn')}>
            <CheckCircle fontSize="small" sx={{ mr: 1, color: theme.palette.info.main }} />
            Mark as Checked In
          </MenuItem>
        )}
        {selectedReservation && selectedReservation.status !== 'checkedOut' && (
          <MenuItem onClick={() => handleChangeStatus('checkedOut')}>
            <CheckCircle fontSize="small" sx={{ mr: 1, color: theme.palette.success.dark }} />
            Mark as Checked Out
          </MenuItem>
        )}
        {selectedReservation && selectedReservation.status !== 'cancelled' && (
          <MenuItem onClick={handleCancelDialogOpen}>
            <Cancel fontSize="small" sx={{ mr: 1, color: theme.palette.error.main }} />
            Cancel Reservation
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleDeleteDialogOpen} sx={{ color: theme.palette.error.main }}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
      
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteDialogClose}
      >
        <DialogTitle>Delete Reservation</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete reservation #{selectedReservation?.reservationNumber}? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteDialogClose} color="primary">
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteReservation} 
            color="error" 
            variant="contained"
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Cancel Reservation Dialog */}
      <Dialog
        open={cancelDialogOpen}
        onClose={handleCancelDialogClose}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Cancel Reservation</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Are you sure you want to cancel reservation #{selectedReservation?.reservationNumber}?
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            label="Cancellation Reason"
            fullWidth
            multiline
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            variant="outlined"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDialogClose} color="primary">
            Back
          </Button>
          <Button 
            onClick={handleCancelReservation} 
            color="error" 
            variant="contained"
            disabled={isCancelling}
          >
            {isCancelling ? "Cancelling..." : "Cancel Reservation"}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Notification Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleSnackbarClose} 
          severity={snackbar.severity} 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AllReservations;
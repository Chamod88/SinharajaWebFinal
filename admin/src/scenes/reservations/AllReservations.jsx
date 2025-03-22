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
} from "@mui/material";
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
} from "@mui/icons-material";
import { format } from "date-fns";
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";
import { useGetReservationsQuery, useDeleteReservationMutation, useUpdateReservationMutation } from "@/state/api";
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
  
  // Menu state
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedReservation, setSelectedReservation] = useState(null);

  // API hooks
  const { data, isLoading } = useGetReservationsQuery({ 
    page,
    pageSize,
    search,
    status,
    sort: JSON.stringify({ [sortBy]: sortDirection === "asc" ? 1 : -1 })
  });
  
  const [deleteReservation, { isLoading: isDeleting }] = useDeleteReservationMutation();
  const [updateReservation, { isLoading: isUpdating }] = useUpdateReservationMutation();

  // Tab labels and corresponding status filters
  const tabs = [
    { label: "All", value: "" },
    { label: "Pending", value: "pending" },
    { label: "Confirmed", value: "confirmed" },
    { label: "Checked In", value: "checkedIn" },
    { label: "Checked Out", value: "checkedOut" },
    { label: "Cancelled", value: "cancelled" },
  ];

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

  // Handle delete reservation
  const handleDeleteReservation = async () => {
    if (selectedReservation) {
      try {
        await deleteReservation(selectedReservation._id).unwrap();
        // Success message could be added here
      } catch (error) {
        console.error("Failed to delete reservation:", error);
        // Error message could be added here
      }
    }
    handleMenuClose();
  };

  // Handle change status
  const handleChangeStatus = async (newStatus) => {
    if (selectedReservation) {
      try {
        await updateReservation({
          id: selectedReservation._id,
          status: newStatus
        }).unwrap();
        // Success message could be added here
      } catch (error) {
        console.error("Failed to update reservation status:", error);
        // Error message could be added here
      }
    }
    handleMenuClose();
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
        {tabs.map((tab) => (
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
                <TableCell>Amount</TableCell>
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
                      <Typography fontWeight="bold" color="primary">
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
                    <TableCell>{formatDate(reservation.checkInDate)}</TableCell>
                    <TableCell>{formatDate(reservation.checkOutDate)}</TableCell>
                    <TableCell>{reservation.nights || 'N/A'}</TableCell>
                    <TableCell>
                      {`${reservation.adults + (reservation.children || 0)} (${reservation.adults}A, ${reservation.children || 0}C)`}
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight="bold">
                        ${reservation.totalAmount?.toFixed(2) || 'N/A'}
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
          <MenuItem onClick={() => handleChangeStatus('cancelled')}>
            <Cancel fontSize="small" sx={{ mr: 1, color: theme.palette.error.main }} />
            Cancel Reservation
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleDeleteReservation} sx={{ color: theme.palette.error.main }}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default AllReservations;
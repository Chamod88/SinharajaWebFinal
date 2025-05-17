import React, { useState } from "react";
import { useTheme } from "@mui/material";
import { Box } from "@mui/system";
import { format, startOfMonth, endOfMonth, addMonths, subMonths } from "date-fns";

// Import API hooks directly from the state/api.js file
import { 
  useGetAvailabilityCalendarQuery, 
  useBlockDatesMutation, 
  useUnblockDatesMutation 
} from "@/state/api";

// Import common components
import Header from "@/components/Header";
import FlexBetween from "@/components/FlexBetween";

// Import local components with relative paths
import CalendarHeader from "@/components/availablity/CalenderHeader";
import CalendarGrid from "@/components/availablity/CalenderGrid";
import CalendarControls from "@/components/availablity/CalenderControls";
import CalendarLegend from "@/components/availablity/CalenderLegend";
import BlockDateDialog from "@/components/availablity/BlockDateDialog";
import NotificationSnackbar from "@/components/availablity/NotificationSnackbar";
import WeeklyView from "@/components/availablity/WeeklyView";
import DailyView from "@/components/availablity/DailyView";

const AdminAvailabilityCalendar = () => {
  const theme = useTheme();
  
  // State for current view
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [viewMode, setViewMode] = useState("month");
  
  // Dialog states
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [unblockDialogOpen, setUnblockDialogOpen] = useState(false);
  const [dateToManage, setDateToManage] = useState(null);
  
  // Snackbar notification state
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Calculate date range for the query
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);

  // Format dates for API calls
  const startDateString = format(monthStart, "yyyy-MM-dd");
  const endDateString = format(monthEnd, "yyyy-MM-dd");

  // Fetch availability data
  const { data: availabilityData, isLoading, refetch } = useGetAvailabilityCalendarQuery({
    startDate: startDateString,
    endDate: endDateString,
  });

  // Block/unblock dates mutations
  const [blockDates, { isLoading: isBlocking }] = useBlockDatesMutation();
  const [unblockDates, { isLoading: isUnblocking }] = useUnblockDatesMutation();

  // Navigate to different months
  const handlePreviousMonth = () => {
    setCurrentDate(prevDate => subMonths(prevDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(prevDate => addMonths(prevDate, 1));
  };

  const handleTodayClick = () => {
    setCurrentDate(new Date());
  };

  // Handle date click (selection)
  const handleDateClick = (date) => {
    setSelectedDate(date);
  };

  // Open block dialog for specific date
  const handleOpenBlockDialog = (date) => {
    setDateToManage(date);
    setBlockDialogOpen(true);
  };

  // Open unblock dialog for specific date
  const handleOpenUnblockDialog = (date) => {
    setDateToManage(date);
    setUnblockDialogOpen(true);
  };

  // Close dialogs
  const handleCloseDialog = () => {
    setBlockDialogOpen(false);
    setUnblockDialogOpen(false);
  };

  // Block dates
  const handleBlockDates = async (blockData) => {
    try {
      await blockDates(blockData).unwrap();
      setNotification({
        open: true,
        message: "Dates blocked successfully",
        severity: "success",
      });
      handleCloseDialog();
      refetch();
    } catch (error) {
      setNotification({
        open: true,
        message: error.data?.message || "Failed to block dates",
        severity: "error",
      });
    }
  };

  // Unblock dates
  const handleUnblockDates = async (unblockData) => {
    try {
      await unblockDates(unblockData).unwrap();
      setNotification({
        open: true,
        message: "Dates unblocked successfully",
        severity: "success",
      });
      handleCloseDialog();
      refetch();
    } catch (error) {
      setNotification({
        open: true,
        message: error.data?.message || "Failed to unblock dates",
        severity: "error",
      });
    }
  };
  
  // Close notification
  const handleCloseNotification = () => {
    setNotification(prev => ({
      ...prev,
      open: false,
    }));
  };

  return (
    <Box m="1.5rem 2.5rem">
      <Header 
        title="Availability Calendar" 
        subtitle="Manage and view room availability" 
      />
      
      {/* Calendar Controls */}
      <CalendarControls 
        currentDate={currentDate}
        handlePreviousMonth={handlePreviousMonth}
        handleNextMonth={handleNextMonth}
        handleTodayClick={handleTodayClick}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />
      
      {/* Calendar Legend */}
      <CalendarLegend theme={theme} />
      
      {/* Calendar View based on viewMode */}
      {viewMode === "month" && (
        <Box 
          sx={{
            mt: 3,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 1,
            bgcolor: theme.palette.background.alt,
            boxShadow: 3,
            overflow: 'hidden'
          }}
        >
          <CalendarHeader 
            currentDate={currentDate}
            theme={theme}
          />
          
          <CalendarGrid 
            currentDate={currentDate}
            selectedDate={selectedDate}
            availabilityData={availabilityData}
            isLoading={isLoading}
            handleDateClick={handleDateClick}
            handleOpenBlockDialog={handleOpenBlockDialog}
            handleOpenUnblockDialog={handleOpenUnblockDialog}
            theme={theme}
          />
        </Box>
      )}
      
      {viewMode === "week" && (
        <WeeklyView 
          currentDate={currentDate}
          availabilityData={availabilityData}
          isLoading={isLoading}
          theme={theme}
        />
      )}
      
      {viewMode === "day" && (
        <DailyView 
          currentDate={currentDate}
          availabilityData={availabilityData}
          isLoading={isLoading}
          handleOpenBlockDialog={handleOpenBlockDialog}
          handleOpenUnblockDialog={handleOpenUnblockDialog}
          theme={theme}
        />
      )}
      
      {/* Block Date Dialog */}
      <BlockDateDialog 
        open={blockDialogOpen}
        onClose={handleCloseDialog}
        onSubmit={handleBlockDates}
        selectedDate={dateToManage}
        isSubmitting={isBlocking}
      />
      
      {/* Unblock Date Dialog */}
      <BlockDateDialog 
        open={unblockDialogOpen}
        onClose={handleCloseDialog}
        onSubmit={handleUnblockDates}
        selectedDate={dateToManage}
        isSubmitting={isUnblocking}
        isUnblock={true}
      />
      
      {/* Notification Snackbar */}
      <NotificationSnackbar 
        notification={notification}
        handleClose={handleCloseNotification}
      />
    </Box>
  );
};

export default AdminAvailabilityCalendar;
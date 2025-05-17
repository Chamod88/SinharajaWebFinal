import React from "react";
import { Box, Typography, Skeleton, Chip, Tooltip, IconButton, Menu, MenuItem, ListItemIcon } from "@mui/material";
import { 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  format, 
  isSameMonth, 
  isToday, 
  isAfter, 
  isSameDay 
} from "date-fns";
import { 
  Block, 
  LockOpen, 
  MoreVert, 
  Event, 
  Person, 
  EventAvailable, 
  EventBusy 
} from "@mui/icons-material";

const CalendarGrid = ({
  currentDate,
  availabilityData,
  isLoading,
  handleDateClick,
  handleOpenBlockDialog,
  handleOpenUnblockDialog,
  theme
}) => {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [clickedDate, setClickedDate] = React.useState(null);
  
  // Calculate calendar days
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  
  // Generate all calendar dates
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  
  // Handle date context menu
  const handleDateMenuOpen = (event, date) => {
    event.stopPropagation();
    setClickedDate(date);
    setAnchorEl(event.currentTarget);
  };
  
  const handleDateMenuClose = () => {
    setAnchorEl(null);
  };
  
  // Handle block date option
  const handleBlockDate = () => {
    handleOpenBlockDialog(clickedDate);
    handleDateMenuClose();
  };
  
  // Handle unblock date option
  const handleUnblockDate = () => {
    handleOpenUnblockDialog(clickedDate);
    handleDateMenuClose();
  };
  
  // Check if a date is blocked
  const isDateBlocked = (date) => {
    if (!availabilityData || !availabilityData.data || !availabilityData.data.events) {
      return false;
    }
    
    return availabilityData.data.events.some(
      event => event.isBlocked && isSameDay(new Date(event.start), date)
    );
  };
  
  // Find reservations for a specific date
  const getReservationsForDate = (date) => {
    if (!availabilityData || !availabilityData.data || !availabilityData.data.events) {
      return [];
    }
    
    return availabilityData.data.events.filter(
      event => !event.isBlocked && 
      (isSameDay(new Date(event.start), date) || isSameDay(new Date(event.end), date))
    );
  };
  
  // Get the background color for a calendar cell
  const getCellBackground = (date) => {
    if (!isSameMonth(date, currentDate)) {
      return `rgba(0,0,0,0.05)`;
    } else if (isToday(date)) {
      return `${theme.palette.info.light}20`;
    } else if (isDateBlocked(date)) {
      return `${theme.palette.error.light}20`;
    } else if (getReservationsForDate(date).length > 0) {
      return `${theme.palette.success.light}15`;
    }
    return "transparent";
  };
  
  // Render a calendar day cell
  const renderDayCell = (date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    const reservations = getReservationsForDate(date);
    const isBlocked = isDateBlocked(date);
    const isPastDate = isAfter(new Date(), date) && !isToday(date);
    
    return (
      <Box
        key={dateStr}
        onClick={() => !isPastDate && handleDateClick(date)}
        sx={{
          position: 'relative',
          height: 130,
          p: 1,
          bgcolor: getCellBackground(date),
          border: `1px solid ${theme.palette.divider}`,
          borderTop: 'none',
          borderLeft: 'none',
          opacity: (!isSameMonth(date, currentDate) || isPastDate) ? 0.8 : 1,
          transition: 'background-color 0.2s',
          '&:hover': {
            bgcolor: isSameMonth(date, currentDate) && !isPastDate
              ? `${theme.palette.primary.light}15`
              : getCellBackground(date),
            cursor: isSameMonth(date, currentDate) && !isPastDate
              ? 'pointer'
              : 'default',
          },
          overflow: 'hidden',
        }}
      >
        {/* Date Number */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: isToday(date) ? 'bold' : 'normal',
              color: isToday(date) 
                ? theme.palette.info.main 
                : !isSameMonth(date, currentDate)
                ? theme.palette.text.disabled
                : theme.palette.text.primary,
            }}
          >
            {format(date, "d")}
          </Typography>
          
          {isSameMonth(date, currentDate) && !isPastDate && (
            <IconButton 
              size="small" 
              onClick={(e) => handleDateMenuOpen(e, date)}
              sx={{ opacity: 0.7, '&:hover': { opacity: 1 } }}
            >
              <MoreVert fontSize="small" />
            </IconButton>
          )}
        </Box>
        
        {/* Status Indicators */}
        {isBlocked && (
          <Chip
            icon={<EventBusy fontSize="small" />}
            label="Blocked"
            size="small"
            color="error"
            variant="outlined"
            sx={{ mb: 0.5, fontSize: '0.7rem' }}
          />
        )}
        
        {/* Reservations */}
        <Box sx={{ mt: 0.5, overflow: 'hidden' }}>
          {reservations.slice(0, 2).map((reservation, idx) => (
            <Tooltip 
              key={idx} 
              title={
                <div>
                  <div><strong>Guest:</strong> {reservation.title}</div>
                  <div><strong>Check In:</strong> {reservation.checkInTime || '14:00'}</div>
                  <div><strong>Check Out:</strong> {reservation.checkOutTime || '12:00'}</div>
                  <div><strong>Status:</strong> {reservation.reservation?.status || 'confirmed'}</div>
                </div>
              }
              arrow
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 0.5,
                  mb: 0.5,
                  borderRadius: 1,
                  bgcolor: reservation.color || theme.palette.info.light,
                  color: '#fff',
                  fontSize: '0.7rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                <Person fontSize="small" sx={{ mr: 0.5, fontSize: '0.9rem' }} />
                {reservation.title.length > 10 
                  ? `${reservation.title.substring(0, 10)}...` 
                  : reservation.title
                }
              </Box>
            </Tooltip>
          ))}
          
          {reservations.length > 2 && (
            <Typography variant="caption" color="text.secondary">
              +{reservations.length - 2} more reservations
            </Typography>
          )}
        </Box>
      </Box>
    );
  };
  
  return (
    <Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
        }}
      >
        {isLoading
          ? // Show skeletons when loading
            Array(35).fill(0).map((_, i) => (
              <Box key={i} sx={{ height: 130, p: 1, border: `1px solid ${theme.palette.divider}` }}>
                <Skeleton variant="text" width={20} height={20} />
                <Skeleton variant="rectangular" height={20} sx={{ mt: 1 }} />
                <Skeleton variant="rectangular" height={20} sx={{ mt: 1 }} />
              </Box>
            ))
          : // Render actual calendar days
            calendarDays.map(day => renderDayCell(day))
        }
      </Box>
      
      {/* Context Menu for date actions */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleDateMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleBlockDate}>
          <ListItemIcon>
            <Block fontSize="small" />
          </ListItemIcon>
          Block Date
        </MenuItem>
        <MenuItem onClick={handleUnblockDate}>
          <ListItemIcon>
            <LockOpen fontSize="small" />
          </ListItemIcon>
          Unblock Date
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default CalendarGrid;
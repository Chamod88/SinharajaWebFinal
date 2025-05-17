/* eslint-disable no-unused-vars */
import React from "react";
import { 
  Box, 
  Typography, 
  Paper, 
  Divider,
  Tooltip,
  Chip,
  useTheme
} from "@mui/material";
import { 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  eachHourOfInterval, 
  format, 
  isToday,
  isSameDay,
  addHours,
  setHours
} from "date-fns";
import { EventBusy, Person } from "@mui/icons-material";

const WeeklyView = ({ 
  currentDate, 
  availabilityData, 
  isLoading, 
  theme 
}) => {
  // Get current week
  const weekStart = startOfWeek(currentDate);
  const weekEnd = endOfWeek(currentDate);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  
  // Business hours (8 AM to 10 PM)
  const dayStart = setHours(currentDate, 8);
  const dayEnd = setHours(currentDate, 22);
  const hours = eachHourOfInterval({ start: dayStart, end: dayEnd });
  
  // Check if a date is blocked
  const isDateBlocked = (date) => {
    if (!availabilityData || !availabilityData.data || !availabilityData.data.events) {
      return false;
    }
    
    return availabilityData.data.events.some(
      event => event.isBlocked && isSameDay(new Date(event.start), date)
    );
  };
  
  // Find reservations for a specific date and hour
  const getReservationsForDateAndHour = (date, hour) => {
    if (!availabilityData || !availabilityData.data || !availabilityData.data.events) {
      return [];
    }
    
    const startHour = setHours(date, hour);
    const endHour = addHours(startHour, 1);
    
    return availabilityData.data.events.filter(event => {
      if (event.isBlocked) return false;
      
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      
      // Check if this event falls within this hour
      const startsBeforeEndHour = eventStart < endHour;
      const endsAfterStartHour = eventEnd > startHour;
      
      return startsBeforeEndHour && endsAfterStartHour;
    });
  };
  
  return (
    <Box sx={{ mt: 3, overflowX: 'auto' }}>
      <Paper elevation={3}>
        {/* Time column headers */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '80px repeat(7, 1fr)' }}>
          {/* Empty cell for time column */}
          <Box sx={{ 
            p: 1.5, 
            borderRight: `1px solid ${theme.palette.divider}`,
            borderBottom: `1px solid ${theme.palette.divider}`,
            bgcolor: theme.palette.secondary[700],
          }}>
            <Typography variant="subtitle2" color={theme.palette.grey[100]}>Hour</Typography>
          </Box>
          
          {/* Day headers */}
          {weekDays.map(day => (
            <Box key={format(day, 'yyyy-MM-dd')} sx={{ 
              p: 1.5, 
              textAlign: 'center',
              borderRight: `1px solid ${theme.palette.divider}`,
              borderBottom: `1px solid ${theme.palette.divider}`,
              bgcolor: isToday(day) ? theme.palette.info.dark : theme.palette.secondary[700],
            }}>
              <Typography variant="subtitle2" fontWeight="bold" color={theme.palette.grey[100]}>
                {format(day, 'EEE')}
              </Typography>
              <Typography variant="caption" color={theme.palette.grey[100]}>
                {format(day, 'MMM d')}
              </Typography>
              {isDateBlocked(day) && (
                <Chip
                  icon={<EventBusy fontSize="small" />}
                  label="Blocked"
                  size="small"
                  color="error"
                  variant="outlined"
                  sx={{ mt: 0.5, fontSize: '0.6rem' }}
                />
              )}
            </Box>
          ))}
        </Box>
        
        {/* Time slots grid */}
        {hours.map((hour, hourIndex) => (
          <Box 
            key={hourIndex} 
            sx={{ 
              display: 'grid', 
              gridTemplateColumns: '80px repeat(7, 1fr)',
              borderBottom: hourIndex === hours.length - 1 ? 'none' : `1px solid ${theme.palette.divider}`,
            }}
          >
            {/* Time label */}
            <Box sx={{ 
              p: 1.5, 
              borderRight: `1px solid ${theme.palette.divider}`,
              bgcolor: theme.palette.background.alt,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Typography variant="body2">
                {format(hour, 'h a')}
              </Typography>
            </Box>
            
            {/* Day cells */}
            {weekDays.map(day => {
              const cellDate = setHours(day, hour.getHours());
              const reservations = getReservationsForDateAndHour(day, hour.getHours());
              const isBlocked = isDateBlocked(day);
              
              return (
                <Box 
                  key={format(day, 'yyyy-MM-dd-') + hour.getHours()} 
                  sx={{ 
                    p: 1,
                    minHeight: 60,
                    borderRight: `1px solid ${theme.palette.divider}`,
                    bgcolor: isBlocked 
                      ? `${theme.palette.error.light}15`
                      : isToday(day)
                      ? `${theme.palette.info.light}10`
                      : 'transparent',
                  }}
                >
                  {reservations.map((reservation, idx) => (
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
                          bgcolor: reservation.color || theme.palette.info.main,
                          color: '#fff',
                          fontSize: '0.75rem',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        <Person fontSize="small" sx={{ mr: 0.5, fontSize: '0.9rem' }} />
                        {reservation.title.length > 12 
                          ? `${reservation.title.substring(0, 12)}...` 
                          : reservation.title
                        }
                      </Box>
                    </Tooltip>
                  ))}
                </Box>
              );
            })}
          </Box>
        ))}
      </Paper>
    </Box>
  );
};

export default WeeklyView;
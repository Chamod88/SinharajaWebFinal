import React from "react";
import { 
  Box, 
  Typography, 
  Paper, 
  Divider,
  Tooltip,
  Chip,
  Button,
} from "@mui/material";
import { 
  format, 
  isToday,
  eachHourOfInterval, 
  setHours,
  addHours,
  isSameDay
} from "date-fns";
import { 
  EventBusy, 
  Person, 
  Block, 
  LockOpen 
} from "@mui/icons-material";

const DailyView = ({ 
  currentDate, 
  availabilityData, 
  handleOpenBlockDialog,
  handleOpenUnblockDialog,
  theme 
}) => {
  // Business hours (6 AM to 12 AM)
  const dayStart = setHours(currentDate, 6);
  const dayEnd = setHours(currentDate, 23);
  const hours = eachHourOfInterval({ start: dayStart, end: dayEnd });
  
  // Check if date is blocked
  const isDateBlocked = (date) => {
    if (!availabilityData || !availabilityData.data || !availabilityData.data.events) {
      return false;
    }
    
    return availabilityData.data.events.some(
      event => event.isBlocked && isSameDay(new Date(event.start), date)
    );
  };
  
  // Find reservations for a specific hour
  const getReservationsForHour = (hour) => {
    if (!availabilityData || !availabilityData.data || !availabilityData.data.events) {
      return [];
    }
    
    const startHour = setHours(currentDate, hour);
    const endHour = addHours(startHour, 1);
    
    return availabilityData.data.events.filter(event => {
      if (event.isBlocked) return false;
      
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      
      // Check if this event falls within this hour
      const startsBeforeEndHour = eventStart < endHour;
      const endsAfterStartHour = eventEnd > startHour;
      
      return startsBeforeEndHour && endsAfterStartHour && isSameDay(eventStart, currentDate);
    });
  };
  
  const blocked = isDateBlocked(currentDate);
  
  return (
    <Box sx={{ mt: 3 }}>
      <Paper elevation={3}>
        {/* Day header */}
        <Box 
          sx={{ 
            p: 2, 
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: `1px solid ${theme.palette.divider}`,
            bgcolor: isToday(currentDate) ? theme.palette.info.dark : theme.palette.secondary[700],
          }}
        >
          <Box>
            <Typography variant="h5" fontWeight="bold" color={theme.palette.grey[100]}>
              {format(currentDate, 'EEEE, MMMM d, yyyy')}
            </Typography>
            {isToday(currentDate) && (
              <Chip 
                label="Today" 
                size="small" 
                color="info" 
                sx={{ mt: 0.5 }} 
              />
            )}
          </Box>
          
          <Box>
            {blocked ? (
              <Button
                variant="contained"
                color="primary"
                startIcon={<LockOpen />}
                onClick={() => handleOpenUnblockDialog(currentDate)}
                size="small"
                sx={{ mr: 1 }}
              >
                Unblock Day
              </Button>
            ) : (
              <Button
                variant="contained"
                color="error"
                startIcon={<Block />}
                onClick={() => handleOpenBlockDialog(currentDate)}
                size="small"
                sx={{ mr: 1 }}
              >
                Block Day
              </Button>
            )}
          </Box>
        </Box>
        
        {/* Status indicator */}
        {blocked && (
          <Box 
            sx={{ 
              p: 2, 
              bgcolor: `${theme.palette.error.light}15`,
              borderBottom: `1px solid ${theme.palette.divider}`,
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <EventBusy color="error" sx={{ mr: 1 }} />
            <Typography color="error.main" fontWeight="medium">
              This day is blocked and not available for reservations
            </Typography>
          </Box>
        )}
        
        {/* Hours grid */}
        <Box sx={{ p: 2 }}>
          {hours.map((hour, index) => {
            const reservations = getReservationsForHour(hour.getHours());
            
            return (
              <Box 
                key={hour.getHours()} 
                sx={{
                  display: 'flex',
                  borderBottom: index === hours.length - 1 ? 'none' : `1px solid ${theme.palette.divider}`,
                  py: 1.5
                }}
              >
                {/* Hour column */}
                <Box 
                  sx={{ 
                    width: 80, 
                    pr: 2,
                    borderRight: `1px solid ${theme.palette.divider}`,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'flex-end'
                  }}
                >
                  <Typography variant="body2" fontWeight="medium">
                    {format(hour, 'h:mm a')}
                  </Typography>
                </Box>
                
                {/* Events column */}
                <Box sx={{ flexGrow: 1, pl: 2 }}>
                  {reservations.length > 0 ? (
                    reservations.map((reservation, idx) => (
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
                            p: 1,
                            mb: 0.5,
                            borderRadius: 1,
                            bgcolor: reservation.color || theme.palette.info.main,
                            color: '#fff',
                          }}
                        >
                          <Person sx={{ mr: 1 }} />
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {reservation.title}
                            </Typography>
                            <Typography variant="caption">
                              {reservation.checkInTime || '14:00'} - {reservation.checkOutTime || '12:00'}
                            </Typography>
                          </Box>
                        </Box>
                      </Tooltip>
                    ))
                  ) : (
                    blocked ? (
                      <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                        Blocked
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                        No reservations
                      </Typography>
                    )
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Paper>
    </Box>
  );
};

export default DailyView;
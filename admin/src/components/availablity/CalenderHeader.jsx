import React from "react";
import { Box, Typography } from "@mui/material";
import { format } from "date-fns";

const CalendarHeader = ({ currentDate, theme }) => {
  // Array of weekday names
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  
  return (
    <Box>
      {/* Month and Year Display */}
      <Box
        sx={{
          p: 2,
          textAlign: "center",
          borderBottom: `1px solid ${theme.palette.divider}`,
          bgcolor: theme.palette.secondary[800],
          color: theme.palette.grey[100],
        }}
      >
        <Typography variant="h4">
          {format(currentDate, "MMMM yyyy")}
        </Typography>
      </Box>
      
      {/* Weekday Headers */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          borderBottom: `1px solid ${theme.palette.divider}`,
          bgcolor: theme.palette.secondary[700],
        }}
      >
        {weekdays.map((day, index) => (
          <Box
            key={day}
            sx={{
              p: 1,
              textAlign: "center",
              borderRight: index < 6 ? `1px solid ${theme.palette.divider}` : "none",
            }}
          >
            <Typography 
              variant="subtitle2" 
              sx={{ 
                fontWeight: "bold",
                color: theme.palette.grey[100]
              }}
            >
              {day.substring(0, 3)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default CalendarHeader;
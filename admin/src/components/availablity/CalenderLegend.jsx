import React from "react";
import { Box, Paper, Typography, useTheme } from "@mui/material";
import { EventBusy, Today, EventAvailable, EventNote } from "@mui/icons-material";

const CalendarLegend = () => {
  const theme = useTheme();
  
  const legendItems = [
    {
      label: "Today",
      color: theme.palette.info.light,
      icon: <Today fontSize="small" />
    },
    {
      label: "Available",
      color: "transparent",
      icon: <EventAvailable fontSize="small" />
    },
    {
      label: "Blocked",
      color: theme.palette.error.light,
      icon: <EventBusy fontSize="small" />
    },
    {
      label: "Reservation",
      color: theme.palette.success.light,
      icon: <EventNote fontSize="small" />
    }
  ];
  
  return (
    <Paper
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 2,
        p: 1.5,
        bgcolor: theme.palette.background.alt,
        borderRadius: 1
      }}
    >
      {legendItems.map((item) => (
        <Box
          key={item.label}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 24,
              height: 24,
              borderRadius: 1,
              bgcolor: `${item.color}30`,
              border: item.color === "transparent" ? `1px dashed ${theme.palette.divider}` : "none",
              color: item.color === "transparent" ? theme.palette.text.primary : item.color
            }}
          >
            {item.icon}
          </Box>
          <Typography variant="body2" color="text.secondary">
            {item.label}
          </Typography>
        </Box>
      ))}
    </Paper>
  );
};

export default CalendarLegend;
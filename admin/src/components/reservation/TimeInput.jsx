import React from "react";
import { TextField, MenuItem } from "@mui/material";

// Time selection component
const TimeInput = ({ label, value, onChange, name }) => {
  // Generate time slots from 00:00 to 23:30 with 30-minute intervals
  const generateTimeOptions = () => {
    const options = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const formattedHour = hour.toString().padStart(2, '0');
        const formattedMinute = minute.toString().padStart(2, '0');
        const timeValue = `${formattedHour}:${formattedMinute}`;
        options.push(timeValue);
      }
    }
    return options;
  };
  
  const timeOptions = generateTimeOptions();

  return (
    <TextField
      select
      fullWidth
      label={label}
      name={name}
      value={value || ""}
      onChange={onChange}
      variant="outlined"
      margin="normal"
    >
      {timeOptions.map((time) => (
        <MenuItem key={time} value={time}>
          {time}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default TimeInput;
import React from "react";
import {
  Grid,
  TextField,
  Paper,
  Typography,
  IconButton,
  useTheme,
  FormHelperText,
  Box,
} from "@mui/material";
import {
  AddCircleOutline,
  RemoveCircleOutline,
} from "@mui/icons-material";
import { format, differenceInDays, isSameDay } from "date-fns";
import FlexBetween from "@/components/FlexBetween";
import TimeInput from "./TimeInput"; // Import the new TimeInput component

const DatesOptionsStep = ({ 
  reservationData, 
  handleDateChange, 
  handleGuestCountChange,
  handleChange 
}) => {
  const theme = useTheme();
  
  // Calculate if this is a same-day reservation
  const isSameDayReservation = isSameDay(
    reservationData.checkInDate,
    reservationData.checkOutDate
  );

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={6} md={3}>
        <TextField
          fullWidth
          required
          label="Check-in Date"
          type="date"
          name="checkInDate"
          value={format(reservationData.checkInDate, 'yyyy-MM-dd')}
          onChange={(e) => {
            const newDate = new Date(e.target.value);
            handleDateChange("checkInDate")(newDate);
          }}
          InputLabelProps={{
            shrink: true,
          }}
          inputProps={{
            min: format(new Date(), 'yyyy-MM-dd')
          }}
        />
      </Grid>
      
      <Grid item xs={12} sm={6} md={3}>
        <TimeInput
          label="Check-in Time"
          name="checkInTime"
          value={reservationData.checkInTime || "14:00"}
          onChange={handleChange}
        />
      </Grid>
      
      <Grid item xs={12} sm={6} md={3}>
        <TextField
          fullWidth
          required
          label="Check-out Date"
          type="date"
          name="checkOutDate"
          value={format(reservationData.checkOutDate, 'yyyy-MM-dd')}
          onChange={(e) => {
            const newDate = new Date(e.target.value);
            handleDateChange("checkOutDate")(newDate);
          }}
          InputLabelProps={{
            shrink: true,
          }}
          inputProps={{
            // Allow same-day reservation by permitting the check-out date to be the same as check-in date
            min: format(reservationData.checkInDate, 'yyyy-MM-dd')
          }}
        />
      </Grid>
      
      <Grid item xs={12} sm={6} md={3}>
        <TimeInput
          label="Check-out Time"
          name="checkOutTime"
          value={reservationData.checkOutTime || "12:00"}
          onChange={handleChange}
        />
        {isSameDayReservation && (
          <FormHelperText style={{ color: theme.palette.warning.main }}>
            For same-day stays, check-out time must be after check-in time
          </FormHelperText>
        )}
      </Grid>
      
      <Grid item xs={12} sm={6}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle1" gutterBottom>Adults</Typography>
          <FlexBetween>
            <IconButton 
              onClick={() => handleGuestCountChange("adults", "decrease")}
              disabled={reservationData.adults <= 1}
            >
              <RemoveCircleOutline />
            </IconButton>
            <Typography variant="h6">{reservationData.adults}</Typography>
            <IconButton 
              onClick={() => handleGuestCountChange("adults", "increase")}
              disabled={reservationData.adults >= 4}
            >
              <AddCircleOutline />
            </IconButton>
          </FlexBetween>
        </Paper>
      </Grid>
      
      <Grid item xs={12} sm={6}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle1" gutterBottom>Children</Typography>
          <FlexBetween>
            <IconButton 
              onClick={() => handleGuestCountChange("children", "decrease")}
              disabled={reservationData.children <= 0}
            >
              <RemoveCircleOutline />
            </IconButton>
            <Typography variant="h6">{reservationData.children}</Typography>
            <IconButton 
              onClick={() => handleGuestCountChange("children", "increase")}
              disabled={reservationData.children >= 4}
            >
              <AddCircleOutline />
            </IconButton>
          </FlexBetween>
        </Paper>
      </Grid>
      
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Special Requests"
          name="specialRequests"
          multiline
          rows={3}
          value={reservationData.specialRequests}
          onChange={handleChange}
        />
      </Grid>
      
      <Grid item xs={12}>
        <Paper sx={{ p: 2, bgcolor: theme.palette.background.alt }}>
          <Typography variant="h6" gutterBottom>Stay Summary</Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} md={3}>
              <Typography variant="body2">Check-in</Typography>
              <Typography variant="body1" fontWeight="bold">
                {format(reservationData.checkInDate, 'MMM dd, yyyy')} at {reservationData.checkInTime || "14:00"}
              </Typography>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="body2">Check-out</Typography>
              <Typography variant="body1" fontWeight="bold">
                {format(reservationData.checkOutDate, 'MMM dd, yyyy')} at {reservationData.checkOutTime || "12:00"}
              </Typography>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="body2">Nights</Typography>
              <Typography variant="body1" fontWeight="bold">
                {isSameDayReservation ? 
                  "Same-day" : 
                  differenceInDays(
                    new Date(reservationData.checkOutDate),
                    new Date(reservationData.checkInDate)
                  )}
              </Typography>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="body2">Guests</Typography>
              <Typography variant="body1" fontWeight="bold">
                {reservationData.adults + reservationData.children} 
                ({reservationData.adults} adults, {reservationData.children} children)
              </Typography>
            </Grid>
          </Grid>
          
          {isSameDayReservation && (
            <Box mt={2} p={1} bgcolor={`${theme.palette.warning.light}20`} borderRadius={1}>
              <Typography variant="body2" color="warning.main">
                <strong>Note:</strong> You're creating a same-day reservation. 
                Please ensure check-out time ({reservationData.checkOutTime || "12:00"}) is after 
                check-in time ({reservationData.checkInTime || "14:00"}).
              </Typography>
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
};

export default DatesOptionsStep;
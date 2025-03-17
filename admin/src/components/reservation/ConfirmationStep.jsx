import React from "react";
import {
  Grid,
  Paper,
  Typography,
  Divider,
  Button,
  Box,
  useTheme,
} from "@mui/material";
import { format } from "date-fns";
import FlexBetween from "@/components/FlexBetween";

const ConfirmationStep = ({ 
  reservationData, 
  setReservationData, 
  packages, 
  addOns
}) => {
  const theme = useTheme();

  return (
    <Grid container spacing={3}>      
      <Grid item xs={12}>
        <Paper 
          elevation={3} 
          sx={{ 
            p: 3, 
            bgcolor: theme.palette.background.alt,
            border: `1px solid ${theme.palette.primary.light}` 
          }}
        >
          <Typography variant="h5" gutterBottom>Reservation Summary</Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Guest</Typography>
              <Typography variant="body1" fontWeight="bold">
                {`${reservationData.firstName} ${reservationData.lastName}`}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Contact</Typography>
              <Typography variant="body1" fontWeight="bold">
                {reservationData.email}
              </Typography>
              <Typography variant="body1">
                {reservationData.phone}
              </Typography>
            </Grid>
            
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Check-in Date</Typography>
              <Typography variant="body1" fontWeight="bold">
                {format(reservationData.checkInDate, 'MMM dd, yyyy')}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Check-out Date</Typography>
              <Typography variant="body1" fontWeight="bold">
                {format(reservationData.checkOutDate, 'MMM dd, yyyy')}
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Guests</Typography>
              <Typography variant="body1" fontWeight="bold">
                {reservationData.adults + reservationData.children} 
                ({reservationData.adults} adults, {reservationData.children} children)
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Package</Typography>
              <Typography variant="body1" fontWeight="bold">
                {reservationData.packageId ? 
                  packages.find(p => p.id === reservationData.packageId)?.name : 
                  'Basic Package'}
              </Typography>
            </Grid>
            
            {reservationData.addOns.length > 0 && (
              <Grid item xs={12}>
                <Typography variant="body2">Add-ons</Typography>
                <Typography variant="body1" fontWeight="bold">
                  {reservationData.addOns
                    .map(id => addOns.find(a => a.id === id)?.name)
                    .join(', ')}
                </Typography>
              </Grid>
            )}
            
            {reservationData.specialRequests && (
              <Grid item xs={12}>
                <Typography variant="body2">Special Requests</Typography>
                <Typography variant="body1">
                  {reservationData.specialRequests}
                </Typography>
              </Grid>
            )}
            
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Payment Status</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                <Button
                  variant={reservationData.advancePaymentDone ? "contained" : "outlined"}
                  color="success"
                  onClick={() => setReservationData(prev => ({
                    ...prev,
                    advancePaymentDone: true
                  }))}
                  sx={{ mr: 2, flex: 1 }}
                >
                  Advance Payment Done
                </Button>
                
                <Button
                  variant={!reservationData.advancePaymentDone ? "contained" : "outlined"}
                  color="warning"
                  onClick={() => setReservationData(prev => ({
                    ...prev,
                    advancePaymentDone: false
                  }))}
                  sx={{ flex: 1 }}
                >
                  Payment Pending
                </Button>
              </Box>
              
              <Box mt={2} p={2} bgcolor={theme.palette.background.default} borderRadius={1}>
                <Typography variant="body2" fontWeight="medium">
                  Reservation Status: <span style={{ 
                    color: reservationData.advancePaymentDone ? 'green' : 'orange',
                    fontWeight: 'bold'
                  }}>
                    {reservationData.advancePaymentDone ? 'CONFIRMED' : 'PENDING'}
                  </span>
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={1}>
                  {reservationData.advancePaymentDone 
                    ? "This reservation will be created with CONFIRMED status as advance payment is done."
                    : "This reservation will be created with PENDING status. Status will change to CONFIRMED once payment is received."}
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                * The total amount will be calculated by the system based on your selection of dates, package, and add-ons.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                * Please review all the information before proceeding to create the reservation.
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default ConfirmationStep;
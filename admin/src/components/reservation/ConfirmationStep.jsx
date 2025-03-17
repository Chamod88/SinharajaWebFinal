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
              <Typography variant="body2">Dates</Typography>
              <Typography variant="body1" fontWeight="bold">
                {`${format(reservationData.checkInDate, 'MMM dd, yyyy')} to ${format(reservationData.checkOutDate, 'MMM dd, yyyy')}`}
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Room</Typography>
              <Typography variant="body1" fontWeight="bold">
                Dome Villa (Villa-01)
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Package</Typography>
              <Typography variant="body1" fontWeight="bold">
                {reservationData.packageId ? 
                  packages.find(p => p.id === reservationData.packageId)?.name : 
                  'None'}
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
            
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
            </Grid>
            
            <Grid item xs={12}>
              <FlexBetween>
                <Typography variant="h6">Total Amount</Typography>
                <Typography variant="h5" color="primary" fontWeight="bold">
                  ${reservationData.totalAmount.toFixed(2)}
                </Typography>
              </FlexBetween>
            </Grid>
            
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Payment Status</Typography>
              <FlexBetween>
                <Button
                  variant={reservationData.advancePaymentDone ? "contained" : "outlined"}
                  color="primary"
                  onClick={() => setReservationData(prev => ({
                    ...prev,
                    advancePaymentDone: true
                  }))}
                  sx={{ mr: 2 }}
                >
                  Advance Payment Done
                </Button>
                
                <Button
                  variant={!reservationData.advancePaymentDone ? "contained" : "outlined"}
                  color="secondary"
                  onClick={() => setReservationData(prev => ({
                    ...prev,
                    advancePaymentDone: false
                  }))}
                >
                  Payment Pending
                </Button>
              </FlexBetween>
              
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
          </Grid>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default ConfirmationStep;
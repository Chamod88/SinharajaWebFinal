import React from "react";
import {
  Card,
  CardContent,
  Divider,
  Grid,
  Button,
  TextField,
  Typography,
} from "@mui/material";
import { Search } from "@mui/icons-material";

const CustomerDetailsCard = ({ 
  invoiceData, 
  handleChange, 
  handleOpenReservationDialog, 
  isEditMode 
}) => {
  return (
    <Grid item xs={12} md={6} sx={{ mb: 3 }}>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Customer Details
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<Search />}
                onClick={handleOpenReservationDialog}
                disabled={isEditMode} // Disable in edit mode
                sx={{ mb: 2 }}
              >
                Select from Reservations
              </Button>
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Customer Name"
                name="customerName"
                value={invoiceData.customerName}
                onChange={handleChange}
                fullWidth
                required
                margin="normal"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Email"
                name="customerEmail"
                value={invoiceData.customerEmail}
                onChange={handleChange}
                fullWidth
                required
                margin="normal"
                type="email"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                label="Phone"
                name="customerPhone"
                value={invoiceData.customerPhone}
                onChange={handleChange}
                fullWidth
                margin="normal"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Address"
                name="customerAddress"
                value={invoiceData.customerAddress}
                onChange={handleChange}
                fullWidth
                multiline
                rows={3}
                margin="normal"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default CustomerDetailsCard;
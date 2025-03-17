import React from "react";
import {
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Divider,
  Paper,
  useTheme,
} from "@mui/material";

const PackagesAddOnsStep = ({ 
  reservationData, 
  handleChange, 
  handleAddOnToggle,
  packages,
  addOns
}) => {
  const theme = useTheme();

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Package Selection
        </Typography>
      </Grid>
      
      <Grid item xs={12}>
        <FormControl fullWidth>
          <InputLabel>Package</InputLabel>
          <Select
            name="packageId"
            value={reservationData.packageId}
            label="Package"
            onChange={handleChange}
          >
            {packages.map((pkg) => (
              <MenuItem key={pkg.id} value={pkg.id}>
                {pkg.name} {pkg.price > 0 ? `(+$${pkg.price}/night)` : ''}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      
      <Grid item xs={12}>
        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" gutterBottom>
          Add-Ons
        </Typography>
      </Grid>
      
      <Grid item xs={12}>
        <Grid container spacing={2}>
          {addOns.map((addon) => (
            <Grid item xs={12} sm={6} md={3} key={addon.id}>
              <Paper
                elevation={reservationData.addOns.includes(addon.id) ? 8 : 1}
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  borderColor: reservationData.addOns.includes(addon.id) 
                    ? theme.palette.primary.main 
                    : 'transparent',
                  borderWidth: '2px',
                  borderStyle: 'solid',
                  bgcolor: reservationData.addOns.includes(addon.id) 
                    ? `${theme.palette.primary.light}10` 
                    : 'background.paper',
                }}
                onClick={() => handleAddOnToggle(addon.id)}
              >
                <Typography variant="subtitle1">{addon.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  +${addon.price}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Grid>
    </Grid>
  );
};

export default PackagesAddOnsStep;
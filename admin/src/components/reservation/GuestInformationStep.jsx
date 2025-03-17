import React from "react";
import {
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";

const GuestInformationStep = ({ reservationData, handleChange }) => {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          required
          label="First Name"
          name="firstName"
          value={reservationData.firstName}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Last Name"
          name="lastName"
          value={reservationData.lastName}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          required
          label="Email"
          name="email"
          type="email"
          value={reservationData.email}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Phone"
          name="phone"
          value={reservationData.phone}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>ID Type</InputLabel>
          <Select
            name="idType"
            value={reservationData.idType}
            label="ID Type"
            onChange={handleChange}
          >
            <MenuItem value="passport">Passport</MenuItem>
            <MenuItem value="drivingLicense">Driving License</MenuItem>
            <MenuItem value="nationalId">National ID</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="ID Number"
          name="idNumber"
          type="text"
          value={reservationData.idNumber}
          onChange={handleChange}
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Address"
          name="address"
          multiline
          rows={2}
          value={reservationData.address}
          onChange={handleChange}
        />
      </Grid>
    </Grid>
  );
};

export default GuestInformationStep;
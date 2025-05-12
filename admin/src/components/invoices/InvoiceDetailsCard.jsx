import React from "react";
import {
  Card,
  CardContent,
  Divider,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

const InvoiceDetailsCard = ({ invoiceData, handleChange, handleDateChange }) => {
  return (
    <Grid item xs={12} md={6} sx={{ mb: 3 }}>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Invoice Details
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Issue Date"
                  value={invoiceData.issueDate}
                  onChange={(newDate) => {
                    handleDateChange("issueDate")(newDate);
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      margin: "normal",
                      required: true,
                      error: !invoiceData.issueDate,
                      helperText: !invoiceData.issueDate
                        ? "Issue date is required"
                        : "",
                    },
                  }}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12} sm={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Due Date"
                  value={invoiceData.dueDate}
                  onChange={(newDate) => {
                    handleDateChange("dueDate")(newDate);
                  }}
                  minDate={invoiceData.issueDate}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      margin: "normal",
                      required: true,
                      error: !invoiceData.dueDate,
                      helperText: !invoiceData.dueDate
                        ? "Due date is required"
                        : "",
                    },
                  }}
                />
              </LocalizationProvider>
            </Grid>

            {invoiceData.reservationNumber && (
              <Grid item xs={12}>
                <TextField
                  label="Reservation Number"
                  value={invoiceData.reservationNumber}
                  fullWidth
                  margin="normal"
                  InputProps={{
                    readOnly: true,
                  }}
                />
              </Grid>
            )}

            {/* Stay details if available */}
            {invoiceData.checkInDate && invoiceData.checkOutDate && (
              <>
                <Grid item xs={12} sm={6}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Check-in Date"
                      value={invoiceData.checkInDate}
                      onChange={handleDateChange("checkInDate")}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          margin: "normal",
                        },
                      }}
                    />
                  </LocalizationProvider>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Check-out Date"
                      value={invoiceData.checkOutDate}
                      onChange={handleDateChange("checkOutDate")}
                      minDate={invoiceData.checkInDate}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          margin: "normal",
                        },
                      }}
                    />
                  </LocalizationProvider>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Nights"
                    value={invoiceData.nights}
                    fullWidth
                    margin="normal"
                    InputProps={{
                      readOnly: true,
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Adults"
                    name="adults"
                    type="number"
                    value={invoiceData.adults}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                    InputProps={{
                      inputProps: {
                        min: 1,
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Children"
                    name="children"
                    type="number"
                    value={invoiceData.children}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                    InputProps={{
                      inputProps: {
                        min: 0,
                      },
                    }}
                  />
                </Grid>
              </>
            )}
          </Grid>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default InvoiceDetailsCard;
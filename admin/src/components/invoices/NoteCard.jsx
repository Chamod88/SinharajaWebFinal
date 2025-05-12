import React from "react";
import {
  Card,
  CardContent,
  Divider,
  Grid,
  TextField,
  Typography,
} from "@mui/material";

const NotesCard = ({ invoiceData, handleChange }) => {
  return (
    <Grid item xs={12} sx={{ mb: 3 }}>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Notes & Terms
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <TextField
            label="Invoice Notes"
            name="notes"
            value={invoiceData.notes}
            onChange={handleChange}
            fullWidth
            multiline
            rows={4}
            placeholder="Add notes, payment terms, or other information to appear on the invoice"
          />
        </CardContent>
      </Card>
    </Grid>
  );
};

export default NotesCard;
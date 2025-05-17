import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  FormControlLabel,
  Switch,
  MenuItem,
  Grid,
  Typography,
  CircularProgress,
  Box
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { format, addDays } from "date-fns";

const BlockDateDialog = ({
  open,
  onClose,
  onSubmit,
  selectedDate,
  isSubmitting = false,
  isUnblock = false
}) => {
  const initialEndDate = selectedDate ? addDays(selectedDate, 0) : addDays(new Date(), 0);
  
  const [startDate, setStartDate] = useState(selectedDate || new Date());
  const [endDate, setEndDate] = useState(initialEndDate);
  const [reason, setReason] = useState("");
  const [isRepeating, setIsRepeating] = useState(false);
  const [repeatPattern, setRepeatPattern] = useState("weekly");
  const [repeatUntil, setRepeatUntil] = useState(addDays(initialEndDate, 30));

  // Reset form when dialog opens
  useEffect(() => {
    if (open && selectedDate) {
      setStartDate(selectedDate);
      setEndDate(selectedDate);
      setReason("");
      setIsRepeating(false);
      setRepeatPattern("weekly");
      setRepeatUntil(addDays(selectedDate, 30));
    }
  }, [open, selectedDate]);

  const handleSubmit = () => {
    // Format dates to ISO strings for API
    const formattedData = {
      startDate: format(startDate, 'yyyy-MM-dd'),
      endDate: format(endDate, 'yyyy-MM-dd'),
      // Add time fields that backend expects
      startTime: "00:00",  // Default full day start
      endTime: "23:59",    // Default full day end
      isTimeSpecific: false, // We're blocking full days
      reason,
      isRepeating,
      repeatPattern,
      repeatUntil: isRepeating ? format(repeatUntil, 'yyyy-MM-dd') : undefined,
    };
    
    onSubmit(formattedData);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {isUnblock ? "Unblock Dates" : "Block Dates"}
        </DialogTitle>
        
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {/* Date Range */}
            <Grid item xs={12} md={6}>
              <DatePicker
                label="Start Date"
                value={startDate}
                onChange={(newDate) => {
                  setStartDate(newDate);
                  // If end date is before new start date, update it
                  if (endDate < newDate) {
                    setEndDate(newDate);
                  }
                }}
                renderInput={(params) => <TextField {...params} fullWidth />}
                minDate={new Date()}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <DatePicker
                label="End Date"
                value={endDate}
                onChange={setEndDate}
                renderInput={(params) => <TextField {...params} fullWidth />}
                minDate={startDate}
              />
            </Grid>
            
            {/* Reason field (only for blocking) */}
            {!isUnblock && (
              <Grid item xs={12}>
                <TextField
                  label="Reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  fullWidth
                  multiline
                  rows={2}
                  placeholder="Reason for blocking these dates"
                />
              </Grid>
            )}
            
            {/* Repeating options (only for blocking) */}
            {!isUnblock && (
              <>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={isRepeating}
                        onChange={(e) => setIsRepeating(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Set as repeating block"
                  />
                </Grid>
                
                {isRepeating && (
                  <>
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        label="Repeat Pattern"
                        value={repeatPattern}
                        onChange={(e) => setRepeatPattern(e.target.value)}
                        fullWidth
                      >
                        <MenuItem value="weekly">Weekly</MenuItem>
                        <MenuItem value="monthly">Monthly</MenuItem>
                        <MenuItem value="yearly">Yearly</MenuItem>
                      </TextField>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <DatePicker
                        label="Repeat Until"
                        value={repeatUntil}
                        onChange={setRepeatUntil}
                        renderInput={(params) => <TextField {...params} fullWidth />}
                        minDate={endDate}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Typography variant="caption" color="text.secondary">
                        This will block the selected date range and repeat it {repeatPattern} until {format(repeatUntil, 'MMMM dd, yyyy')}.
                      </Typography>
                    </Grid>
                  </>
                )}
              </>
            )}
          </Grid>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            color={isUnblock ? "primary" : "error"}
            variant="contained"
            disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
          >
            {isSubmitting
              ? (isUnblock ? "Unblocking..." : "Blocking...")
              : (isUnblock ? "Unblock Dates" : "Block Dates")
            }
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default BlockDateDialog;
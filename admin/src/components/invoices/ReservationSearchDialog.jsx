import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  InputAdornment,
  Box,
  CircularProgress,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import { format } from "date-fns";

const ReservationSearchDialog = ({
  open,
  onClose,
  searchReservation,
  setSearchReservation,
  reservationsData,
  isLoadingReservations,
  selectedReservation,
  handleSelectReservation,
  handleCreateFromReservation,
  isCreatingFromReservation,
  formatCurrency,
  theme,
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Select Reservation</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Search Reservations"
          fullWidth
          variant="outlined"
          value={searchReservation}
          onChange={(e) => setSearchReservation(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        {isLoadingReservations ? (
          <Box display="flex" justifyContent="center" py={3}>
            <CircularProgress />
          </Box>
        ) : !reservationsData ||
          !reservationsData.data ||
          reservationsData.data.length === 0 ? (
          <Typography color="text.secondary" align="center" py={3}>
            No reservations found
          </Typography>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: theme.palette.background.alt }}>
                  <TableCell>Reservation #</TableCell>
                  <TableCell>Guest</TableCell>
                  <TableCell>Dates</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reservationsData.data.map((reservation) => (
                  <TableRow key={reservation._id} hover>
                    <TableCell>{reservation.reservationNumber}</TableCell>
                    <TableCell>
                      {`${reservation.firstName} ${reservation.lastName}`}
                      <Typography variant="caption" display="block">
                        {reservation.email}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {format(
                        new Date(reservation.checkInDate),
                        "MMM dd, yyyy"
                      )}{" "}
                      -
                      {format(
                        new Date(reservation.checkOutDate),
                        "MMM dd, yyyy"
                      )}
                    </TableCell>
                    <TableCell>
                      {formatCurrency(reservation.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="contained"
                        size="small"
                        color="secondary"
                        onClick={() => handleSelectReservation(reservation)}
                      >
                        Select
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="white">Cancel</Button>
        {selectedReservation && (
          <Button
            onClick={handleCreateFromReservation}
            variant="contained"
            color="primary"
            disabled={isCreatingFromReservation}
          >
            {isCreatingFromReservation ? "Creating..." : "Create Direct"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ReservationSearchDialog;
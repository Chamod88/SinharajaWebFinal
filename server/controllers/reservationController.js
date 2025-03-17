// controllers/reservationController.js
import Reservation from '../models/Reservation.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { calculateTotalAmount } from '../utils/calculateTotalAmount.js';

/**
 * @desc    Create a new reservation
 * @route   POST /api/reservations
 * @access  Private
 */
export const createReservation = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    // ... other destructured properties
  } = req.body;

  // Validate check-in and check-out dates
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  
  if (checkIn >= checkOut) {
    return res.status(400).json({
      success: false,
      message: 'Check-out date must be after check-in date'
    });
  }
  
  // Check availability
  const { available, conflictingReservation } = await Reservation.checkAvailability(checkInDate, checkOutDate);
  
  if (!available) {
    return res.status(400).json({
      success: false,
      message: 'The villa is already reserved for these dates',
      reservation: {
        reservationNumber: conflictingReservation.reservationNumber,
        checkInDate: conflictingReservation.checkInDate,
        checkOutDate: conflictingReservation.checkOutDate
      }
    });
  }
  
  // Create the reservation
  const newReservation = await Reservation.create({
    firstName,
    lastName,
    email,
    // ... other properties
  });
  
  res.status(201).json({
    success: true,
    message: 'Reservation created successfully',
    data: newReservation
  });
});

// ... other controller methods would be converted similarly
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
    idType,
    idNumber,
    address,
    checkInDate,
    checkOutDate,
    adults,
    children,
    specialRequests,
    packageId,
    addOns,
    advancePaymentDone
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
  
  // Check availability (for a single villa setup)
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
  
  // Calculate total amount on the backend
  const totalAmount = calculateTotalAmount({
    checkInDate,
    checkOutDate,
    packageId,
    addOns
  });
  
  // Create the reservation
  const newReservation = await Reservation.create({
    firstName,
    lastName,
    email,
    phone,
    idType,
    idNumber,
    address,
    roomType: 'dome',
    roomNumber: 'villa-01',
    checkInDate,
    checkOutDate,
    adults,
    children,
    specialRequests,
    packageId: packageId || 'basic',
    addOns: addOns || [],
    status: advancePaymentDone ? 'confirmed' : 'pending',
    advancePaymentDone,
    totalAmount,
    createdBy: req.user?.id || 'system'
  });
  
  res.status(201).json({
    success: true,
    message: 'Reservation created successfully',
    data: newReservation
  });
});

/**
 * @desc    Get all reservations with filtering, sorting, and pagination
 * @route   GET /api/reservations
 * @access  Private
 */
export const getReservations = asyncHandler(async (req, res) => {
  // Extract query parameters
  const { 
    page = 1, 
    pageSize = 20, 
    sort, 
    search,
    status,
    startDate,
    endDate 
  } = req.query;
  
  // Build query
  const query = {};
  
  // Filter by status if provided
  if (status) {
    query.status = status;
  }
  
  // Filter by date range if provided
  if (startDate || endDate) {
    query.checkInDate = {};
    if (startDate) query.checkInDate.$gte = new Date(startDate);
    if (endDate) query.checkInDate.$lte = new Date(endDate);
  }
  
  // Search by name, email, or reservation number
  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { reservationNumber: { $regex: search, $options: 'i' } }
    ];
  }
  
  // Calculate pagination parameters
  const skip = (parseInt(page) - 1) * parseInt(pageSize);
  
  // Determine sort order
  let sortOptions = { createdAt: -1 }; // Default sort
  if (sort) {
    try {
      sortOptions = JSON.parse(sort);
    } catch (error) {
      console.error('Invalid sort parameter', error);
    }
  }
  
  // Execute query with pagination
  const reservations = await Reservation.find(query)
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(pageSize));
  
  // Get total count for pagination info
  const total = await Reservation.countDocuments(query);
  
  res.status(200).json({
    success: true,
    count: reservations.length,
    total,
    pagination: {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      pageCount: Math.ceil(total / parseInt(pageSize))
    },
    data: reservations
  });
});

/**
 * @desc    Get single reservation by ID
 * @route   GET /api/reservations/:id
 * @access  Private
 */
export const getReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  
  if (!reservation) {
    return res.status(404).json({
      success: false,
      message: 'Reservation not found'
    });
  }
  
  res.status(200).json({
    success: true,
    data: reservation
  });
});

/**
 * @desc    Update reservation
 * @route   PUT /api/reservations/:id
 * @access  Private
 */
export const updateReservation = asyncHandler(async (req, res) => {
  let reservation = await Reservation.findById(req.params.id);
  
  if (!reservation) {
    return res.status(404).json({
      success: false,
      message: 'Reservation not found'
    });
  }
  
  // If dates are being updated, check for conflicting reservations
  if (req.body.checkInDate || req.body.checkOutDate) {
    const checkInDate = req.body.checkInDate || reservation.checkInDate;
    const checkOutDate = req.body.checkOutDate || reservation.checkOutDate;
    
    // Validate check-in and check-out dates
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    
    if (checkIn >= checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }
    
    // Check for conflicts with other reservations
    const { available, conflictingReservation } = await Reservation.checkAvailability(
      checkInDate, 
      checkOutDate, 
      req.params.id
    );
    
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
  }
  
  // Check if total amount needs to be recalculated
  if (req.body.checkInDate || req.body.checkOutDate || req.body.packageId || req.body.addOns) {
    req.body.totalAmount = calculateTotalAmount({
      checkInDate: req.body.checkInDate || reservation.checkInDate,
      checkOutDate: req.body.checkOutDate || reservation.checkOutDate,
      packageId: req.body.packageId || reservation.packageId,
      addOns: req.body.addOns || reservation.addOns
    });
  }
  
  // Update status based on payment status
  if (req.body.advancePaymentDone !== undefined && req.body.advancePaymentDone === true) {
    req.body.status = 'confirmed';
  }
  
  // Update the reservation
  reservation = await Reservation.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );
  
  res.status(200).json({
    success: true,
    message: 'Reservation updated successfully',
    data: reservation
  });
});

/**
 * @desc    Delete reservation
 * @route   DELETE /api/reservations/:id
 * @access  Private
 */
export const deleteReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  
  if (!reservation) {
    return res.status(404).json({
      success: false,
      message: 'Reservation not found'
    });
  }
  
  await reservation.deleteOne();
  
  res.status(200).json({
    success: true,
    message: 'Reservation deleted successfully',
    data: {}
  });
});

/**
 * @desc    Cancel reservation
 * @route   PATCH /api/reservations/:id/cancel
 * @access  Private
 */
export const cancelReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  
  if (!reservation) {
    return res.status(404).json({
      success: false,
      message: 'Reservation not found'
    });
  }
  
  // Check if reservation can be cancelled
  if (['checkedIn', 'checkedOut', 'cancelled'].includes(reservation.status)) {
    return res.status(400).json({
      success: false,
      message: `Reservation cannot be cancelled when in ${reservation.status} status`
    });
  }
  
  // Update status to cancelled
  reservation.status = 'cancelled';
  await reservation.save();
  
  res.status(200).json({
    success: true,
    message: 'Reservation cancelled successfully',
    data: reservation
  });
});
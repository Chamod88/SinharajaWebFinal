// controllers/reservationController.js
import Reservation from "../models/Reservation.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { calculateTotalAmount } from "../utils/calculateTotalAmount.js";
import { startOfMonth, endOfMonth, format } from "date-fns";
import {
    normalizeDate,
    calculateNights,
    formatDateForDisplay,
} from "../utils/dateUtils.js";

/**
 * @desc    Create a new reservation
 * @route   POST /api/reservations
 * @access  Private
 */
// controllers/reservationController.js
// Modified createReservation function to normalize date objects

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
        checkInTime,
        checkOutTime,
        adults,
        children,
        specialRequests,
        packageId,
        packagePrice, // Add this to receive package price from frontend
        addOns,
        addOnPrices, // Add this to receive add-on prices from frontend
        advancePaymentDone,
        totalAmount, // Use the provided totalAmount from frontend
    } = req.body;

    // Normalize the dates by setting the time component to 00:00:00
    // This ensures date comparison works consistently
    const normalizeDate = (dateStr) => {
        const date = new Date(dateStr);
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    };

    // Normalize check-in and check-out dates for comparison
    const checkIn = normalizeDate(checkInDate);
    const checkOut = normalizeDate(checkOutDate);

    // Compare normalized dates
    if (checkOut < checkIn) {
        return res.status(400).json({
            success: false,
            message:
                "Check-out date must be after or on the same day as check-in date",
        });
    }

    // Special validation for same-day bookings with times
    const isSameDay = checkIn.getTime() === checkOut.getTime();
    if (isSameDay) {
        const inTimeParts = checkInTime.split(":").map(Number);
        const outTimeParts = checkOutTime.split(":").map(Number);

        const inTimeMinutes = inTimeParts[0] * 60 + inTimeParts[1];
        const outTimeMinutes = outTimeParts[0] * 60 + outTimeParts[1];

        if (outTimeMinutes <= inTimeMinutes) {
            return res.status(400).json({
                success: false,
                message:
                    "For same-day bookings, check-out time must be after check-in time",
            });
        }
    }

    // Check availability with time parameters
    const { available, conflictingReservation } =
        await Reservation.checkAvailability(
            checkInDate,
            checkOutDate,
            checkInTime || "14:00",
            checkOutTime || "12:00"
        );

    if (!available) {
        return res.status(400).json({
            success: false,
            message: "The villa is already reserved for these dates",
            reservation: conflictingReservation
                ? {
                      reservationNumber:
                          conflictingReservation.reservationNumber,
                      checkInDate: conflictingReservation.checkInDate,
                      checkOutDate: conflictingReservation.checkOutDate,
                      checkInTime: conflictingReservation.checkInTime,
                      checkOutTime: conflictingReservation.checkOutTime,
                  }
                : null,
        });
    }

    // Calculate total amount on the backend
    const calculatedTotalAmount =
        totalAmount ||
        calculateTotalAmount({
            checkInDate,
            checkOutDate,
            packagePrice,
            addOnPrices,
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
        roomType: "dome",
        roomNumber: "villa-01",
        checkInDate,
        checkOutDate,
        checkInTime: checkInTime || "14:00",
        checkOutTime: checkOutTime || "12:00",
        adults,
        children,
        specialRequests,
        packageId: packageId || "basic",
        addOns: addOns || [],
        status: advancePaymentDone ? "confirmed" : "pending",
        advancePaymentDone,
        totalAmount: calculatedTotalAmount,
        createdBy: req.user?.id || "system",
    });

    res.status(201).json({
        success: true,
        message: "Reservation created successfully",
        data: newReservation,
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
        page = 0, // For MUI Tables, page index starts from 0
        pageSize = 10,
        sort = '{"createdAt":-1}',
        search = "",
        status = "",
        startDate = "",
        endDate = "",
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

    // Search by name, email, phone, or reservation number
    if (search) {
        query.$or = [
            { firstName: { $regex: search, $options: "i" } },
            { lastName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
            { reservationNumber: { $regex: search, $options: "i" } },
        ];
    }

    // Calculate pagination parameters
    const skip = parseInt(page) * parseInt(pageSize);

    // Determine sort order
    let sortOptions = { createdAt: -1 }; // Default sort
    if (sort) {
        try {
            sortOptions = JSON.parse(sort);
        } catch (error) {
            console.error("Invalid sort parameter", error);
        }
    }

    try {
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
                pageCount: Math.ceil(total / parseInt(pageSize)),
            },
            data: reservations,
        });
    } catch (error) {
        console.error("Error fetching reservations:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching reservations",
            error: error.message,
        });
    }
});

/**
 * @desc    Delete reservation
 * @route   DELETE /api/reservations/:id
 * @access  Private/Admin
 */
export const deleteReservation = asyncHandler(async (req, res) => {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
        return res.status(404).json({
            success: false,
            message: "Reservation not found",
        });
    }

    // Check if reservation is in a state that allows deletion
    if (reservation.status === "checkedIn") {
        return res.status(400).json({
            success: false,
            message: "Cannot delete a reservation that is currently checked in",
        });
    }

    await reservation.deleteOne();

    res.status(200).json({
        success: true,
        message: "Reservation deleted successfully",
        data: {},
    });
});

/**
 * @desc    Update reservation status
 * @route   PATCH /api/reservations/:id
 * @access  Private
 */
export const updateReservation = asyncHandler(async (req, res) => {
    let reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
        return res.status(404).json({
            success: false,
            message: "Reservation not found",
        });
    }

    // If only updating status, validate the status transition
    if (req.body.status && Object.keys(req.body).length === 1) {
        const currentStatus = reservation.status;
        const newStatus = req.body.status;

        // Validate status transitions
        const invalidTransitions = {
            cancelled: ["checkedIn", "checkedOut"],
            checkedOut: ["pending", "confirmed", "checkedIn", "cancelled"],
        };

        if (invalidTransitions[currentStatus]?.includes(newStatus)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from ${currentStatus} to ${newStatus}`,
            });
        }

        // If transition from another status to confirmed, set advancePaymentDone to true
        if (newStatus === "confirmed" && currentStatus !== "confirmed") {
            req.body.advancePaymentDone = true;
        }
    }

    // If dates or times are being updated, check for conflicting reservations
    if (
        req.body.checkInDate ||
        req.body.checkOutDate ||
        req.body.checkInTime ||
        req.body.checkOutTime
    ) {
        const checkInDate = req.body.checkInDate || reservation.checkInDate;
        const checkOutDate = req.body.checkOutDate || reservation.checkOutDate;
        const checkInTime =
            req.body.checkInTime || reservation.checkInTime || "14:00";
        const checkOutTime =
            req.body.checkOutTime || reservation.checkOutTime || "12:00";

        // Validate check-in and check-out dates
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        if (checkIn > checkOut) {
            return res.status(400).json({
                success: false,
                message: "Check-out date must be after check-in date",
            });
        }

        // Check for same-day reservation with proper time validation
        if (
            checkIn.getFullYear() === checkOut.getFullYear() &&
            checkIn.getMonth() === checkOut.getMonth() &&
            checkIn.getDate() === checkOut.getDate()
        ) {
            // Convert times to minutes for comparison
            const inTimeParts = checkInTime.split(":").map(Number);
            const outTimeParts = checkOutTime.split(":").map(Number);
            const inTimeMinutes = inTimeParts[0] * 60 + inTimeParts[1];
            const outTimeMinutes = outTimeParts[0] * 60 + outTimeParts[1];

            if (outTimeMinutes <= inTimeMinutes) {
                return res.status(400).json({
                    success: false,
                    message:
                        "For same-day reservations, check-out time must be after check-in time",
                });
            }
        }

        // Check for conflicts with other reservations
        const { available, conflictingReservation } =
            await Reservation.checkAvailability(
                checkInDate,
                checkOutDate,
                checkInTime,
                checkOutTime,
                req.params.id // Exclude current reservation from check
            );

        if (!available) {
            return res.status(400).json({
                success: false,
                message:
                    "The villa is already reserved for these dates and times",
                reservation: {
                    reservationNumber: conflictingReservation.reservationNumber,
                    checkInDate: conflictingReservation.checkInDate,
                    checkOutDate: conflictingReservation.checkOutDate,
                    checkInTime: conflictingReservation.checkInTime,
                    checkOutTime: conflictingReservation.checkOutTime,
                },
            });
        }
    }

    // Check if total amount needs to be recalculated
    // In updateReservation function
    // Check if total amount needs to be recalculated
    if (
        req.body.checkInDate ||
        req.body.checkOutDate ||
        req.body.packageId ||
        req.body.packagePrice ||
        req.body.addOns ||
        req.body.addOnPrices
    ) {
        // If totalAmount is explicitly provided in the request, use it
        if (req.body.totalAmount !== undefined) {
            // Use the provided totalAmount
        } else {
            // Calculate based on the updated data
            req.body.totalAmount = calculateTotalAmount({
                checkInDate: req.body.checkInDate || reservation.checkInDate,
                checkOutDate: req.body.checkOutDate || reservation.checkOutDate,
                packagePrice: req.body.packagePrice || 0,
                addOnPrices: req.body.addOnPrices || [],
            });
        }
    }

    // Update the reservation
    reservation = await Reservation.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    res.status(200).json({
        success: true,
        message: "Reservation updated successfully",
        data: reservation,
    });
});

/**
 * @desc    Cancel reservation
 * @route   PATCH /api/reservations/:id/cancel
 * @access  Private
 */
export const cancelReservation = asyncHandler(async (req, res) => {
    try {
        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: "Reservation not found",
            });
        }

        // Check if reservation can be cancelled
        if (["checkedOut", "cancelled"].includes(reservation.status)) {
            return res.status(400).json({
                success: false,
                message: `Reservation cannot be cancelled when in ${reservation.status} status`,
            });
        }

        // Get current date to determine cancellation period
        const currentDate = new Date();
        const checkInDate = new Date(reservation.checkInDate);
        const daysDifference = Math.ceil(
            (checkInDate - currentDate) / (1000 * 60 * 60 * 24)
        );

        // Apply cancellation policy if needed
        // This is a simplified example - implement your specific cancellation policy here
        let cancellationFee = 0;
        if (daysDifference <= 1) {
            // Less than 24 hours before check-in: 100% fee
            cancellationFee = reservation.totalAmount;
        } else if (daysDifference <= 3) {
            // 1-3 days before check-in: 50% fee
            cancellationFee = reservation.totalAmount * 0.5;
        } else if (daysDifference <= 7) {
            // 3-7 days before check-in: 25% fee
            cancellationFee = reservation.totalAmount * 0.25;
        }

        // Update reservation status to cancelled
        reservation.status = "cancelled";
        reservation.cancellationDate = currentDate;
        reservation.cancellationFee = cancellationFee;
        reservation.cancellationReason =
            req.body.reason || "No reason provided";
        reservation.cancelledBy = req.user?.id || "system";

        await reservation.save();

        res.status(200).json({
            success: true,
            message: "Reservation cancelled successfully",
            data: {
                reservation,
                cancellationDetails: {
                    cancellationDate: currentDate,
                    cancellationFee,
                    daysBeforeCheckIn: daysDifference,
                },
            },
        });
    } catch (error) {
        console.error("Error cancelling reservation:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error cancelling reservation",
            error: error.message,
        });
    }
});

/**
 * @desc    Get single reservation by ID
 * @route   GET /api/reservations/:id
 * @access  Private
 */
export const getReservation = asyncHandler(async (req, res) => {
    try {
        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: "Reservation not found",
            });
        }

        // Calculate additional details if needed
        const checkIn = new Date(reservation.checkInDate);
        const checkOut = new Date(reservation.checkOutDate);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

        // Create response object with calculated fields
        const reservationResponse = {
            ...reservation.toObject(),
            nights,
        };

        res.status(200).json({
            success: true,
            data: reservationResponse,
        });
    } catch (error) {
        console.error("Error fetching reservation:", error);

        // Handle CastError for invalid ObjectId
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid reservation ID format",
            });
        }

        res.status(500).json({
            success: false,
            message: "Error fetching reservation",
            error: error.message,
        });
    }
});

/**
 * @desc    Get monthly reservation statistics for dashboard
 * @route   GET /api/reservations/monthly-stats
 * @access  Private/Admin
 */
export const getMonthlyStats = asyncHandler(async (req, res) => {
    const { month, year } = req.query;

    // Default to current month if not specified
    const targetDate = new Date();
    if (month && !isNaN(parseInt(month))) {
        targetDate.setMonth(parseInt(month) - 1); // Month is 0-indexed in JavaScript
    }

    if (year && !isNaN(parseInt(year))) {
        targetDate.setFullYear(parseInt(year));
    }

    const monthStart = startOfMonth(targetDate);
    const monthEnd = endOfMonth(targetDate);

    try {
        // Query for current month's reservations
        const monthlyReservations = await Reservation.find({
            $or: [
                // Check-in within this month
                { checkInDate: { $gte: monthStart, $lte: monthEnd } },
                // Check-out within this month
                { checkOutDate: { $gte: monthStart, $lte: monthEnd } },
                // Spanning this month
                {
                    checkInDate: { $lte: monthStart },
                    checkOutDate: { $gte: monthEnd },
                },
            ],
        }).lean();

        // Count reservations by status
        const pendingCount = monthlyReservations.filter(
            (r) => r.status === "pending"
        ).length;
        const confirmedCount = monthlyReservations.filter(
            (r) => r.status === "confirmed"
        ).length;
        const checkedInCount = monthlyReservations.filter(
            (r) => r.status === "checkedIn"
        ).length;
        const checkedOutCount = monthlyReservations.filter(
            (r) => r.status === "checkedOut"
        ).length;
        const completedCount = checkedInCount + checkedOutCount;
        const cancelledCount = monthlyReservations.filter(
            (r) => r.status === "cancelled"
        ).length;

        // Calculate total revenue
        const totalRevenue = monthlyReservations
            .filter((r) =>
                ["confirmed", "checkedIn", "checkedOut"].includes(r.status)
            )
            .reduce(
                (total, reservation) => total + (reservation.totalAmount || 0),
                0
            );

        // Return statistics
        res.status(200).json({
            success: true,
            data: {
                month: format(targetDate, "MMMM yyyy"),
                totalReservations: monthlyReservations.length,
                statusCounts: {
                    pending: pendingCount,
                    confirmed: confirmedCount,
                    checkedIn: checkedInCount,
                    checkedOut: checkedOutCount,
                    completed: completedCount,
                    cancelled: cancelledCount,
                },
                totalRevenue,
                pendingReservations: monthlyReservations
                    .filter((r) => r.status === "pending")
                    .sort(
                        (a, b) =>
                            new Date(a.checkInDate) - new Date(b.checkInDate)
                    ),
                confirmedReservations: monthlyReservations
                    .filter((r) => r.status === "confirmed")
                    .sort(
                        (a, b) =>
                            new Date(a.checkInDate) - new Date(b.checkInDate)
                    ),
                completedReservations: monthlyReservations
                    .filter((r) =>
                        ["checkedIn", "checkedOut"].includes(r.status)
                    )
                    .sort(
                        (a, b) =>
                            new Date(a.checkInDate) - new Date(b.checkInDate)
                    ),
            },
        });
    } catch (error) {
        console.error("Error fetching monthly statistics:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching monthly statistics",
            error: error.message,
        });
    }
});

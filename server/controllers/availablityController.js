// controllers/availabilityController.js
import asyncHandler from "../middleware/asyncHandler.js";
import Availability from "../models/Availablity.js";
import Reservation from "../models/Reservation.js";
import {
    addDays,
    eachDayOfInterval,
    format,
    isSameDay,
    parseISO,
} from "date-fns";

/**
 * @desc    Check availability for a date range
 * @route   POST /api/availability/check
 * @access  Public
 */
export const checkAvailability = asyncHandler(async (req, res) => {
    const { checkInDate, checkOutDate } = req.body;

    // Parse dates
    const startDate = new Date(checkInDate);
    const endDate = new Date(checkOutDate);

    // Date validation
    if (startDate >= endDate) {
        return res.status(400).json({
            success: false,
            message: "Check-out date must be after check-in date",
        });
    }

    try {
        // Check if there are any reservations that conflict with these dates
        const existingReservations = await Reservation.find({
            status: { $nin: ["cancelled", "checkedOut"] },
            $or: [
                // Check-in date falls within existing reservation
                {
                    checkInDate: { $lte: startDate },
                    checkOutDate: { $gt: startDate },
                },
                // Check-out date falls within existing reservation
                {
                    checkInDate: { $lt: endDate },
                    checkOutDate: { $gte: endDate },
                },
                // The new reservation completely overlaps an existing one
                {
                    checkInDate: { $gte: startDate },
                    checkOutDate: { $lte: endDate },
                },
            ],
        }).lean();

        // Check blocked dates in the availability collection
        const { isAvailable, unavailableDates } =
            await Availability.checkAvailability(startDate, endDate);

        // Get all dates in the range
        const dateRange = eachDayOfInterval({
            start: startDate,
            end: addDays(endDate, -1),
        });

        // Check if the villa is already booked
        const isAlreadyBooked = existingReservations.length > 0;

        // Format response
        const response = {
            success: true,
            isAvailable: isAvailable && !isAlreadyBooked,
            checkInDate: format(startDate, "yyyy-MM-dd"),
            checkOutDate: format(endDate, "yyyy-MM-dd"),
            dates: dateRange.map((date) => format(date, "yyyy-MM-dd")),
            message:
                isAvailable && !isAlreadyBooked
                    ? "Villa is available for your selected dates"
                    : "Villa is not available for the selected dates",
        };

        // Add details about why it's unavailable
        if (!response.isAvailable) {
            if (isAlreadyBooked) {
                response.reason = "The villa is already booked for these dates";
                response.existingReservation =
                    existingReservations[0]?.reservationNumber;
            } else {
                response.reason = "The villa is blocked for these dates";
                response.blockedDates = unavailableDates;
            }
        }

        res.status(200).json(response);
    } catch (error) {
        console.error("Error checking availability:", error);
        res.status(500).json({
            success: false,
            message: "Error checking availability",
            error: error.message,
        });
    }
});

/**
 * @desc    Get availability calendar for admin view
 * @route   GET /api/availability/calendar
 * @access  Private/Admin
 */
export const getAvailabilityCalendar = asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;

    // In your controller
    console.log("Received date range:", startDate, endDate);

    // Default to current month if dates not provided
    const start = startDate ? new Date(startDate) : new Date();
    start.setDate(1); // First day of month
    start.setHours(0, 0, 0, 0);

    const end = endDate ? new Date(endDate) : new Date(start);
    end.setMonth(end.getMonth() + 1);
    end.setDate(0); // Last day of month
    end.setHours(23, 59, 59, 999);

    try {
        // Get all reservations in the date range
        const reservations = await Reservation.find({
            $or: [
                { checkInDate: { $lte: end, $gte: start } },
                { checkOutDate: { $lte: end, $gte: start } },
                {
                    checkInDate: { $lte: start },
                    checkOutDate: { $gte: end },
                },
            ],
            status: { $nin: ["cancelled"] },
        }).lean();

        // Get all explicitly blocked dates
        const blockedDates = await Availability.find({
            date: { $gte: start, $lte: end },
            isBlocked: true,
        }).lean();

        // Format reservations for calendar
        const calendarEvents = [];

        // Add reservations to events
        reservations.forEach((reservation) => {
            const checkIn = new Date(reservation.checkInDate);
            const checkOut = new Date(reservation.checkOutDate);

            // Adjust to ensure it fits within the requested range
            const eventStart = checkIn < start ? start : checkIn;
            const eventEnd = checkOut > end ? end : checkOut;

            calendarEvents.push({
                id: `reservation-${reservation._id}`,
                title: `${reservation.firstName} ${reservation.lastName}`,
                start: eventStart,
                end: eventEnd,
                reservation: {
                    id: reservation._id,
                    number: reservation.reservationNumber,
                    guestName: `${reservation.firstName} ${reservation.lastName}`,
                    status: reservation.status,
                },
                color: getStatusColor(reservation.status),
            });
        });

        // Add blocked dates to events
        blockedDates.forEach((block) => {
            calendarEvents.push({
                id: `block-${block._id}`,
                title: block.blockReason || "Blocked",
                start: block.date,
                end: addDays(block.date, 1),
                isBlocked: true,
                reason: block.blockReason,
                color: "#e57373", // Light red for blocked dates
            });
        });

        res.status(200).json({
            success: true,
            data: {
                events: calendarEvents,
            },
        });
    } catch (error) {
        console.error("Error fetching availability calendar:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching availability calendar",
            error: error.message,
        });
    }
});

/**
 * @desc    Block dates
 * @route   POST /api/availability/block
 * @access  Private/Admin
 */
export const blockDates = asyncHandler(async (req, res) => {
    const {
        startDate,
        endDate,
        reason,
        isRepeating,
        repeatPattern,
        repeatUntil,
    } = req.body;

    try {
        const start = new Date(startDate);
        const end = new Date(endDate);

        // Generate dates to block
        let datesToBlock = eachDayOfInterval({ start, end });

        // Generate repeating dates if needed
        if (isRepeating && repeatUntil) {
            const repeatEndDate = new Date(repeatUntil);
            const additionalDates = generateRepeatingDates(
                start,
                end,
                repeatEndDate,
                repeatPattern
            );

            datesToBlock = [...datesToBlock, ...additionalDates];
        }

        // Create availability records for each date
        const availabilityRecords = datesToBlock.map((date) => ({
            date,
            isAvailable: false,
            isBlocked: true,
            blockReason: reason || "Administratively blocked",
            createdBy: req.user?.id || "system",
            updatedBy: req.user?.id || "system",
        }));

        // Use bulk operation to create/update availability records
        await Availability.bulkUpdateAvailability(availabilityRecords);

        res.status(200).json({
            success: true,
            message: `Successfully blocked ${datesToBlock.length} dates`,
            count: datesToBlock.length,
        });
    } catch (error) {
        console.error("Error blocking dates:", error);
        res.status(500).json({
            success: false,
            message: "Error blocking dates",
            error: error.message,
        });
    }
});

/**
 * @desc    Unblock previously blocked dates
 * @route   POST /api/availability/unblock
 * @access  Private/Admin
 */
export const unblockDates = asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.body;

    try {
        // Date range to unblock
        const start = new Date(startDate);
        const end = new Date(endDate);

        // Update availability records to unblock dates
        const result = await Availability.updateMany(
            {
                date: { $gte: start, $lte: end },
                isBlocked: true,
            },
            {
                $set: {
                    isBlocked: false,
                    isAvailable: true,
                    updatedBy: req.user?.id || "system",
                },
                $unset: { blockReason: "" },
            }
        );

        res.status(200).json({
            success: true,
            message: `Successfully unblocked dates`,
            count: result.modifiedCount,
        });
    } catch (error) {
        console.error("Error unblocking dates:", error);
        res.status(500).json({
            success: false,
            message: "Error unblocking dates",
            error: error.message,
        });
    }
});

/**
 * @desc    Get availability for a specific period (for front-end calendar)
 * @route   GET /api/availability/period
 * @access  Private
 */
export const getAvailabilityForPeriod = asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
        return res.status(400).json({
            success: false,
            message: "Please provide startDate and endDate",
        });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    try {
        // Get existing reservations for the date range
        const reservations = await Reservation.find({
            status: { $nin: ["cancelled", "checkedOut"] },
            $or: [
                { checkInDate: { $lte: end, $gte: start } },
                { checkOutDate: { $lte: end, $gte: start } },
                {
                    checkInDate: { $lte: start },
                    checkOutDate: { $gte: end },
                },
            ],
        }).lean();

        // Get explicitly blocked dates
        const blockedDates = await Availability.find({
            date: { $gte: start, $lte: end },
            $or: [{ isAvailable: false }, { isBlocked: true }],
        }).lean();

        // Create a map of unavailable dates
        const unavailableDatesMap = {};

        // Process reservations to mark dates as unavailable
        reservations.forEach((reservation) => {
            const resStart = new Date(reservation.checkInDate);
            const resEnd = new Date(reservation.checkOutDate);

            // Mark each day of the reservation
            const reservationDates = eachDayOfInterval({
                start: resStart < start ? start : resStart,
                end: resEnd > end ? end : resEnd,
            });

            reservationDates.forEach((date) => {
                const dateStr = format(date, "yyyy-MM-dd");
                if (!unavailableDatesMap[dateStr]) {
                    unavailableDatesMap[dateStr] = {
                        date: dateStr,
                        isReservation: true,
                        reservationNumber: reservation.reservationNumber,
                        guestName: `${reservation.firstName} ${reservation.lastName}`,
                    };
                }
            });
        });

        // Process blocked dates
        blockedDates.forEach((block) => {
            const dateStr = format(block.date, "yyyy-MM-dd");
            if (!unavailableDatesMap[dateStr]) {
                unavailableDatesMap[dateStr] = {
                    date: dateStr,
                    isBlocked: true,
                    reason: block.blockReason || "Blocked",
                };
            }
        });

        // Generate availability data for each day in the range
        const dateRange = eachDayOfInterval({ start, end });
        const availabilityData = dateRange.map((date) => {
            const dateStr = format(date, "yyyy-MM-dd");
            const isUnavailable = unavailableDatesMap[dateStr];

            return {
                date: dateStr,
                isAvailable: !isUnavailable,
                ...(isUnavailable || {}),
            };
        });

        res.status(200).json({
            success: true,
            data: availabilityData,
            dateRange: {
                start: format(start, "yyyy-MM-dd"),
                end: format(end, "yyyy-MM-dd"),
            },
        });
    } catch (error) {
        console.error("Error fetching availability for period:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching availability",
            error: error.message,
        });
    }
});

// Helper function to generate repeating dates
function generateRepeatingDates(
    startDate,
    endDate,
    repeatUntil,
    repeatPattern
) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const until = new Date(repeatUntil);
    const dates = [];

    // Calculate duration of the blocked period in days
    const durationInDays = Math.round((end - start) / (1000 * 60 * 60 * 24));

    let currentStart = new Date(start);

    while (currentStart <= until) {
        // Move to the next period based on pattern
        if (repeatPattern === "weekly") {
            currentStart = addDays(currentStart, 7);
        } else if (repeatPattern === "monthly") {
            currentStart = new Date(currentStart);
            currentStart.setMonth(currentStart.getMonth() + 1);
        } else if (repeatPattern === "yearly") {
            currentStart = new Date(currentStart);
            currentStart.setFullYear(currentStart.getFullYear() + 1);
        }

        // If we've gone past the repeat-until date, break
        if (currentStart > until) break;

        // Calculate the end date for this period
        const currentEnd = addDays(currentStart, durationInDays);

        // Add all dates in this period
        const periodDates = eachDayOfInterval({
            start: currentStart,
            end: currentEnd > until ? until : currentEnd,
        });

        dates.push(...periodDates);
    }

    return dates;
}

// Helper function to get reservation status colors
function getStatusColor(status) {
    switch (status) {
        case "confirmed":
            return "#4caf50"; // Green
        case "pending":
            return "#ff9800"; // Orange
        case "checkedIn":
            return "#2196f3"; // Blue
        case "checkedOut":
            return "#9e9e9e"; // Grey
        case "cancelled":
            return "#f44336"; // Red
        default:
            return "#9e9e9e"; // Grey
    }
}

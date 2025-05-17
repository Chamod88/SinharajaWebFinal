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
    differenceInMinutes,
    parse,
} from "date-fns";

/**
 * @desc    Check availability for a date range with time options
 * @route   POST /api/availability/check
 * @access  Public
 */
// Updated checkAvailability function in controllers/availabilityController.js

export const checkAvailability = asyncHandler(async (req, res) => {
    const {
        checkInDate,
        checkOutDate,
        checkInTime = "14:00", // Default check-in time
        checkOutTime = "12:00", // Default check-out time
    } = req.body;

    // Parse dates
    const startDate = new Date(checkInDate);
    const endDate = new Date(checkOutDate);

    // Date validation
    if (startDate > endDate) {
        return res.status(400).json({
            success: false,
            message: "Check-out date must be after check-in date",
        });
    }

    // Time validation for same-day bookings
    if (isSameDay(startDate, endDate)) {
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

    try {
        // Check if there are any reservations that conflict with these dates
        // First get all reservations that might overlap date-wise
        const potentialOverlaps = await Reservation.find({
            status: { $nin: ["cancelled", "checkedOut"] },
            checkInDate: { $lt: endDate },
            checkOutDate: { $gt: startDate },
        }).lean();

        // Then apply time-based filtering for edge cases
        const existingReservations = potentialOverlaps.filter((reservation) => {
            const resCheckIn = new Date(reservation.checkInDate);
            const resCheckOut = new Date(reservation.checkOutDate);

            // Check for same-day check-in/check-out scenarios
            if (isSameDay(startDate, resCheckOut)) {
                // New check-in is on the same day as an existing check-out
                // Compare times: new check-in must be after existing check-out
                const existingCheckOutTime =
                    reservation.checkOutTime || "12:00";
                return (
                    compareTimeStrings(checkInTime, existingCheckOutTime) < 0
                );
            }

            if (isSameDay(endDate, resCheckIn)) {
                // New check-out is on the same day as an existing check-in
                // Compare times: new check-out must be before existing check-in
                const existingCheckInTime = reservation.checkInTime || "14:00";
                return (
                    compareTimeStrings(checkOutTime, existingCheckInTime) > 0
                );
            }

            // For all other cases (non-edge), if there's date overlap, it's a conflict
            return resCheckIn < endDate && resCheckOut > startDate;
        });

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
            checkInTime,
            checkOutTime,
            dates: dateRange.map((date) => format(date, "yyyy-MM-dd")),
            message:
                isAvailable && !isAlreadyBooked
                    ? "Villa is available for your selected dates and times"
                    : "Villa is not available for the selected dates and times",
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

    // Log received dates in ISO format for debugging
    console.log("Received date range in controller:", startDate, endDate);

    // Default to current month if dates not provided
    const start = startDate ? new Date(startDate) : new Date();
    start.setDate(1); // First day of month
    start.setHours(0, 0, 0, 0);

    const end = endDate ? new Date(endDate) : new Date(start);
    end.setMonth(end.getMonth() + 1);
    end.setDate(0); // Last day of month
    end.setHours(23, 59, 59, 999);

    // Log processed dates for debugging
    console.log(
        "Processed date range in controller:",
        start.toISOString(),
        end.toISOString()
    );

    try {
        // Get all reservations in the date range - use Date objects for MongoDB queries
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

        // Log found reservations for debugging
        console.log(`Found ${reservations.length} reservations`);

        // Get all explicitly blocked dates
        const blockedDates = await Availability.find({
            date: { $gte: start, $lte: end },
            isBlocked: true,
        }).lean();

        // Format reservations for calendar
        const calendarEvents = [];

        // Add reservations to events
        reservations.forEach((reservation) => {
            // Ensure dates are properly parsed
            const checkIn = new Date(reservation.checkInDate);
            const checkOut = new Date(reservation.checkOutDate);

            // Adjust to ensure it fits within the requested range
            const eventStart = checkIn < start ? start : checkIn;
            const eventEnd = checkOut > end ? end : checkOut;

            console.log(
                `Processing reservation: ${
                    reservation._id
                }, dates: ${checkIn.toISOString()} - ${checkOut.toISOString()}`
            );

            calendarEvents.push({
                id: `reservation-${reservation._id}`,
                title: `${reservation.firstName} ${reservation.lastName}`,
                start: eventStart.toISOString(), // Use ISO format for consistency
                end: eventEnd.toISOString(), // Use ISO format for consistency
                checkInTime: reservation.checkInTime || "14:00",
                checkOutTime: reservation.checkOutTime || "12:00",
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
            const blockStart = new Date(block.date);
            const blockEnd = new Date(block.date);
            blockEnd.setDate(blockEnd.getDate() + 1);

            calendarEvents.push({
                id: `block-${block._id}`,
                title: block.blockReason || "Blocked",
                start: blockStart.toISOString(), // Use ISO format for consistency
                end: blockEnd.toISOString(), // Use ISO format for consistency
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
        startTime = "00:00",
        endTime = "23:59",
        reason,
        isTimeSpecific = false,
        isRepeating,
        repeatPattern,
        repeatUntil,
    } = req.body;

    try {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0); // Normalize to start of day
        
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999); // Normalize to end of day
        
        console.log(`Blocking dates from ${start.toISOString()} to ${end.toISOString()}, reason: ${reason}`);
        
        // Generate dates to block using a more explicit approach
        let datesToBlock = [];
        const currentDate = new Date(start);
        while (currentDate <= end) {
            // Create a new date object for each day to avoid reference issues
            datesToBlock.push(new Date(currentDate));
            currentDate.setDate(currentDate.getDate() + 1);
        }

        // Generate repeating dates if needed
        if (isRepeating && repeatUntil) {
            const repeatEndDate = new Date(repeatUntil);
            repeatEndDate.setHours(23, 59, 59, 999); // Normalize to end of day
            
            const additionalDates = generateRepeatingDates(
                start,
                end,
                repeatEndDate,
                repeatPattern
            );

            datesToBlock = [...datesToBlock, ...additionalDates];
        }

        console.log(`Generated ${datesToBlock.length} dates to block`);

        // First, clean up any existing availability records for these dates to avoid conflicts
        const cleanupResult = await Availability.deleteMany({
            date: { $in: datesToBlock }
        });
        
        console.log(`Cleaned up ${cleanupResult.deletedCount} existing availability records`);

        // Prepare availability records with explicit date objects
        const availabilityRecords = datesToBlock.map((date) => ({
            date: new Date(date),
            isAvailable: false,
            isBlocked: true,
            blockReason: reason || "Administratively blocked",
            createdBy: req.user?.id || "system",
            updatedBy: req.user?.id || "system",
            createdAt: new Date(),
            updatedAt: new Date(),
            timeInfo: isTimeSpecific
                ? {
                      startTime,
                      endTime,
                      isFullDay: startTime === "00:00" && endTime === "23:59",
                  }
                : null,
        }));

        // Use insertMany for more reliable creation
        const insertResult = await Availability.insertMany(availabilityRecords);
        
        console.log(`Successfully inserted ${insertResult.length} availability records`);

        res.status(200).json({
            success: true,
            message: `Successfully blocked ${insertResult.length} dates`,
            count: insertResult.length,
            timeSpecific: isTimeSpecific,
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
    const {
        startDate,
        endDate,
        startTime,
        endTime,
        isTimeSpecific = false,
    } = req.body;

    try {
        // Convert string dates to Date objects and normalize time components
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        
        console.log(`Unblocking dates from ${start.toISOString()} to ${end.toISOString()}`);
        
        // Generate all dates in the range to ensure comprehensive operation
        let datesToUnblock = [];
        const currentDate = new Date(start);
        
        while (currentDate <= end) {
            datesToUnblock.push(new Date(currentDate));
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        console.log(`Generated ${datesToUnblock.length} dates to unblock: `, 
            datesToUnblock.map(d => d.toISOString()));
        
        // First, check if blocked dates exist for debugging
        const blockedDates = await Availability.find({
            date: { $in: datesToUnblock },
            isBlocked: true
        }).lean();
        
        console.log(`Found ${blockedDates.length} blocked dates in the database`);
        if (blockedDates.length > 0) {
            console.log('Sample blocked date:', {
                id: blockedDates[0]._id,
                date: blockedDates[0].date,
                isBlocked: blockedDates[0].isBlocked
            });
        }
        
        // Approach 1: Delete records completely (most reliable approach)
        const deleteResult = await Availability.deleteMany({
            date: { $in: datesToUnblock },
            isBlocked: true
        });
        
        console.log(`Delete result:`, deleteResult);
        
        if (deleteResult.deletedCount > 0) {
            res.status(200).json({
                success: true,
                message: `Successfully unblocked ${deleteResult.deletedCount} dates`,
                count: deleteResult.deletedCount,
                method: "delete"
            });
            return;
        }
        
        // Approach 2: Try updating with explicit date matching
        const updatePromises = datesToUnblock.map(async (date) => {
            // Create a date range for this specific day
            const dayStart = new Date(date);
            dayStart.setHours(0, 0, 0, 0);
            
            const dayEnd = new Date(date);
            dayEnd.setHours(23, 59, 59, 999);
            
            return Availability.updateMany(
                {
                    date: {
                        $gte: dayStart,
                        $lte: dayEnd
                    },
                    isBlocked: true
                },
                {
                    $set: {
                        isBlocked: false,
                        isAvailable: true,
                        updatedBy: req.user?.id || "system",
                        updatedAt: new Date()
                    },
                    $unset: { blockReason: "" }
                }
            );
        });
        
        const updateResults = await Promise.all(updatePromises);
        const totalModified = updateResults.reduce((sum, result) => sum + result.modifiedCount, 0);
        
        console.log(`Individual day updates total modified:`, totalModified);
        
        // Approach 3: Try direct ID updates if we have specific documents
        let individualUpdates = 0;
        if (blockedDates.length > 0 && totalModified === 0) {
            console.log("Trying direct ID updates for each blocked date");
            
            for (const block of blockedDates) {
                const updateResult = await Availability.findByIdAndUpdate(
                    block._id,
                    {
                        $set: {
                            isBlocked: false,
                            isAvailable: true,
                            updatedBy: req.user?.id || "system",
                            updatedAt: new Date()
                        },
                        $unset: { blockReason: "" }
                    }
                );
                
                if (updateResult) {
                    individualUpdates++;
                }
            }
            
            console.log(`Direct ID updates completed: ${individualUpdates}`);
        }
        
        res.status(200).json({
            success: true,
            message: `Successfully processed unblock request`,
            batchUpdateCount: totalModified,
            individualUpdateCount: individualUpdates,
            foundBlockedDates: blockedDates.length,
            requestedDates: datesToUnblock.length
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
                        // Add time information
                        checkInTime: isSameDay(date, resStart)
                            ? reservation.checkInTime || "14:00"
                            : null,
                        checkOutTime: isSameDay(date, resEnd)
                            ? reservation.checkOutTime || "12:00"
                            : null,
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
                    // Add time information if available
                    timeInfo: block.timeInfo || { isFullDay: true },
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

/**
 * @desc    Get time-based availability for a specific date
 * @route   GET /api/availability/time-slots
 * @access  Public
 */
export const getTimeSlotAvailability = asyncHandler(async (req, res) => {
    const { date } = req.query;

    if (!date) {
        return res.status(400).json({
            success: false,
            message: "Please provide a date",
        });
    }

    try {
        const targetDate = new Date(date);
        targetDate.setHours(0, 0, 0, 0);

        // Check if the date is blocked
        const blockedDate = await Availability.findOne({
            date: targetDate,
            isBlocked: true,
        }).lean();

        if (blockedDate) {
            return res.status(200).json({
                success: true,
                date: format(targetDate, "yyyy-MM-dd"),
                isAvailable: false,
                isFullDayBlocked: true,
                message:
                    blockedDate.blockReason ||
                    "This date is blocked and unavailable",
                timeSlots: [],
            });
        }

        // Find reservations that affect this date
        const reservations = await Reservation.find({
            status: { $nin: ["cancelled", "checkedOut"] },
            checkInDate: { $lte: targetDate },
            checkOutDate: { $gt: targetDate },
        }).lean();

        // If no reservations, the entire day is available
        if (reservations.length === 0) {
            // Create standard time slots for the whole day
            const timeSlots = [
                {
                    id: "early",
                    startTime: "00:00",
                    endTime: "08:00",
                    label: "Early Morning",
                    available: true,
                },
                {
                    id: "morning",
                    startTime: "08:00",
                    endTime: "12:00",
                    label: "Morning",
                    available: true,
                },
                {
                    id: "afternoon",
                    startTime: "12:00",
                    endTime: "17:00",
                    label: "Afternoon",
                    available: true,
                },
                {
                    id: "evening",
                    startTime: "17:00",
                    endTime: "23:59",
                    label: "Evening",
                    available: true,
                },
            ];

            return res.status(200).json({
                success: true,
                date: format(targetDate, "yyyy-MM-dd"),
                isAvailable: true,
                isFullDayAvailable: true,
                timeSlots,
            });
        }

        // Process reservations to determine available time slots
        const reservationTimeRanges = [];

        reservations.forEach((reservation) => {
            const checkInDate = new Date(reservation.checkInDate);
            const checkOutDate = new Date(reservation.checkOutDate);

            // If this is check-in day, block from check-in time to end of day
            if (isSameDay(targetDate, checkInDate)) {
                reservationTimeRanges.push({
                    startTime: reservation.checkInTime || "14:00",
                    endTime: "23:59",
                    reservation: reservation.reservationNumber,
                });
            }
            // If this is check-out day, block from start of day to check-out time
            else if (isSameDay(targetDate, checkOutDate)) {
                reservationTimeRanges.push({
                    startTime: "00:00",
                    endTime: reservation.checkOutTime || "12:00",
                    reservation: reservation.reservationNumber,
                });
            }
            // If this is middle day, block entire day
            else {
                reservationTimeRanges.push({
                    startTime: "00:00",
                    endTime: "23:59",
                    reservation: reservation.reservationNumber,
                });
            }
        });

        // Define standard time slots
        const standardTimeSlots = [
            {
                id: "early",
                startTime: "00:00",
                endTime: "08:00",
                label: "Early Morning",
            },
            {
                id: "morning",
                startTime: "08:00",
                endTime: "12:00",
                label: "Morning",
            },
            {
                id: "afternoon",
                startTime: "12:00",
                endTime: "17:00",
                label: "Afternoon",
            },
            {
                id: "evening",
                startTime: "17:00",
                endTime: "23:59",
                label: "Evening",
            },
        ];

        // Check each time slot against reservations
        const availableTimeSlots = standardTimeSlots.map((slot) => {
            // Check if this slot overlaps with any reservation
            const isAvailable = !reservationTimeRanges.some((resTime) =>
                doTimeSlotsOverlap(
                    slot.startTime,
                    slot.endTime,
                    resTime.startTime,
                    resTime.endTime
                )
            );

            return {
                ...slot,
                available: isAvailable,
            };
        });

        res.status(200).json({
            success: true,
            date: format(targetDate, "yyyy-MM-dd"),
            isAvailable: availableTimeSlots.some((slot) => slot.available),
            isFullDayAvailable: false,
            reservations: reservations.map((r) => r.reservationNumber),
            timeSlots: availableTimeSlots,
        });
    } catch (error) {
        console.error("Error fetching time slot availability:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching time slot availability",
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

// Helper function to compare time strings (HH:MM format)
function compareTimeStrings(time1, time2) {
    // Parse times to minutes since midnight for easy comparison
    const [hours1, minutes1] = time1.split(":").map(Number);
    const [hours2, minutes2] = time2.split(":").map(Number);

    const minutes1Total = hours1 * 60 + minutes1;
    const minutes2Total = hours2 * 60 + minutes2;

    // Return comparison value
    return minutes1Total - minutes2Total;
}

// Helper function to check if two time slots overlap
function doTimeSlotsOverlap(slot1Start, slot1End, slot2Start, slot2End) {
    // Parse times to minutes since midnight
    const parseTimeToMinutes = (timeString) => {
        const [hours, minutes] = timeString.split(":").map(Number);
        return hours * 60 + minutes;
    };

    const start1 = parseTimeToMinutes(slot1Start);
    const end1 = parseTimeToMinutes(slot1End);
    const start2 = parseTimeToMinutes(slot2Start);
    const end2 = parseTimeToMinutes(slot2End);

    // Check if times overlap
    return start1 < end2 && start2 < end1;
}

// models/Availability.js (corrected filename)
import mongoose from "mongoose";
const { Schema, model } = mongoose;

const AvailabilitySchema = new Schema(
    {
        date: {
            type: Date,
            required: true,
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
        isBlocked: {
            type: Boolean,
            default: false,
        },
        blockReason: {
            type: String,
            trim: true,
        },
        // Time-based availability tracking
        timeSlots: [
            {
                startTime: {
                    type: String, // Format: "HH:MM" in 24-hour
                    required: true,
                },
                endTime: {
                    type: String, // Format: "HH:MM" in 24-hour
                    required: true,
                },
                isAvailable: {
                    type: Boolean,
                    default: true,
                },
                reservationId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Reservation",
                },
                notes: {
                    type: String,
                    trim: true,
                },
            },
        ],
        bookedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Reservation",
        },
        createdBy: {
            type: String,
            default: "system",
        },
        updatedBy: {
            type: String,
            default: "system",
        },
    },
    {
        timestamps: true,
    }
);

// Add index on date for quicker lookups
AvailabilitySchema.index({ date: 1 }, { unique: true });

// Helper function to parse time string to minutes since midnight
const parseTimeToMinutes = (timeString) => {
    const [hours, minutes] = timeString.split(":").map(Number);
    return hours * 60 + minutes;
};

// Helper function to check if two time ranges overlap
const doTimeSlotsOverlap = (slot1Start, slot1End, slot2Start, slot2End) => {
    const start1 = parseTimeToMinutes(slot1Start);
    const end1 = parseTimeToMinutes(slot1End);
    const start2 = parseTimeToMinutes(slot2Start);
    const end2 = parseTimeToMinutes(slot2End);

    return start1 < end2 && start2 < end1;
};

// Static method to check availability for a date range with time
AvailabilitySchema.statics.checkAvailability = async function (
    startDate,
    endDate,
    checkInTime = "14:00",
    checkOutTime = "12:00"
) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Adjust time to start of day and end of day to ensure proper comparison
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    // Get all unavailable or partially unavailable days
    const unavailableDays = await this.find({
        date: { $gte: start, $lte: end },
        $or: [
            { isAvailable: false },
            { isBlocked: true },
            { "timeSlots.isAvailable": false },
        ],
    })
        .select("date blockReason timeSlots isAvailable isBlocked")
        .lean();

    // Check for conflicts with the requested time slots
    const conflictDays = [];

    for (const day of unavailableDays) {
        // If the whole day is blocked, add it to conflicts
        if (!day.isAvailable || day.isBlocked) {
            conflictDays.push({
                date: day.date,
                reason: day.blockReason || "Fully booked",
                fullDay: true,
            });
            continue;
        }

        // Check for time slot conflicts
        if (day.timeSlots && day.timeSlots.length > 0) {
            // Different handling for first day (check-in), last day (check-out), and middle days
            const isFirstDay =
                day.date.toISOString().split("T")[0] ===
                start.toISOString().split("T")[0];
            const isLastDay =
                day.date.toISOString().split("T")[0] ===
                end.toISOString().split("T")[0];

            // Special handling for same-day check-in/check-out
            const isSameDay = isFirstDay && isLastDay;

            let hasConflict = false;
            let conflictReason = "";

            for (const slot of day.timeSlots) {
                if (!slot.isAvailable) {
                    if (isSameDay) {
                        // On same-day bookings, check if the requested time slot overlaps with any booked slot
                        if (
                            doTimeSlotsOverlap(
                                checkInTime,
                                checkOutTime,
                                slot.startTime,
                                slot.endTime
                            )
                        ) {
                            hasConflict = true;
                            conflictReason = `Time conflict on same-day booking (${slot.startTime}-${slot.endTime})`;
                            break;
                        }
                    } else if (isFirstDay) {
                        // On check-in day, conflict if any booked slot overlaps with check-in time to midnight
                        if (
                            doTimeSlotsOverlap(
                                checkInTime,
                                "23:59",
                                slot.startTime,
                                slot.endTime
                            )
                        ) {
                            hasConflict = true;
                            conflictReason = `Time conflict on check-in day (${slot.startTime}-${slot.endTime})`;
                            break;
                        }
                    } else if (isLastDay) {
                        // On check-out day, conflict if any booked slot overlaps with midnight to check-out time
                        if (
                            doTimeSlotsOverlap(
                                "00:00",
                                checkOutTime,
                                slot.startTime,
                                slot.endTime
                            )
                        ) {
                            hasConflict = true;
                            conflictReason = `Time conflict on check-out day (${slot.startTime}-${slot.endTime})`;
                            break;
                        }
                    } else {
                        // Middle days must be completely free
                        hasConflict = true;
                        conflictReason =
                            "Time conflict on a middle day of stay";
                        break;
                    }
                }
            }

            if (hasConflict) {
                conflictDays.push({
                    date: day.date,
                    reason: conflictReason,
                    fullDay: false,
                    timeSlot: isSameDay
                        ? `${checkInTime} - ${checkOutTime}`
                        : isFirstDay
                        ? `${checkInTime} - 23:59`
                        : isLastDay
                        ? `00:00 - ${checkOutTime}`
                        : "00:00 - 23:59",
                });
            }
        }
    }

    return {
        isAvailable: conflictDays.length === 0,
        unavailableDates: conflictDays,
    };
};

// Static method to bulk update availability records
AvailabilitySchema.statics.bulkUpdateAvailability = async function (records) {
    if (!records || records.length === 0) return { modifiedCount: 0 };

    // First, delete any existing records to avoid conflicts
    const dates = records.map((record) => record.date);
    await this.deleteMany({ date: { $in: dates } });

    // Then insert new records
    const insertResult = await this.insertMany(records);

    return { modifiedCount: insertResult.length };
};

// Static method to get availability for a specific date with time slots
AvailabilitySchema.statics.getAvailabilityByDateWithTime = async function (
    date
) {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const availability = await this.findOne({ date: targetDate }).lean();

    // Return default availability if no record exists
    if (!availability) {
        return {
            date: targetDate,
            isAvailable: true,
            isBlocked: false,
            timeSlots: [
                {
                    startTime: "00:00",
                    endTime: "23:59",
                    isAvailable: true,
                },
            ],
        };
    }

    return availability;
};

// Static method to register a reservation in time slots
AvailabilitySchema.statics.registerReservationTimeSlots = async function (
    reservationId,
    checkInDate,
    checkOutDate,
    checkInTime,
    checkOutTime
) {
    const startDate = new Date(checkInDate);
    const endDate = new Date(checkOutDate);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    // Create date array for the entire stay
    const dates = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        dates.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
    }

    // Check if it's a same-day reservation
    const isSameDay = dates.length === 1;

    // Prepare updates for each date
    const operations = dates.map((date, index) => {
        const isFirstDay = index === 0;
        const isLastDay = date.getTime() === endDate.getTime();

        let timeSlot;
        if (isSameDay) {
            // Single day stay
            timeSlot = {
                startTime: checkInTime,
                endTime: checkOutTime,
                isAvailable: false,
                reservationId,
            };
        } else if (isFirstDay) {
            // Check-in day
            timeSlot = {
                startTime: checkInTime,
                endTime: "23:59",
                isAvailable: false,
                reservationId,
            };
        } else if (isLastDay) {
            // Check-out day
            timeSlot = {
                startTime: "00:00",
                endTime: checkOutTime,
                isAvailable: false,
                reservationId,
            };
        } else {
            // Middle day - entire day
            timeSlot = {
                startTime: "00:00",
                endTime: "23:59",
                isAvailable: false,
                reservationId,
            };
        }

        return {
            updateOne: {
                filter: { date },
                update: {
                    $push: { timeSlots: timeSlot },
                    $set: {
                        updatedBy: "system",
                    },
                },
                upsert: true,
            },
        };
    });

    // Execute bulk operation
    if (operations.length > 0) {
        await this.bulkWrite(operations);
    }

    return { success: true, datesUpdated: dates.length };
};

// Static method to release reservation time slots
AvailabilitySchema.statics.releaseReservationTimeSlots = async function (
    reservationId
) {
    if (!reservationId)
        return { success: false, message: "No reservation ID provided" };

    // Remove time slots for the given reservation
    const result = await this.updateMany(
        { "timeSlots.reservationId": reservationId },
        {
            $pull: { timeSlots: { reservationId } },
            $set: { updatedBy: "system" },
        }
    );

    return { success: true, modified: result.modifiedCount };
};

const Availability = model("Availability", AvailabilitySchema);

export default Availability;

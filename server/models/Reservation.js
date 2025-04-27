// models/Reservation.js
import mongoose from "mongoose";
import generateReservationNumber from "../utils/generateReservationNumber.js";
import calculateNights from "../utils/calculateNights.js";

const { Schema, model } = mongoose;

const ReservationSchema = new Schema(
    {
        // Reservation number (auto-generated)
        reservationNumber: {
            type: String,
            unique: true,
        },

        // Guest Information
        firstName: {
            type: String,
            required: [true, "First name is required"],
            trim: true,
        },
        lastName: {
            type: String,
            required: [true, "Last name is required"],
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            trim: true,
            lowercase: true,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                "Please provide a valid email address",
            ],
        },
        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true,
        },
        idType: {
            type: String,
            enum: ["passport", "drivingLicense", "nationalId"],
            default: "nationalId",
        },
        idNumber: {
            type: String,
            trim: true,
        },
        address: {
            type: String,
            trim: true,
        },

        // Dates & Options
        checkInDate: {
            type: Date,
            required: [true, "Check-in date is required"],
        },
        checkOutDate: {
            type: Date,
            required: [true, "Check-out date is required"],
        },
        checkInTime: {
            type: String,
            default: "14:00", // Default check-in at 2:00 PM
            validate: {
                validator: function (v) {
                    return /^([01]\d|2[0-3]):([0-5]\d)$/.test(v); // HH:MM format
                },
                message: (props) =>
                    `${props.value} is not a valid time format. Use HH:MM (24-hour format).`,
            },
        },
        checkOutTime: {
            type: String,
            default: "12:00", // Default check-out at 12:00 PM
            validate: {
                validator: function (v) {
                    return /^([01]\d|2[0-3]):([0-5]\d)$/.test(v); // HH:MM format
                },
                message: (props) =>
                    `${props.value} is not a valid time format. Use HH:MM (24-hour format).`,
            },
        },
        adults: {
            type: Number,
            required: true,
            min: 1,
            default: 1,
        },
        children: {
            type: Number,
            default: 0,
            min: 0,
        },
        specialRequests: {
            type: String,
            trim: true,
        },

        // Packages & Add-ons
        packageId: {
            type: String,
            default: "basic",
        },
        addOns: [
            {
                type: String,
            },
        ],

        // Status & Payment
        status: {
            type: String,
            enum: [
                "pending",
                "confirmed",
                "checkedIn",
                "checkedOut",
                "cancelled",
            ],
            default: "pending",
        },
        advancePaymentDone: {
            type: Boolean,
            default: false,
        },
        totalAmount: {
            type: Number,
            required: true,
        },

        // Cancellation details
        cancellationDate: {
            type: Date,
        },
        cancellationFee: {
            type: Number,
            default: 0,
        },
        cancellationReason: {
            type: String,
        },
        cancelledBy: {
            type: String,
        },

        // System fields
        createdBy: {
            type: String,
            default: "system",
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// Auto-generate reservation number before saving
ReservationSchema.pre("save", async function (next) {
    // Only generate reservation number if it's a new document
    if (this.isNew) {
        this.reservationNumber = await generateReservationNumber();
    }

    next();
});

// Modified validation hook to properly handle same-day reservations
ReservationSchema.pre("validate", function (next) {
    const checkIn = new Date(this.checkInDate);
    const checkOut = new Date(this.checkOutDate);

    // Function to check if two dates are the same day
    const isSameDay = (date1, date2) => {
        return (
            date1.getFullYear() === date2.getFullYear() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getDate() === date2.getDate()
        );
    };

    // Normalize dates by removing time component
    const normalizeDate = (date) => {
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    };

    const normalizedCheckIn = normalizeDate(checkIn);
    const normalizedCheckOut = normalizeDate(checkOut);

    // If normalized checkout is before normalized checkin, it's invalid
    if (normalizedCheckOut < normalizedCheckIn) {
        this.invalidate(
            "checkOutDate",
            "Check-out date must be after or on the same day as check-in date"
        );
    }
    // For same-day reservations, validate that checkout time is after checkin time
    else if (isSameDay(checkIn, checkOut)) {
        // Function to convert time string to minutes
        const timeToMinutes = (timeStr) => {
            const [hours, minutes] = timeStr.split(":").map(Number);
            return hours * 60 + minutes;
        };

        const checkInTime = this.checkInTime || "14:00";
        const checkOutTime = this.checkOutTime || "12:00";

        if (timeToMinutes(checkOutTime) <= timeToMinutes(checkInTime)) {
            this.invalidate(
                "checkOutTime",
                "For same-day reservations, check-out time must be after check-in time"
            );
        }
    }

    next();
});

// Add virtual property for nights calculation
ReservationSchema.virtual("nights").get(function () {
    return calculateNights(this.checkInDate, this.checkOutDate);
});

// Add virtual property for full name
ReservationSchema.virtual("guestName").get(function () {
    return `${this.firstName} ${this.lastName}`;
});

// Add instance method to check if a reservation can be cancelled
ReservationSchema.methods.canBeCancelled = function () {
    return !["checkedIn", "checkedOut", "cancelled"].includes(this.status);
};

// Helper function to parse time string to minutes since midnight
const parseTimeToMinutes = (timeString) => {
    if (!timeString) return 0;
    const [hours, minutes] = timeString.split(":").map(Number);
    return hours * 60 + minutes;
};

// Helper function to check if two dates are the same day
const isSameDay = (date1, date2) => {
    if (!date1 || !date2) return false;
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return (
        d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate()
    );
};

// Modified method to check for date conflicts (fixed)
// Modified method to check for date conflicts with time validation
ReservationSchema.statics.checkAvailability = async function (
    checkInDate,
    checkOutDate,
    checkInTime = "14:00",
    checkOutTime = "12:00",
    excludeReservationId = null
) {
    // Convert string dates to Date objects if needed
    const newCheckIn = new Date(checkInDate);
    const newCheckOut = new Date(checkOutDate);

    // Build base query
    const baseQuery = {
        status: { $nin: ["cancelled", "checkedOut"] },
    };

    // If updating an existing reservation, exclude it from the conflict check
    if (excludeReservationId) {
        baseQuery._id = { $ne: excludeReservationId };
    }

    // Find potential conflicts based on date ranges
    const potentialConflicts = await this.find({
        ...baseQuery,
        // Find reservations that overlap with our date range
        $or: [
            // Existing reservation spans our check-in date
            {
                checkInDate: { $lte: newCheckIn },
                checkOutDate: { $gt: newCheckIn },
            },
            // Existing reservation spans our check-out date
            {
                checkInDate: { $lt: newCheckOut },
                checkOutDate: { $gte: newCheckOut },
            },
            // Our reservation completely contains an existing reservation
            {
                checkInDate: { $gte: newCheckIn },
                checkOutDate: { $lte: newCheckOut },
            },
        ],
    }).lean();

    // If no potential conflicts found, reservation is available
    if (potentialConflicts.length === 0) {
        return {
            available: true,
            conflictingReservation: null,
        };
    }

    // Check time-based conflicts for same-day scenarios
    const conflicts = potentialConflicts.filter((reservation) => {
        const resCheckIn = new Date(reservation.checkInDate);
        const resCheckOut = new Date(reservation.checkOutDate);

        // Helper function to check if two dates are on the same day
        const isSameDay = (date1, date2) => {
            return (
                date1.getFullYear() === date2.getFullYear() &&
                date1.getMonth() === date2.getMonth() &&
                date1.getDate() === date2.getDate()
            );
        };

        // Helper function to convert time to minutes
        const timeToMinutes = (timeStr) => {
            const [hours, minutes] = timeStr.split(":").map(Number);
            return hours * 60 + minutes;
        };

        // Check for same-day check-in/check-out scenarios
        if (isSameDay(newCheckIn, resCheckOut)) {
            // New check-in is on the same day as an existing check-out
            // It's a conflict only if new check-in time is before existing check-out time
            const existingCheckOutTime = reservation.checkOutTime || "12:00";
            const newCheckInMinutes = timeToMinutes(checkInTime);
            const existingCheckOutMinutes = timeToMinutes(existingCheckOutTime);

            return newCheckInMinutes < existingCheckOutMinutes;
        }

        if (isSameDay(newCheckOut, resCheckIn)) {
            // New check-out is on the same day as an existing check-in
            // It's a conflict only if new check-out time is after existing check-in time
            const existingCheckInTime = reservation.checkInTime || "14:00";
            const newCheckOutMinutes = timeToMinutes(checkOutTime);
            const existingCheckInMinutes = timeToMinutes(existingCheckInTime);

            return newCheckOutMinutes > existingCheckInMinutes;
        }

        // For all other cases, if there's a date overlap, it's a conflict
        return true;
    });

    // If no conflicts after time checking, it's available
    if (conflicts.length === 0) {
        return {
            available: true,
            conflictingReservation: null,
        };
    }

    // Return the first conflict
    return {
        available: false,
        conflictingReservation: conflicts[0],
    };
};

const Reservation = model("Reservation", ReservationSchema);

export default Reservation;

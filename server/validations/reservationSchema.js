import Joi from "joi";

// Create reservation validation schema
export const createReservationSchema = Joi.object({
    firstName: Joi.string().trim().required().min(2).max(50).messages({
        "string.empty": "First name is required",
        "string.min": "First name must be at least 2 characters",
        "string.max": "First name cannot exceed 50 characters",
    }),
    lastName: Joi.string().trim().required().min(2).max(50).messages({
        "string.empty": "Last name is required",
        "string.min": "Last name must be at least 2 characters",
        "string.max": "Last name cannot exceed 50 characters",
    }),
    email: Joi.string().trim().required().email().messages({
        "string.empty": "Email is required",
        "string.email": "Please provide a valid email address",
    }),
    phone: Joi.string().trim().required().messages({
        "string.empty": "Phone number is required",
    }),
    idType: Joi.string()
        .valid("passport", "drivingLicense", "nationalId")
        .default("passport"),
    idNumber: Joi.string().trim().allow(""),
    address: Joi.string().trim().allow(""),
    checkInDate: Joi.date().required().messages({
        "date.base": "Check-in date must be a valid date",
        "any.required": "Check-in date is required",
    }),
    checkOutDate: Joi.date()
        .required()
        .greater(Joi.ref("checkInDate"))
        .messages({
            "date.base": "Check-out date must be a valid date",
            "date.greater": "Check-out date must be after check-in date",
            "any.required": "Check-out date is required",
        }),
    // Add validation for time fields
    checkInTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .default("14:00")
        .messages({
            "string.pattern.base":
                "Check-in time must be in 24-hour format (HH:MM)",
        }),
    checkOutTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .default("12:00")
        .messages({
            "string.pattern.base":
                "Check-out time must be in 24-hour format (HH:MM)",
        }),
    adults: Joi.number().integer().min(1).max(6).default(1).messages({
        "number.min": "At least 1 adult is required",
        "number.max": "Maximum 6 adults allowed",
    }),
    children: Joi.number().integer().min(0).max(4).default(0).messages({
        "number.min": "Children count cannot be negative",
        "number.max": "Maximum 4 children allowed",
    }),
    specialRequests: Joi.string().trim().allow(""),
    packageId: Joi.string().default("basic"),
    addOns: Joi.array().items(Joi.string()).default([]),
    advancePaymentDone: Joi.boolean().default(false),
}).required();

// Update reservation validation schema
export const updateReservationSchema = Joi.object({
    firstName: Joi.string().trim().min(2).max(50),
    lastName: Joi.string().trim().min(2).max(50),
    email: Joi.string().trim().email(),
    phone: Joi.string().trim(),
    idType: Joi.string().valid("passport", "drivingLicense", "nationalId"),
    idNumber: Joi.string().trim().allow(""),
    address: Joi.string().trim().allow(""),
    checkInDate: Joi.date(),
    checkOutDate: Joi.date().when("checkInDate", {
        is: Joi.exist(),
        then: Joi.date().greater(Joi.ref("checkInDate")),
        otherwise: Joi.date(),
    }),
    // Include time fields in the update schema
    checkInTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .messages({
            "string.pattern.base": "Check-in time must be in 24-hour format (HH:MM)",
        }),
    checkOutTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .messages({
            "string.pattern.base": "Check-out time must be in 24-hour format (HH:MM)",
        }),
    adults: Joi.number().integer().min(1).max(6),
    children: Joi.number().integer().min(0).max(4),
    specialRequests: Joi.string().trim().allow(""),
    packageId: Joi.string(),
    addOns: Joi.array().items(Joi.string()),
    status: Joi.string().valid(
        "pending",
        "confirmed",
        "checkedIn",
        "checkedOut",
        "cancelled"
    ),
    advancePaymentDone: Joi.boolean(),
})
.min(1)
.messages({
    "object.min": "At least one field is required for update",
});
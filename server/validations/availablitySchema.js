// validations/availabilitySchema.js
import Joi from "joi";

export const checkAvailabilitySchema = Joi.object({
    checkInDate: Joi.date().iso().required().messages({
        "any.required": "Check-in date is required",
        "date.base": "Check-in date must be a valid date",
    }),
    checkOutDate: Joi.date()
        .iso()
        .greater(Joi.ref("checkInDate"))
        .required()
        .messages({
            "any.required": "Check-out date is required",
            "date.base": "Check-out date must be a valid date",
            "date.greater": "Check-out date must be after check-in date",
        }),
    adults: Joi.number().integer().min(1).default(1),
    children: Joi.number().integer().min(0).default(0),
});

// Enhanced schema with time validation
export const checkAvailabilityWithTimeSchema = Joi.object({
    checkInDate: Joi.date().iso().required().messages({
        "any.required": "Check-in date is required",
        "date.base": "Check-in date must be a valid date",
    }),
    checkOutDate: Joi.date()
        .iso()
        .greater(Joi.ref("checkInDate"))
        .required()
        .messages({
            "any.required": "Check-out date is required",
            "date.base": "Check-out date must be a valid date",
            "date.greater": "Check-out date must be after check-in date",
        }),
    checkInTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .default("14:00")
        .messages({
            "string.pattern.base":
                "Check-in time must be in format HH:MM (24-hour)",
        }),
    checkOutTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .default("12:00")
        .messages({
            "string.pattern.base":
                "Check-out time must be in format HH:MM (24-hour)",
        }),
    adults: Joi.number().integer().min(1).default(1),
    children: Joi.number().integer().min(0).default(0),
});

// Time-slot specific validation
export const timeSlotAvailabilitySchema = Joi.object({
    date: Joi.date().iso().required().messages({
        "any.required": "Date is required",
        "date.base": "Date must be a valid date",
    }),
});

// From your server/validations/availablitySchema.js
export const blockDatesSchema = Joi.object({
    startDate: Joi.date().iso().required(),
    endDate: Joi.date().iso().greater(Joi.ref("startDate")).required(),
    // Time fields
    startTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .default("00:00"),
    endTime: Joi.string()
        .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .default("23:59"),
    reason: Joi.string().max(200).optional(),
    isTimeSpecific: Joi.boolean().default(false),
    isRepeating: Joi.boolean().default(false),
    repeatPattern: Joi.when("isRepeating", {
        is: true,
        then: Joi.string().valid("weekly", "monthly", "yearly").required(),
        otherwise: Joi.optional(),
    }),
    repeatUntil: Joi.when("isRepeating", {
        is: true,
        then: Joi.date().iso().greater(Joi.ref("endDate")).required(),
        otherwise: Joi.optional(),
    }),
});

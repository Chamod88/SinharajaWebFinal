import Joi from "joi";

// Helper function to parse time string to minutes since midnight
const parseTimeToMinutes = (timeString) => {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
};

// Helper function to check if two dates are the same calendar day
const isSameCalendarDay = (date1, date2) => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

// Custom Joi extension for normalized date comparison and time validation
const customJoi = Joi.extend((joi) => {
  return {
    type: 'object',
    base: joi.object(),
    messages: {
      'object.sameDay': 'For same day reservations, check-out time must be after check-in time',
      'object.dateBefore': 'Check-out date cannot be before check-in date'
    },
    rules: {
      normalizedDateCheck: {
        validate(value, helpers) {
          const checkInDate = value.checkInDate ? new Date(value.checkInDate) : null;
          const checkOutDate = value.checkOutDate ? new Date(value.checkOutDate) : null;
          
          if (checkInDate && checkOutDate) {
            // If comparing same calendar day
            if (isSameCalendarDay(checkInDate, checkOutDate)) {
              // For same day, validate times
              const checkInTime = value.checkInTime || '14:00';
              const checkOutTime = value.checkOutTime || '12:00';
              
              const inMinutes = parseTimeToMinutes(checkInTime);
              const outMinutes = parseTimeToMinutes(checkOutTime);
              
              if (outMinutes <= inMinutes) {
                return helpers.error('object.sameDay');
              }
            } 
            // If not the same calendar day, check that checkout is not before checkin
            else {
              // Normalize dates to compare just the calendar date (remove time component)
              const normalizedCheckIn = new Date(
                checkInDate.getFullYear(), 
                checkInDate.getMonth(), 
                checkInDate.getDate()
              );
              
              const normalizedCheckOut = new Date(
                checkOutDate.getFullYear(),
                checkOutDate.getMonth(),
                checkOutDate.getDate()
              );
              
              if (normalizedCheckOut < normalizedCheckIn) {
                return helpers.error('object.dateBefore');
              }
            }
          }
          
          return value;
        }
      }
    }
  };
});

// Create reservation validation schema
export const createReservationSchema = customJoi.object({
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
        // Remove the min validation - we'll handle it in our custom validator
        .messages({
            "date.base": "Check-out date must be a valid date",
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
})
.normalizedDateCheck() // Apply our custom validation using normalized dates
.required();

// Update reservation validation schema
export const updateReservationSchema = customJoi.object({
    firstName: Joi.string().trim().min(2).max(50),
    lastName: Joi.string().trim().min(2).max(50),
    email: Joi.string().trim().email(),
    phone: Joi.string().trim(),
    idType: Joi.string().valid("passport", "drivingLicense", "nationalId"),
    idNumber: Joi.string().trim().allow(""),
    address: Joi.string().trim().allow(""),
    checkInDate: Joi.date(),
    checkOutDate: Joi.date(),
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
.normalizedDateCheck() // Apply our custom validation using normalized dates
.min(1)
.messages({
    "object.min": "At least one field is required for update",
});
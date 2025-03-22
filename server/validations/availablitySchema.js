// validations/availabilitySchema.js
import Joi from "joi";

export const checkAvailabilitySchema = Joi.object({
  checkInDate: Joi.date().iso().required().messages({
    "any.required": "Check-in date is required",
    "date.base": "Check-in date must be a valid date"
  }),
  checkOutDate: Joi.date().iso().greater(Joi.ref('checkInDate')).required().messages({
    "any.required": "Check-out date is required",
    "date.base": "Check-out date must be a valid date",
    "date.greater": "Check-out date must be after check-in date"
  }),
  adults: Joi.number().integer().min(1).default(1),
  children: Joi.number().integer().min(0).default(0)
});

export const blockDatesSchema = Joi.object({
  startDate: Joi.date().iso().required().messages({
    "any.required": "Start date is required",
    "date.base": "Start date must be a valid date"
  }),
  endDate: Joi.date().iso().greater(Joi.ref('startDate')).required().messages({
    "any.required": "End date is required",
    "date.base": "End date must be a valid date",
    "date.greater": "End date must be after start date"
  }),
  reason: Joi.string().max(200).optional(),
  isRepeating: Joi.boolean().default(false),
  repeatPattern: Joi.when('isRepeating', {
    is: true,
    then: Joi.string().valid('weekly', 'monthly', 'yearly').required(),
    otherwise: Joi.optional()
  }),
  repeatUntil: Joi.when('isRepeating', {
    is: true,
    then: Joi.date().iso().greater(Joi.ref('endDate')).required(),
    otherwise: Joi.optional()
  })
});
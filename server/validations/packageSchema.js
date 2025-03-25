// validations/packageSchema.js
import Joi from "joi";

export const packageSchema = Joi.object({
  packageId: Joi.string().allow('').optional(),
  title: Joi.string().required().max(100).messages({
    "any.required": "Package title is required",
    "string.empty": "Package title cannot be empty",
    "string.max": "Package title cannot exceed 100 characters"
  }),
  description: Joi.string().allow('').optional(),
  price: Joi.number().required().min(0).messages({
    "any.required": "Package price is required",
    "number.base": "Package price must be a number",
    "number.min": "Package price cannot be negative"
  }),
  priceType: Joi.string().valid('perNight', 'perStay', 'perPerson').default('perNight'),
  includes: Joi.array().items(Joi.string()).default([]),
  imageUrl: Joi.string().allow('').optional(),
  isActive: Joi.boolean().default(true),
  isPopular: Joi.boolean().default(false),
  sortOrder: Joi.number().integer().default(0)
});
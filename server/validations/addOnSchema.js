// validations/addOnSchema.js
import Joi from "joi";

export const addOnSchema = Joi.object({
  name: Joi.string().required().max(100).messages({
    "any.required": "Add-on name is required",
    "string.empty": "Add-on name cannot be empty",
    "string.max": "Add-on name cannot exceed 100 characters"
  }),
  price: Joi.number().required().min(0).messages({
    "any.required": "Add-on price is required",
    "number.base": "Add-on price must be a number",
    "number.min": "Add-on price cannot be negative"
  }),
  isActive: Joi.boolean().default(true)
});
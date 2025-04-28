// validations/gallerySchema.js
import Joi from "joi";

export const galleryImageSchema = Joi.object({
  title: Joi.string().required().max(100).messages({
    "any.required": "Image title is required",
    "string.empty": "Image title cannot be empty",
    "string.max": "Image title cannot exceed 100 characters"
  }),
  imageUrl: Joi.string().required().uri().messages({
    "any.required": "Image URL is required",
    "string.empty": "Image URL cannot be empty",
    "string.uri": "Image URL must be a valid URL"
  }),
  publicId: Joi.string().required().messages({
    "any.required": "Public ID is required",
    "string.empty": "Public ID cannot be empty"
  }),
  category: Joi.string()
    .valid('villa', 'rooms', 'amenities', 'surroundings', 'food', 'other')
    .default('other'),
  description: Joi.string().allow('').optional(),
  isActive: Joi.boolean().default(true),
  sortOrder: Joi.number().integer().min(0).default(0)
});

export const galleryUploadSchema = Joi.object({
  title: Joi.string().max(100).allow('').optional(),
  category: Joi.string()
    .valid('villa', 'rooms', 'amenities', 'surroundings', 'food', 'other')
    .default('other'),
  description: Joi.string().allow('').optional(),
  isActive: Joi.boolean().default(true)
});

export const updatePositionsSchema = Joi.object({
  positions: Joi.array().items(
    Joi.object({
      id: Joi.string().required(),
      sortOrder: Joi.number().integer().min(0).required()
    })
  ).min(1).required().messages({
    "any.required": "Positions array is required",
    "array.min": "At least one position must be provided",
    "array.base": "Positions must be an array"
  })
});
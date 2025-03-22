// validations/invoiceSchema.js
import Joi from "joi";

const invoiceItemSchema = Joi.object({
  description: Joi.string().required().messages({
    "any.required": "Item description is required",
    "string.empty": "Item description cannot be empty"
  }),
  quantity: Joi.number().required().min(1).messages({
    "any.required": "Quantity is required",
    "number.base": "Quantity must be a number",
    "number.min": "Quantity must be at least 1"
  }),
  rate: Joi.number().required().min(0).messages({
    "any.required": "Rate is required",
    "number.base": "Rate must be a number",
    "number.min": "Rate must be a positive number"
  }),
  amount: Joi.number().required().min(0).messages({
    "any.required": "Amount is required",
    "number.base": "Amount must be a number",
    "number.min": "Amount must be a positive number"
  })
});

export const createInvoiceSchema = Joi.object({
  reservationId: Joi.string().allow('').optional(),
  customerName: Joi.string().required().messages({
    "any.required": "Customer name is required",
    "string.empty": "Customer name cannot be empty"
  }),
  customerEmail: Joi.string().email().required().messages({
    "any.required": "Customer email is required",
    "string.email": "Please provide a valid email address",
    "string.empty": "Customer email cannot be empty"
  }),
  customerPhone: Joi.string().allow('').optional(),
  customerAddress: Joi.string().allow('').optional(),
  issueDate: Joi.date().iso().default(Date.now).messages({
    "date.base": "Issue date must be a valid date"
  }),
  dueDate: Joi.date().iso().required().min(Joi.ref('issueDate')).messages({
    "any.required": "Due date is required",
    "date.base": "Due date must be a valid date",
    "date.min": "Due date must be after issue date"
  }),
  items: Joi.array().items(invoiceItemSchema).min(1).required().messages({
    "any.required": "At least one invoice item is required",
    "array.min": "At least one invoice item is required"
  }),
  taxRate: Joi.number().min(0).max(100).default(0).messages({
    "number.base": "Tax rate must be a number",
    "number.min": "Tax rate must be a positive number",
    "number.max": "Tax rate cannot exceed 100%"
  }),
  discountAmount: Joi.number().min(0).default(0).messages({
    "number.base": "Discount amount must be a number",
    "number.min": "Discount amount must be a positive number"
  }),
  notes: Joi.string().allow('').optional(),
  status: Joi.string().valid('draft', 'sent', 'paid', 'overdue', 'cancelled').default('draft'),
  paymentMethod: Joi.string().valid('cash', 'creditCard', 'bankTransfer', 'paypal', 'other').default('cash'),
  paymentDate: Joi.date().iso().allow(null).optional()
});

export const updateInvoiceSchema = Joi.object({
  customerName: Joi.string().optional(),
  customerEmail: Joi.string().email().optional().messages({
    "string.email": "Please provide a valid email address"
  }),
  customerPhone: Joi.string().allow('').optional(),
  customerAddress: Joi.string().allow('').optional(),
  issueDate: Joi.date().iso().optional().messages({
    "date.base": "Issue date must be a valid date"
  }),
  dueDate: Joi.date().iso().optional().messages({
    "date.base": "Due date must be a valid date"
  }),
  items: Joi.array().items(invoiceItemSchema).min(1).optional().messages({
    "array.min": "At least one invoice item is required"
  }),
  taxRate: Joi.number().min(0).max(100).optional().messages({
    "number.base": "Tax rate must be a number",
    "number.min": "Tax rate must be a positive number",
    "number.max": "Tax rate cannot exceed 100%"
  }),
  discountAmount: Joi.number().min(0).optional().messages({
    "number.base": "Discount amount must be a number",
    "number.min": "Discount amount must be a positive number"
  }),
  notes: Joi.string().allow('').optional(),
  status: Joi.string().valid('draft', 'sent', 'paid', 'overdue', 'cancelled').optional(),
  paymentMethod: Joi.string().valid('cash', 'creditCard', 'bankTransfer', 'paypal', 'other').optional(),
  paymentDate: Joi.date().iso().allow(null).optional()
});
// Updated validation schema with type coercion and improved messaging

import Joi from "joi";

const invoiceItemSchema = Joi.object({
  type: Joi.string().valid('accommodation', 'package', 'addon', 'tax', 'discount', 'other').default('other'),
  description: Joi.string().required().messages({
    "any.required": "Item description is required",
    "string.empty": "Item description cannot be empty"
  }),
  quantity: Joi.number().integer().min(1).required().messages({
    "any.required": "Quantity is required",
    "number.base": "Quantity must be a number",
    "number.min": "Quantity must be at least 1"
  }),
  rate: Joi.number().min(0).required().messages({
    "any.required": "Rate is required",
    "number.base": "Rate must be a number",
    "number.min": "Rate must be a positive number"
  }),
  amount: Joi.number().min(0).required().messages({
    "any.required": "Amount is required",
    "number.base": "Amount must be a number",
    "number.min": "Amount must be a positive number"
  }),
  // Other optional fields
  packageId: Joi.string().allow('').optional(),
  packageName: Joi.string().allow('').optional(),
  addonId: Joi.string().allow('').optional(),
  addonName: Joi.string().allow('').optional(),
  startDate: Joi.date().allow(null).optional(),
  endDate: Joi.date().allow(null).optional(),
  nights: Joi.number().allow(null).optional()
});

export const createInvoiceSchema = Joi.object({
  reservationId: Joi.string().allow('').optional(),
  reservationNumber: Joi.string().allow('').optional(),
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
  // Made due date optional with a default calculation
  dueDate: Joi.date().iso().optional().default((parent) => {
    const issueDate = parent.issueDate ? new Date(parent.issueDate) : new Date();
    const dueDate = new Date(issueDate);
    dueDate.setDate(issueDate.getDate() + 14); // 14 days after issue date
    return dueDate;
  }).messages({
    "date.base": "Due date must be a valid date if provided"
  }),
  checkInDate: Joi.date().iso().allow(null).optional(),
  checkOutDate: Joi.date().iso().allow(null).optional(),
  nights: Joi.number().integer().min(0).allow(null).optional(),
  adults: Joi.number().integer().min(1).allow(null).optional(),
  children: Joi.number().integer().min(0).allow(null).optional(),
  packageId: Joi.string().allow('').optional(),
  packageName: Joi.string().allow('').optional(),
  
  items: Joi.array().items(invoiceItemSchema).min(1).required().messages({
    "any.required": "At least one invoice item is required",
    "array.min": "At least one invoice item is required",
    "array.base": "Items must be an array"
  }),
  
  subtotal: Joi.number().min(0).optional(),
  taxRate: Joi.number().min(0).max(100).default(0).messages({
    "number.base": "Tax rate must be a number",
    "number.min": "Tax rate must be a positive number",
    "number.max": "Tax rate cannot exceed 100%"
  }),
  taxAmount: Joi.number().min(0).optional(),
  discountAmount: Joi.number().min(0).default(0).messages({
    "number.base": "Discount amount must be a number",
    "number.min": "Discount amount must be a positive number"
  }),
  total: Joi.number().min(0).optional(),
  notes: Joi.string().allow('').optional(),
  status: Joi.string().valid('draft', 'sent', 'paid', 'overdue', 'cancelled').default('draft'),
  paymentMethod: Joi.string().valid('cash', 'creditCard', 'bankTransfer', 'paypal', 'other').default('cash'),
  paymentDate: Joi.date().iso().allow(null).optional()
}).options({ stripUnknown: true, abortEarly: false });

// Update schema - making fields optional that can be optionally updated
export const updateInvoiceSchema = Joi.object({
  reservationId: Joi.alternatives().try(
    Joi.string().allow('', null),
    Joi.object({
      _id: Joi.string().required(),
      // Allow other properties without validation
    })
  ).optional(),
  reservationNumber: Joi.string().allow('').optional(),
  customerName: Joi.string().optional().messages({
    "string.empty": "Customer name cannot be empty if provided"
  }),
  customerEmail: Joi.string().email().optional().messages({
    "string.email": "Please provide a valid email address if provided",
    "string.empty": "Customer email cannot be empty if provided"
  }),
  customerPhone: Joi.string().allow('').optional(),
  customerAddress: Joi.string().allow('').optional(),
  issueDate: Joi.date().iso().optional().messages({
    "date.base": "Issue date must be a valid date"
  }),
  dueDate: Joi.date().iso().optional().messages({
    "date.base": "Due date must be a valid date if provided"
  }),
  checkInDate: Joi.date().iso().allow(null).optional(),
  checkOutDate: Joi.date().iso().allow(null).optional(),
  nights: Joi.number().integer().min(0).allow(null).optional(),
  adults: Joi.number().integer().min(1).allow(null).optional(),
  children: Joi.number().integer().min(0).allow(null).optional(),
  packageId: Joi.string().allow('').optional(),
  packageName: Joi.string().allow('').optional(),
  
  // Items can be optional when updating
  items: Joi.array().items(invoiceItemSchema).min(1).optional().messages({
    "array.min": "If providing items, at least one invoice item is required",
    "array.base": "Items must be an array if provided"
  }),
  
  subtotal: Joi.number().min(0).optional(),
  taxRate: Joi.number().min(0).max(100).optional().messages({
    "number.base": "Tax rate must be a number",
    "number.min": "Tax rate must be a positive number",
    "number.max": "Tax rate cannot exceed 100%"
  }),
  taxAmount: Joi.number().min(0).optional(),
  discountAmount: Joi.number().min(0).optional().messages({
    "number.base": "Discount amount must be a number",
    "number.min": "Discount amount must be a positive number"
  }),
  total: Joi.number().min(0).optional(),
  notes: Joi.string().allow('').optional(),
  status: Joi.string().valid('draft', 'sent', 'paid', 'overdue', 'cancelled').optional(),
  paymentMethod: Joi.string().valid('cash', 'creditCard', 'bankTransfer', 'paypal', 'other').optional(),
  paymentDate: Joi.date().iso().allow(null).optional()
}).options({ stripUnknown: true, abortEarly: false });
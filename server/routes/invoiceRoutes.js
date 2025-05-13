// routes/invoiceRoutes.js
import express from "express";
import {
  getInvoices,
  getInvoice,
  createInvoice,
  createInvoiceFromReservation,
  updateInvoice,
  deleteInvoice,
  sendInvoiceEmail,
  markInvoiceAsPaid,
  generateInvoicePdf
} from "../controllers/invoiceController.js";
import { protect, authorize } from "../middleware/auth.js";
import validateRequest from "../middleware/validateRequest.js";
import {
  createInvoiceSchema,
  updateInvoiceSchema
} from "../validations/invoiceSchema.js";

const router = express.Router();

router.get("/:id/pdf", generateInvoicePdf);

// Apply authentication middleware to all routes
router.use(protect);

// Routes that don't need specific params
router
  .route("/")
  .post(validateRequest(createInvoiceSchema), createInvoice)
  .get(getInvoices);

// Route to create invoice from reservation
router.post("/from-reservation/:reservationId", createInvoiceFromReservation);

// Routes with ID parameter
router
  .route("/:id")
  .get(getInvoice)
  .put(validateRequest(updateInvoiceSchema), updateInvoice)
  .patch(validateRequest(updateInvoiceSchema), updateInvoice)
  .delete(authorize("admin"), deleteInvoice);

// Special actions
router.post("/:id/send", sendInvoiceEmail);
router.patch("/:id/mark-paid", markInvoiceAsPaid);


export default router;
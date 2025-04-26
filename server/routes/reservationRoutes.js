import express from "express";
import {
  createReservation,
  getReservations,
  getReservation,
  updateReservation,
  deleteReservation,
  cancelReservation,
  getMonthlyStats  // Add this new import
} from "../controllers/reservationController.js";
import { protect, authorize } from "../middleware/auth.js";
import validateRequest from "../middleware/validateRequest.js";
import {
  createReservationSchema,
  updateReservationSchema
} from "../validations/reservationSchema.js";

const router = express.Router();

// Apply authentication middleware to all routes
router.use(protect);

// Add the monthly stats endpoint
router.get("/monthly-stats", authorize("admin"), getMonthlyStats);

// Routes that don't need specific params
router
  .route("/")
  .post(validateRequest(createReservationSchema), createReservation)
  .get(getReservations);

// Routes with ID parameter
router
  .route("/:id")
  .get(getReservation)
  .put(validateRequest(updateReservationSchema), updateReservation)
  .patch(validateRequest(updateReservationSchema), updateReservation)
  .delete(authorize("admin"), deleteReservation);

// Cancel reservation route
router.patch("/:id/cancel", cancelReservation);

export default router;
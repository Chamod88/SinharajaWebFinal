// routes/availabilityRoutes.js
import express from "express";
import {
    checkAvailability,
    getAvailabilityCalendar,
    blockDates,
    unblockDates,
    getAvailabilityForPeriod,
    getTimeSlotAvailability, // New endpoint
} from "../controllers/availablityController.js";
import { protect, authorize } from "../middleware/auth.js";
import validateRequest from "../middleware/validateRequest.js";
import {
    checkAvailabilitySchema,
    blockDatesSchema,
    checkAvailabilityWithTimeSchema, // New schema
} from "../validations/availablitySchema.js";

const router = express.Router();

// Public routes
router.post(
    "/check",
    validateRequest(checkAvailabilitySchema),
    checkAvailability
);
router.post(
    "/check-with-time",
    validateRequest(checkAvailabilityWithTimeSchema),
    checkAvailability
); // New route
router.get("/time-slots", getTimeSlotAvailability); // New route

// Private routes (admin only)
router.use(protect);
router.get("/calendar", authorize("admin"), getAvailabilityCalendar);
router.get("/period", getAvailabilityForPeriod);
router.post(
    "/block",
    authorize("admin"),
    validateRequest(blockDatesSchema),
    blockDates
);
router.post("/unblock", authorize("admin"), unblockDates);

export default router;

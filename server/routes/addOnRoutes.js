// routes/addOnRoutes.js
import express from "express";
import {
  getAddOns,
  getAddOn,
  createAddOn,
  updateAddOn,
  deleteAddOn,
  toggleAddOnStatus
} from "../controllers/addOnController.js";
import { protect, authorize } from "../middleware/auth.js";
import validateRequest from "../middleware/validateRequest.js";
import { addOnSchema } from "../validations/addOnSchema.js";

const router = express.Router();

// Public routes
router.get("/", getAddOns);
router.get("/:id", getAddOn);

// Protected routes (admin only)
router.use(protect);
router.use(authorize("admin"));

router.post("/", validateRequest(addOnSchema), createAddOn);
router.put("/:id", validateRequest(addOnSchema), updateAddOn);
router.patch("/:id", validateRequest(addOnSchema), updateAddOn);
router.delete("/:id", deleteAddOn);
router.patch("/:id/toggle-status", toggleAddOnStatus);

export default router;
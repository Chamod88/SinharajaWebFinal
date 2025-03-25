// routes/packageRoutes.js
import express from "express";
import {
  getPackages,
  getPackage,
  createPackage,
  updatePackage,
  deletePackage,
  togglePackageStatus
} from "../controllers/packageController.js";
import { protect, authorize } from "../middleware/auth.js";
import validateRequest from "../middleware/validateRequest.js";
import { packageSchema } from "../validations/packageSchema.js";

const router = express.Router();

// Public routes
router.get("/", getPackages);
router.get("/:id", getPackage);

// Protected routes (admin only)
router.use(protect);
router.use(authorize("admin"));

router.post("/", validateRequest(packageSchema), createPackage);
router.put("/:id", validateRequest(packageSchema), updatePackage);
router.patch("/:id", validateRequest(packageSchema), updatePackage);
router.delete("/:id", deletePackage);
router.patch("/:id/toggle-status", togglePackageStatus);

export default router;
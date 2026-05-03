import express from "express";
import { adminController } from "../controllers/adminController.js";
import { authenticateAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/login", adminController.login);
router.post("/refresh-token", adminController.refreshToken);

// Protected routes
router.use(authenticateAdmin);

router.get("/vendors", adminController.getVendors);
router.get("/vendors/:id", adminController.getVendorById);
router.put("/vendors/:id/approve", adminController.approveVendor);
router.put("/vendors/:id/reject", adminController.rejectVendor);
router.delete("/vendors/:id", adminController.deleteVendor);
router.get("/dashboard", adminController.getDashboard);

export default router;

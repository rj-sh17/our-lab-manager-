import express from "express";
import { vendorController } from "../controllers/vendorController.js";
import { authenticateVendor } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/register", vendorController.register);
router.post("/login", vendorController.login);
router.post("/refresh-token", vendorController.refreshToken);

// Protected routes
router.use(authenticateVendor);

router.get("/profile", vendorController.getProfile);
router.put("/profile", vendorController.updateProfile);
router.post("/upload-documents", vendorController.uploadDocuments);
router.get("/dashboard", vendorController.getDashboard);

export default router;

import express from "express";
import { bookingController } from "../controllers/bookingController.js";
import { authenticateVendor } from "../middleware/auth.js";

const router = express.Router();

// All routes are protected
router.use(authenticateVendor);

router.post("/", bookingController.createBooking);
router.get("/", bookingController.getBookings);
router.get("/stats", bookingController.getStats);
router.get("/:id", bookingController.getBookingById);
router.put("/:id/status", bookingController.updateBookingStatus);
router.post("/:id/upload-report", bookingController.uploadReport);
router.delete("/:id", bookingController.deleteBooking);

export default router;

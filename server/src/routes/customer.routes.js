import express from "express";
import { customerController } from "../controllers/customerController.js";
import { authenticateVendor } from "../middleware/auth.js";

const router = express.Router();

// All routes are protected
router.use(authenticateVendor);

router.post("/", customerController.createCustomer);
router.get("/", customerController.getCustomers);
router.get("/stats", customerController.getStats);
router.get("/:id", customerController.getCustomerById);
router.put("/:id", customerController.updateCustomer);
router.delete("/:id", customerController.deleteCustomer);

export default router;

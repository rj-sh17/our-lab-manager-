import jwt from "jsonwebtoken";
import { adminService } from "../services/adminService.js";

class AdminController {
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await adminService.login(email, password);

      res.status(200).json({
        success: true,
        message: "Admin login successful",
        data: result,
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message || "Admin login failed",
      });
    }
  }

  async getVendors(req, res) {
    try {
      const { page = 1, limit = 10, status, search } = req.query;
      const result = await adminService.getVendors(
        parseInt(page),
        parseInt(limit),
        status,
        search,
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch vendors",
      });
    }
  }

  async getVendorById(req, res) {
    try {
      const { id } = req.params;
      const vendor = await adminService.getVendorById(id);

      res.status(200).json({
        success: true,
        data: vendor,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message || "Vendor not found",
      });
    }
  }

  async approveVendor(req, res) {
    try {
      const { id } = req.params;
      const vendor = await adminService.approveVendor(id, req.admin.id);

      res.status(200).json({
        success: true,
        message: "Vendor approved successfully",
        data: vendor,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message || "Failed to approve vendor",
      });
    }
  }

  async rejectVendor(req, res) {
    try {
      const { id } = req.params;
      const { rejectionReason } = req.body;

      if (!rejectionReason) {
        return res.status(400).json({
          success: false,
          message: "Rejection reason is required",
        });
      }

      const vendor = await adminService.rejectVendor(
        id,
        rejectionReason,
        req.admin.id,
      );

      res.status(200).json({
        success: true,
        message: "Vendor rejected successfully",
        data: vendor,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message || "Failed to reject vendor",
      });
    }
  }

  async getDashboard(req, res) {
    try {
      const stats = await adminService.getDashboardStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch dashboard data",
      });
    }
  }

  async deleteVendor(req, res) {
    try {
      const { id } = req.params;
      const vendor = await adminService.deleteVendor(id);

      res.status(200).json({
        success: true,
        message: "Vendor deleted successfully",
        data: vendor,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message || "Failed to delete vendor",
      });
    }
  }

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

      if (decoded.type !== "refresh" || decoded.role !== "admin") {
        throw new Error("Invalid refresh token");
      }

      const adminData = {
        adminId: decoded.adminId,
        email: decoded.email,
        role: "admin",
      };

      const accessToken = jwt.sign(adminData, process.env.JWT_SECRET, {
        expiresIn: "15m",
      });
      const newRefreshToken = jwt.sign(adminData, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      res.status(200).json({
        success: true,
        data: { accessToken, refreshToken: newRefreshToken },
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }
  }
}

export const adminController = new AdminController();

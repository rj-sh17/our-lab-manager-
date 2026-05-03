import { vendorService } from "../services/vendorService.js";

class VendorController {
  async register(req, res) {
    try {
      const result = await vendorService.register(req.body);

      res.status(201).json({
        success: true,
        message:
          "Vendor registered successfully. Please wait for admin approval.",
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || "Registration failed",
      });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await vendorService.login(email, password);

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message || "Login failed",
      });
    }
  }

  async getProfile(req, res) {
    try {
      const vendor = await vendorService.getProfile(req.vendor.id);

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

  async updateProfile(req, res) {
    try {
      const vendor = await vendorService.updateProfile(req.vendor.id, req.body);

      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: vendor,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || "Profile update failed",
      });
    }
  }

  async uploadDocuments(req, res) {
    try {
      const documents =
        req.files?.map((file) => ({
          url: file.path,
          filename: file.originalname,
        })) || [];

      const vendor = await vendorService.uploadDocuments(
        req.vendor.id,
        documents,
      );

      res.status(200).json({
        success: true,
        message: "Documents uploaded successfully",
        data: vendor,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || "Document upload failed",
      });
    }
  }

  async getDashboard(req, res) {
    try {
      const stats = await vendorService.getDashboardStats(req.vendor.id);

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

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

      if (decoded.type !== "refresh") {
        throw new Error("Invalid refresh token");
      }

      const { accessToken, refreshToken: newRefreshToken } = generateTokens(
        decoded.vendorId,
      );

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

export const vendorController = new VendorController();

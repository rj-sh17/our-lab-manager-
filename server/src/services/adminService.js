import { Vendor } from "../models/Vendor.js";
import { generateTokens } from "../middleware/auth.js";

class AdminService {
  async login(email, password) {
    // For demo purposes, using hardcoded admin credentials
    // In production, create an Admin model
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@labmanager.com";
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      throw new Error("Invalid admin credentials");
    }

    const adminData = {
      adminId: "admin_main",
      email: ADMIN_EMAIL,
      role: "admin"
    };

    const accessToken = jwt.sign(adminData, process.env.JWT_SECRET, { expiresIn: "15m" });
    const refreshToken = jwt.sign(adminData, process.env.JWT_SECRET, { expiresIn: "7d" });

    return {
      admin: {
        id: adminData.adminId,
        email: adminData.email,
        role: adminData.role
      },
      accessToken,
      refreshToken
    };
  }

  async getVendors(page = 1, limit = 10, status = null, search = null) {
    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { labName: { $regex: search, $options: "i" } },
        { ownerName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const skip = (page - 1) * limit;

    const [vendors, total] = await Promise.all([
      Vendor.find(query)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Vendor.countDocuments(query)
    ]);

    return {
      vendors,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getVendorById(vendorId) {
    const vendor = await Vendor.findById(vendorId).select("-password").lean();
    
    if (!vendor) {
      throw new Error("Vendor not found");
    }

    return vendor;
  }

  async approveVendor(vendorId, adminId) {
    const vendor = await Vendor.findByIdAndUpdate(
      vendorId,
      {
        status: "approved",
        isVerified: true,
        approvedAt: new Date(),
        approvedBy: adminId
      },
      { new: true, runValidators: true }
    ).select("-password").lean();

    if (!vendor) {
      throw new Error("Vendor not found");
    }

    return vendor;
  }

  async rejectVendor(vendorId, rejectionReason, adminId) {
    const vendor = await Vendor.findByIdAndUpdate(
      vendorId,
      {
        status: "rejected",
        isVerified: false,
        rejectionReason,
        approvedBy: adminId
      },
      { new: true, runValidators: true }
    ).select("-password").lean();

    if (!vendor) {
      throw new Error("Vendor not found");
    }

    return vendor;
  }

  async getDashboardStats() {
    const [
      totalVendors,
      pendingVendors,
      approvedVendors,
      rejectedVendors,
      recentVendors
    ] = await Promise.all([
      Vendor.countDocuments(),
      Vendor.countDocuments({ status: "pending" }),
      Vendor.countDocuments({ status: "approved" }),
      Vendor.countDocuments({ status: "rejected" }),
      Vendor.find()
        .select("labName ownerName email status createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    return {
      totalVendors,
      pendingVendors,
      approvedVendors,
      rejectedVendors,
      recentVendors
    };
  }

  async deleteVendor(vendorId) {
    const vendor = await Vendor.findByIdAndDelete(vendorId);
    
    if (!vendor) {
      throw new Error("Vendor not found");
    }

    // In production, also delete related customers and bookings
    return vendor;
  }
}

export const adminService = new AdminService();

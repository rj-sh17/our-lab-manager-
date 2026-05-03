import bcrypt from "bcryptjs";
import { Vendor } from "../models/Vendor.js";
import { generateTokens } from "../middleware/auth.js";

class VendorService {
  async register(vendorData) {
    const { email, phone, licenseNumber } = vendorData;

    // Check if vendor already exists
    const existingVendor = await Vendor.findOne({
      $or: [{ email }, { phone }, { licenseNumber }],
    });

    if (existingVendor) {
      let message = "Vendor already exists";
      if (existingVendor.email === email) message = "Email already registered";
      if (existingVendor.phone === phone) message = "Phone already registered";
      if (existingVendor.licenseNumber === licenseNumber)
        message = "License number already registered";

      throw new Error(message);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(vendorData.password, 12);

    // Create vendor
    const vendor = new Vendor({
      ...vendorData,
      password: hashedPassword,
    });

    await vendor.save();

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(vendor._id);

    return {
      vendor: {
        id: vendor._id,
        labName: vendor.labName,
        ownerName: vendor.ownerName,
        email: vendor.email,
        phone: vendor.phone,
        status: vendor.status,
        isVerified: vendor.isVerified,
      },
      accessToken,
      refreshToken,
    };
  }

  async login(email, password) {
    const vendor = await Vendor.findOne({ email }).lean();
    if (!vendor) {
      throw new Error("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, vendor.password);

    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(vendor._id);

    return {
      vendor: {
        id: vendor._id,
        labName: vendor.labName,
        ownerName: vendor.ownerName,
        email: vendor.email,
        phone: vendor.phone,
        status: vendor.status,
        isVerified: vendor.isVerified,
      },
      accessToken,
      refreshToken,
    };
  }

  async getProfile(vendorId) {
    const vendor = await Vendor.findById(vendorId).select("-password").lean();

    if (!vendor) {
      throw new Error("Vendor not found");
    }

    return vendor;
  }

  async updateProfile(vendorId, updateData) {
    const allowedFields = ["labName", "ownerName", "phone", "address"];
    const filteredData = {};

    Object.keys(updateData).forEach((key) => {
      if (allowedFields.includes(key)) {
        filteredData[key] = updateData[key];
      }
    });

    const vendor = await Vendor.findByIdAndUpdate(vendorId, filteredData, {
      new: true,
      runValidators: true,
    })
      .select("-password")
      .lean();

    if (!vendor) {
      throw new Error("Vendor not found");
    }

    return vendor;
  }

  async uploadDocuments(vendorId, documents) {
    const vendor = await Vendor.findByIdAndUpdate(
      vendorId,
      {
        $push: {
          documents: {
            $each: documents,
          },
        },
      },
      { new: true, runValidators: true },
    )
      .select("-password")
      .lean();

    if (!vendor) {
      throw new Error("Vendor not found");
    }

    return vendor;
  }

  async getDashboardStats(vendorId) {
    const { Customer, Booking } = await import("../models/Customer.js");
    const { Booking: BookingModel } = await import("../models/Booking.js");

    const [
      totalCustomers,
      totalBookings,
      pendingBookings,
      completedBookings,
      recentBookings,
    ] = await Promise.all([
      Customer.countDocuments({ vendorId, isActive: true }),
      BookingModel.countDocuments({ vendorId }),
      BookingModel.countDocuments({ vendorId, status: "pending" }),
      BookingModel.countDocuments({ vendorId, status: "completed" }),
      BookingModel.find({ vendorId })
        .populate("customerId", "name phone")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return {
      totalCustomers,
      totalBookings,
      pendingBookings,
      completedBookings,
      recentBookings,
    };
  }
}

export const vendorService = new VendorService();

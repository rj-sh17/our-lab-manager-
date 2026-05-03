import jwt from "jsonwebtoken";
import { Vendor } from "../models/Vendor.js";

export const generateTokens = (vendorId) => {
  const accessToken = jwt.sign(
    { vendorId, type: "access" },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );

  const refreshToken = jwt.sign(
    { vendorId, type: "refresh" },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  return { accessToken, refreshToken };
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error("Invalid token");
  }
};

export const authenticateVendor = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    if (decoded.type !== "access") {
      return res.status(401).json({
        success: false,
        message: "Invalid token type",
      });
    }

    const vendor = await Vendor.findById(decoded.vendorId)
      .select("-password")
      .lean();

    if (!vendor) {
      return res.status(401).json({
        success: false,
        message: "Vendor not found",
      });
    }

    if (vendor.status !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Vendor account not approved",
      });
    }

    req.vendor = vendor;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};

export const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    if (decoded.type !== "access" || decoded.role !== "admin") {
      return res.status(401).json({
        success: false,
        message: "Admin access required",
      });
    }

    req.admin = { id: decoded.adminId, email: decoded.email };
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid admin token",
    });
  }
};

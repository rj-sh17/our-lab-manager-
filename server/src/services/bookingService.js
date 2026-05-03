import { Booking } from "../models/Booking.js";
import { Customer } from "../models/Customer.js";

class BookingService {
  async createBooking(vendorId, bookingData) {
    // Verify customer belongs to vendor
    const customer = await Customer.findOne({
      _id: bookingData.customerId,
      vendorId,
      isActive: true
    });

    if (!customer) {
      throw new Error("Customer not found or doesn't belong to vendor");
    }

    const booking = new Booking({
      ...bookingData,
      vendorId
    });

    await booking.save();
    
    // Populate customer details for response
    await booking.populate("customerId", "name phone age gender");
    
    return booking;
  }

  async getBookings(vendorId, page = 1, limit = 10, status = null, search = null) {
    const query = { vendorId };
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { testName: { $regex: search, $options: "i" } },
        { testType: { $regex: search, $options: "i" } }
      ];
    }

    const skip = (page - 1) * limit;

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate("customerId", "name phone age gender")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(query)
    ]);

    return {
      bookings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getBookingById(vendorId, bookingId) {
    const booking = await Booking.findOne({
      _id: bookingId,
      vendorId
    })
    .populate("customerId", "name phone age gender email address")
    .lean();

    if (!booking) {
      throw new Error("Booking not found");
    }

    return booking;
  }

  async updateBookingStatus(vendorId, bookingId, status, notes = null) {
    const updateData = { status };
    
    if (status === "completed") {
      updateData.completedDate = new Date();
    }

    if (notes) {
      updateData.$push = {
        notes: {
          addedBy: vendorId,
          modelType: "Vendor",
          text: notes,
          createdAt: new Date()
        }
      };
    }

    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, vendorId },
      updateData,
      { new: true, runValidators: true }
    )
    .populate("customerId", "name phone age gender")
    .lean();

    if (!booking) {
      throw new Error("Booking not found");
    }

    return booking;
  }

  async uploadReport(vendorId, bookingId, reportUrl, filename) {
    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, vendorId },
      {
        reportUrl,
        reportFilename: filename,
        status: "completed",
        completedDate: new Date()
      },
      { new: true, runValidators: true }
    )
    .populate("customerId", "name phone age gender")
    .lean();

    if (!booking) {
      throw new Error("Booking not found");
    }

    return booking;
  }

  async getBookingStats(vendorId) {
    const [
      totalBookings,
      pendingBookings,
      completedBookings,
      todayBookings,
      revenue
    ] = await Promise.all([
      Booking.countDocuments({ vendorId }),
      Booking.countDocuments({ vendorId, status: "pending" }),
      Booking.countDocuments({ vendorId, status: "completed" }),
      Booking.countDocuments({ 
        vendorId, 
        scheduledDate: { 
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
          $lt: new Date(new Date().setHours(23, 59, 59, 999))
        }
      }),
      Booking.aggregate([
        { $match: { vendorId, paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ])
    ]);

    return {
      totalBookings,
      pendingBookings,
      completedBookings,
      todayBookings,
      totalRevenue: revenue[0]?.total || 0
    };
  }

  async deleteBooking(vendorId, bookingId) {
    const booking = await Booking.findOneAndDelete({
      _id: bookingId,
      vendorId
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    return booking;
  }
}

export const bookingService = new BookingService();

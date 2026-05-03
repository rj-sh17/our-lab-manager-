import { bookingService } from "../services/bookingService.js";

class BookingController {
  async createBooking(req, res) {
    try {
      const booking = await bookingService.createBooking(req.vendor.id, req.body);
      
      res.status(201).json({
        success: true,
        message: "Booking created successfully",
        data: booking
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || "Failed to create booking"
      });
    }
  }

  async getBookings(req, res) {
    try {
      const { page = 1, limit = 10, status, search } = req.query;
      const result = await bookingService.getBookings(
        req.vendor.id,
        parseInt(page),
        parseInt(limit),
        status,
        search
      );
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch bookings"
      });
    }
  }

  async getBookingById(req, res) {
    try {
      const { id } = req.params;
      const booking = await bookingService.getBookingById(req.vendor.id, id);
      
      res.status(200).json({
        success: true,
        data: booking
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message || "Booking not found"
      });
    }
  }

  async updateBookingStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;
      
      const booking = await bookingService.updateBookingStatus(
        req.vendor.id, 
        id, 
        status, 
        notes
      );
      
      res.status(200).json({
        success: true,
        message: "Booking status updated successfully",
        data: booking
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || "Failed to update booking status"
      });
    }
  }

  async uploadReport(req, res) {
    try {
      const { id } = req.params;
      const reportUrl = req.file?.path;
      const filename = req.file?.originalname;
      
      if (!reportUrl) {
        return res.status(400).json({
          success: false,
          message: "Report file is required"
        });
      }
      
      const booking = await bookingService.uploadReport(
        req.vendor.id, 
        id, 
        reportUrl, 
        filename
      );
      
      res.status(200).json({
        success: true,
        message: "Report uploaded successfully",
        data: booking
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || "Failed to upload report"
      });
    }
  }

  async getStats(req, res) {
    try {
      const stats = await bookingService.getBookingStats(req.vendor.id);
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch booking stats"
      });
    }
  }

  async deleteBooking(req, res) {
    try {
      const { id } = req.params;
      const booking = await bookingService.deleteBooking(req.vendor.id, id);
      
      res.status(200).json({
        success: true,
        message: "Booking deleted successfully",
        data: booking
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message || "Booking not found"
      });
    }
  }
}

export const bookingController = new BookingController();

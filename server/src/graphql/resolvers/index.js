import { Vendor } from "../../models/Vendor.js";
import { Customer } from "../../models/Customer.js";
import { Booking } from "../../models/Booking.js";
import { vendorService } from "../../services/vendorService.js";
import { adminService } from "../../services/adminService.js";
import { customerService } from "../../services/customerService.js";
import { bookingService } from "../../services/bookingService.js";
import { logger } from "../../utils/logger.js";

// Helper function to format pagination
const formatPagination = (page, limit, total) => ({
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
  page,
  pages: Math.ceil(total / limit),
  total,
});

// Helper function to format connection
const formatConnection = (data, pageInfo) => ({
  edges: data.map((item, index) => ({
    node: item,
    cursor: Buffer.from(`${page}:${index}`).toString("base64"),
  })),
  pageInfo,
});

export const resolvers = {
  Query: {
    // Vendor queries
    vendor: async (_, { id }, context) => {
      try {
        logger.debug(`GraphQL: Fetching vendor ${id}`);
        const vendor = await Vendor.findById(id).select("-password").lean();
        return vendor;
      } catch (error) {
        logger.error("GraphQL vendor query error", error);
        throw error;
      }
    },

    vendors: async (_, { filter, page = 1, limit = 10 }, context) => {
      try {
        logger.debug(`GraphQL: Fetching vendors with filter`, {
          filter,
          page,
          limit,
        });

        const query = {};
        if (filter?.status) query.status = filter.status.toLowerCase();
        if (filter?.search) {
          query.$or = [
            { labName: { $regex: filter.search, $options: "i" } },
            { ownerName: { $regex: filter.search, $options: "i" } },
            { email: { $regex: filter.search, $options: "i" } },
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
          Vendor.countDocuments(query),
        ]);

        const pageInfo = formatPagination(page, limit, total);
        return formatConnection(vendors, pageInfo);
      } catch (error) {
        logger.error("GraphQL vendors query error", error);
        throw error;
      }
    },

    vendorDashboard: async (_, __, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Fetching vendor dashboard for ${context.vendor.id}`,
        );

        const stats = await vendorService.getDashboardStats(context.vendor.id);
        return stats;
      } catch (error) {
        logger.error("GraphQL vendorDashboard query error", error);
        throw error;
      }
    },

    // Customer queries
    customer: async (_, { id }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Fetching customer ${id} for vendor ${context.vendor.id}`,
        );

        const customer = await Customer.findOne({
          _id: id,
          vendorId: context.vendor.id,
        }).lean();
        return customer;
      } catch (error) {
        logger.error("GraphQL customer query error", error);
        throw error;
      }
    },

    customers: async (_, { search, page = 1, limit = 10 }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Fetching customers for vendor ${context.vendor.id}`,
          { search, page, limit },
        );

        const result = await customerService.getCustomers(
          context.vendor.id,
          page,
          limit,
          search,
        );
        const pageInfo = formatPagination(page, limit, result.pagination.total);
        return formatConnection(result.customers, pageInfo);
      } catch (error) {
        logger.error("GraphQL customers query error", error);
        throw error;
      }
    },

    customerStats: async (_, __, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Fetching customer stats for vendor ${context.vendor.id}`,
        );

        const stats = await customerService.getCustomerStats(context.vendor.id);
        return stats;
      } catch (error) {
        logger.error("GraphQL customerStats query error", error);
        throw error;
      }
    },

    // Booking queries
    booking: async (_, { id }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Fetching booking ${id} for vendor ${context.vendor.id}`,
        );

        const booking = await Booking.findOne({
          _id: id,
          vendorId: context.vendor.id,
        })
          .populate("customerId", "name phone age gender")
          .lean();
        return booking;
      } catch (error) {
        logger.error("GraphQL booking query error", error);
        throw error;
      }
    },

    bookings: async (_, { filter, page = 1, limit = 10 }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Fetching bookings for vendor ${context.vendor.id}`,
          { filter, page, limit },
        );

        const result = await bookingService.getBookings(
          context.vendor.id,
          page,
          limit,
          filter?.status,
          filter?.search,
        );
        const pageInfo = formatPagination(page, limit, result.pagination.total);
        return formatConnection(result.bookings, pageInfo);
      } catch (error) {
        logger.error("GraphQL bookings query error", error);
        throw error;
      }
    },

    bookingStats: async (_, __, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Fetching booking stats for vendor ${context.vendor.id}`,
        );

        const stats = await bookingService.getBookingStats(context.vendor.id);
        return stats;
      } catch (error) {
        logger.error("GraphQL bookingStats query error", error);
        throw error;
      }
    },

    // Admin queries
    adminVendors: async (_, { filter, page = 1, limit = 10 }, context) => {
      try {
        if (!context.admin) throw new Error("Admin authentication required");
        logger.debug(`GraphQL: Admin fetching vendors`, {
          filter,
          page,
          limit,
        });

        const result = await adminService.getVendors(
          page,
          limit,
          filter?.status,
          filter?.search,
        );
        const pageInfo = formatPagination(page, limit, result.pagination.total);
        return formatConnection(result.vendors, pageInfo);
      } catch (error) {
        logger.error("GraphQL adminVendors query error", error);
        throw error;
      }
    },

    adminDashboard: async (_, __, context) => {
      try {
        if (!context.admin) throw new Error("Admin authentication required");
        logger.debug(`GraphQL: Admin fetching dashboard`);

        const stats = await adminService.getDashboardStats();
        return stats;
      } catch (error) {
        logger.error("GraphQL adminDashboard query error", error);
        throw error;
      }
    },
  },

  Mutation: {
    // Auth mutations
    vendorRegister: async (_, { input }) => {
      try {
        logger.info("GraphQL: Vendor registration attempt", {
          email: input.email,
        });
        const result = await vendorService.register(input);
        logger.info(`GraphQL: Vendor registered successfully`, {
          vendorId: result.vendor.id,
        });
        return result;
      } catch (error) {
        logger.error("GraphQL vendorRegister mutation error", error);
        throw error;
      }
    },

    vendorLogin: async (_, { input }) => {
      try {
        logger.info("GraphQL: Vendor login attempt", { email: input.email });
        const result = await vendorService.login(input.email, input.password);
        logger.info(`GraphQL: Vendor logged in successfully`, {
          vendorId: result.vendor.id,
        });
        return result;
      } catch (error) {
        logger.error("GraphQL vendorLogin mutation error", error);
        throw error;
      }
    },

    adminLogin: async (_, { email, password }) => {
      try {
        logger.info("GraphQL: Admin login attempt", { email });
        const result = await adminService.login(email, password);
        logger.info(`GraphQL: Admin logged in successfully`);
        return result;
      } catch (error) {
        logger.error("GraphQL adminLogin mutation error", error);
        throw error;
      }
    },

    // Customer mutations
    createCustomer: async (_, { input }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Creating customer for vendor ${context.vendor.id}`,
          input,
        );

        const customer = await customerService.createCustomer(
          context.vendor.id,
          input,
        );
        logger.info(`GraphQL: Customer created successfully`, {
          customerId: customer._id,
        });
        return customer;
      } catch (error) {
        logger.error("GraphQL createCustomer mutation error", error);
        throw error;
      }
    },

    updateCustomer: async (_, { id, input }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Updating customer ${id} for vendor ${context.vendor.id}`,
          input,
        );

        const customer = await customerService.updateCustomer(
          context.vendor.id,
          id,
          input,
        );
        logger.info(`GraphQL: Customer updated successfully`, {
          customerId: id,
        });
        return customer;
      } catch (error) {
        logger.error("GraphQL updateCustomer mutation error", error);
        throw error;
      }
    },

    deleteCustomer: async (_, { id }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Deleting customer ${id} for vendor ${context.vendor.id}`,
        );

        const customer = await customerService.deleteCustomer(
          context.vendor.id,
          id,
        );
        logger.info(`GraphQL: Customer deleted successfully`, {
          customerId: id,
        });
        return customer;
      } catch (error) {
        logger.error("GraphQL deleteCustomer mutation error", error);
        throw error;
      }
    },

    // Booking mutations
    createBooking: async (_, { input }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Creating booking for vendor ${context.vendor.id}`,
          input,
        );

        const booking = await bookingService.createBooking(
          context.vendor.id,
          input,
        );
        logger.info(`GraphQL: Booking created successfully`, {
          bookingId: booking._id,
        });
        return booking;
      } catch (error) {
        logger.error("GraphQL createBooking mutation error", error);
        throw error;
      }
    },

    updateBooking: async (_, { id, input }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Updating booking ${id} for vendor ${context.vendor.id}`,
          input,
        );

        const booking = await bookingService.updateBookingStatus(
          context.vendor.id,
          id,
          input.status,
          input.notes,
        );
        logger.info(`GraphQL: Booking updated successfully`, { bookingId: id });
        return booking;
      } catch (error) {
        logger.error("GraphQL updateBooking mutation error", error);
        throw error;
      }
    },

    deleteBooking: async (_, { id }, context) => {
      try {
        if (!context.vendor) throw new Error("Authentication required");
        logger.debug(
          `GraphQL: Deleting booking ${id} for vendor ${context.vendor.id}`,
        );

        const booking = await bookingService.deleteBooking(
          context.vendor.id,
          id,
        );
        logger.info(`GraphQL: Booking deleted successfully`, { bookingId: id });
        return booking;
      } catch (error) {
        logger.error("GraphQL deleteBooking mutation error", error);
        throw error;
      }
    },

    // Admin mutations
    approveVendor: async (_, { id }, context) => {
      try {
        if (!context.admin) throw new Error("Admin authentication required");
        logger.debug(`GraphQL: Approving vendor ${id}`);

        const vendor = await adminService.approveVendor(id, context.admin.id);
        logger.info(`GraphQL: Vendor approved successfully`, { vendorId: id });
        return vendor;
      } catch (error) {
        logger.error("GraphQL approveVendor mutation error", error);
        throw error;
      }
    },

    rejectVendor: async (_, { id, rejectionReason }, context) => {
      try {
        if (!context.admin) throw new Error("Admin authentication required");
        logger.debug(`GraphQL: Rejecting vendor ${id}`, { rejectionReason });

        const vendor = await adminService.rejectVendor(
          id,
          rejectionReason,
          context.admin.id,
        );
        logger.info(`GraphQL: Vendor rejected successfully`, { vendorId: id });
        return vendor;
      } catch (error) {
        logger.error("GraphQL rejectVendor mutation error", error);
        throw error;
      }
    },

    deleteVendor: async (_, { id }, context) => {
      try {
        if (!context.admin) throw new Error("Admin authentication required");
        logger.debug(`GraphQL: Deleting vendor ${id}`);

        const vendor = await adminService.deleteVendor(id);
        logger.info(`GraphQL: Vendor deleted successfully`, { vendorId: id });
        return vendor;
      } catch (error) {
        logger.error("GraphQL deleteVendor mutation error", error);
        throw error;
      }
    },
  },
};

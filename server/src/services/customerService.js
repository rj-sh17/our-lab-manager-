import { Customer } from "../models/Customer.js";

class CustomerService {
  async createCustomer(vendorId, customerData) {
    // Check if customer with same phone exists for this vendor
    const existingCustomer = await Customer.findOne({
      vendorId,
      phone: customerData.phone
    });

    if (existingCustomer) {
      throw new Error("Customer with this phone number already exists");
    }

    const customer = new Customer({
      ...customerData,
      vendorId
    });

    await customer.save();
    return customer;
  }

  async getCustomers(vendorId, page = 1, limit = 10, search = null) {
    const query = { vendorId, isActive: true };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    const skip = (page - 1) * limit;

    const [customers, total] = await Promise.all([
      Customer.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Customer.countDocuments(query)
    ]);

    return {
      customers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getCustomerById(vendorId, customerId) {
    const customer = await Customer.findOne({
      _id: customerId,
      vendorId,
      isActive: true
    }).lean();

    if (!customer) {
      throw new Error("Customer not found");
    }

    return customer;
  }

  async updateCustomer(vendorId, customerId, updateData) {
    const allowedFields = ["name", "age", "gender", "phone", "email", "address", "medicalHistory"];
    const filteredData = {};
    
    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredData[key] = updateData[key];
      }
    });

    const customer = await Customer.findOneAndUpdate(
      { _id: customerId, vendorId },
      filteredData,
      { new: true, runValidators: true }
    ).lean();

    if (!customer) {
      throw new Error("Customer not found");
    }

    return customer;
  }

  async deleteCustomer(vendorId, customerId) {
    const customer = await Customer.findOneAndUpdate(
      { _id: customerId, vendorId },
      { isActive: false },
      { new: true }
    ).lean();

    if (!customer) {
      throw new Error("Customer not found");
    }

    return customer;
  }

  async getCustomerStats(vendorId) {
    const stats = await Customer.aggregate([
      { $match: { vendorId, isActive: true } },
      {
        $group: {
          _id: null,
          totalCustomers: { $sum: 1 },
          avgAge: { $avg: "$age" },
          genderDistribution: {
            $push: "$gender"
          }
        }
      }
    ]);

    const result = stats[0] || { totalCustomers: 0, avgAge: 0, genderDistribution: [] };

    const genderCount = result.genderDistribution.reduce((acc, gender) => {
      acc[gender] = (acc[gender] || 0) + 1;
      return acc;
    }, {});

    return {
      totalCustomers: result.totalCustomers,
      avgAge: Math.round(result.avgAge),
      genderDistribution: genderCount
    };
  }
}

export const customerService = new CustomerService();

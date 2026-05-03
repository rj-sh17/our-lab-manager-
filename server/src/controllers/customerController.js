import { customerService } from "../services/customerService.js";

class CustomerController {
  async createCustomer(req, res) {
    try {
      const customer = await customerService.createCustomer(req.vendor.id, req.body);
      
      res.status(201).json({
        success: true,
        message: "Customer created successfully",
        data: customer
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || "Failed to create customer"
      });
    }
  }

  async getCustomers(req, res) {
    try {
      const { page = 1, limit = 10, search } = req.query;
      const result = await customerService.getCustomers(
        req.vendor.id,
        parseInt(page),
        parseInt(limit),
        search
      );
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch customers"
      });
    }
  }

  async getCustomerById(req, res) {
    try {
      const { id } = req.params;
      const customer = await customerService.getCustomerById(req.vendor.id, id);
      
      res.status(200).json({
        success: true,
        data: customer
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message || "Customer not found"
      });
    }
  }

  async updateCustomer(req, res) {
    try {
      const { id } = req.params;
      const customer = await customerService.updateCustomer(req.vendor.id, id, req.body);
      
      res.status(200).json({
        success: true,
        message: "Customer updated successfully",
        data: customer
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || "Failed to update customer"
      });
    }
  }

  async deleteCustomer(req, res) {
    try {
      const { id } = req.params;
      const customer = await customerService.deleteCustomer(req.vendor.id, id);
      
      res.status(200).json({
        success: true,
        message: "Customer deleted successfully",
        data: customer
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message || "Customer not found"
      });
    }
  }

  async getStats(req, res) {
    try {
      const stats = await customerService.getCustomerStats(req.vendor.id);
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch customer stats"
      });
    }
  }
}

export const customerController = new CustomerController();

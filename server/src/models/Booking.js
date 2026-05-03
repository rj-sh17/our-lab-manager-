import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
    index: true
  },
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Vendor",
    required: true,
    index: true
  },
  testType: {
    type: String,
    required: true,
    enum: [
      "blood_test",
      "x_ray",
      "mri",
      "ct_scan",
      "ultrasound",
      "ecg",
      "echo",
      "pathology",
      "biopsy",
      "other"
    ],
    index: true
  },
  testName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ["pending", "sample_collected", "processing", "completed", "cancelled"],
    default: "pending",
    index: true
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high", "urgent"],
    default: "medium"
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  completedDate: Date,
  reportUrl: {
    type: String,
    trim: true
  },
  reportFilename: String,
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "refunded"],
    default: "pending"
  },
  notes: [{
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "notes.modelType"
    },
    modelType: {
      type: String,
      enum: ["Vendor", "Admin"]
    },
    text: String,
    createdAt: { type: Date, default: Date.now }
  }],
  sampleCollectedBy: String,
  technicianNotes: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for efficient queries
bookingSchema.index({ vendorId: 1, status: 1, createdAt: -1 });
bookingSchema.index({ customerId: 1, createdAt: -1 });
bookingSchema.index({ vendorId: 1, scheduledDate: -1 });
bookingSchema.index({ status: 1, scheduledDate: 1 });

export const Booking = mongoose.model("Booking", bookingSchema);

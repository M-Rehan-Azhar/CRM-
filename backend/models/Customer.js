const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true
    },
    company: {
      type: String,
      required: [true, "Company is required"],
      trim: true
    },
    status: {
      type: String,
      required: [true, "Status is required"],
      enum: ["Lead", "Active", "Inactive"],
      default: "Lead"
    },
    address: {
      type: String,
      trim: true
    },
    notes: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);

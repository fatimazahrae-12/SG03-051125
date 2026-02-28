const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      unique: true,
      sparse: true, // Allow multiple null values
    },
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
    },
    icon: {
      type: String,
      default: null,
    },
    category: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
    }
  },
  {
    timestamps: true,
  }
);


const Services = mongoose.models.Services || mongoose.model("Services", ServiceSchema);

module.exports = Services;

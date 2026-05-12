const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  caseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FundRequest',
    required: true,
  },
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Optional, only if logged in
  },
  donorName: {
    type: String,
    default: 'Anonymous',
  },
  amount: {
    type: Number,
    required: true,
  },
  paymentId: {
    type: String, // Transaction ID
    required: true
  },
  screenshot: {
    type: String, // Cloudinary URL
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('Donation', donationSchema);

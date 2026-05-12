const mongoose = require('mongoose');

const fundRequestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  patientName: {
    type: String,
    required: true,
  },
  disease: {
    type: String,
    required: true,
  },
  urgency: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium',
  },
  location: {
    type: String,
    required: true,
  },
  targetAmount: {
    type: Number,
    required: true,
  },
  raisedAmount: {
    type: Number,
    default: 0,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userEmail: {
    type: String,
    required: true,
  },
  billImage: {
    type: String,
    required: true,
  },
  patientReports: {
    type: String,
  },
  upiId: {
    type: String,
    required: true,
  },
  upiQrCode: {
    type: String,
    required: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('FundRequest', fundRequestSchema);

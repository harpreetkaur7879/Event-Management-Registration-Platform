const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    registrationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    ticketCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    ticketCategoryName: {
      type: String,
      required: true,
    },
    participantName: {
      type: String,
      trim: true,
      default: '',
    },
    participantEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    participantPhone: {
      type: String,
      trim: true,
      default: '',
    },
    responses: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {},
    },
    qrCodeDataUrl: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Registration', registrationSchema);

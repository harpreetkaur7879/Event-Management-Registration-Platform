const mongoose = require('mongoose');

const landingSectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['about', 'schedule', 'speakers', 'sponsors', 'venue', 'faqs', 'contact'],
      required: true,
    },
    title: { type: String, required: true },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const formFieldSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: [
        'short_text',
        'long_text',
        'email',
        'phone',
        'number',
        'dropdown',
        'radio',
        'checkbox',
        'date',
        'file',
      ],
      required: true,
    },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    options: [{ type: String }],
    order: { type: Number, default: 0 },
    validation: {
      minLength: Number,
      maxLength: Number,
      min: Number,
      max: Number,
    },
  },
  { _id: false }
);

const ticketCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  registeredCount: { type: Number, default: 0, min: 0 },
});

const eventSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
    },
    mode: {
      type: String,
      enum: ['online', 'offline', 'hybrid'],
      default: 'offline',
    },
    venue: {
      type: String,
      default: '',
      trim: true,
    },
    onlineLink: {
      type: String,
      default: '',
      trim: true,
    },
    organizerName: {
      type: String,
      default: '',
      trim: true,
    },
    contactEmail: {
      type: String,
      default: '',
      trim: true,
    },
    contactPhone: {
      type: String,
      default: '',
      trim: true,
    },
    bannerImage: {
      type: String,
      default: '',
    },
    logoImage: {
      type: String,
      default: '',
    },
    galleryImages: [{ type: String }],
    promoVideoUrl: {
      type: String,
      default: '',
    },
    landingPage: {
      template: {
        type: String,
        enum: ['modern', 'luma_warm', 'luma_glass', 'summit', 'executive', 'cyber_lime'],
        default: 'modern',
      },
      theme: {
        primaryColor: { type: String, default: '#4f46e5' },
        accentColor: { type: String, default: '#0ea5e9' },
        fontFamily: { type: String, default: 'Inter' },
      },
      heroHeading: { type: String, default: '' },
      heroSubheading: { type: String, default: '' },
      highlights: [{ type: String }],
      sections: [landingSectionSchema],
    },
    formFields: [formFieldSchema],
    ticketCategories: [ticketCategorySchema],
    maxRegistrations: {
      type: Number,
      default: 500,
      min: 1,
    },
    registrationStart: {
      type: Date,
    },
    registrationEnd: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'cancelled'],
      default: 'draft',
    },
    isTakenDown: {
      type: Boolean,
      default: false,
    },
    takeDownReason: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);

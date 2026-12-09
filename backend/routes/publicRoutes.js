const express = require('express');
const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { sendConfirmationEmail } = require('../utils/email');

const router = express.Router();

const isPreviewAuthorized = (req, event) => {
  if (req.query.preview !== 'true') return false;
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    return decoded.role === 'organization' && String(decoded.id) === String(event.organization._id || event.organization);
  } catch {
    return false;
  }
};

router.get('/events/:slug', async (req, res, next) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug.toLowerCase() })
      .populate('organization', 'name logo description email phone')
      .lean();

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.isTakenDown) {
      return res.status(403).json({
        message: 'This event has been removed by platform moderation.',
      });
    }

    const previewAllowed = isPreviewAuthorized(req, event);
    if (event.status !== 'published' && event.status !== 'closed' && !previewAllowed) {
      return res.status(404).json({ message: 'This event is not published yet' });
    }

    const totalRegistrations = await Registration.countDocuments({
      event: event._id,
      status: 'confirmed',
    });

    const totalCategorySeats = event.ticketCategories.reduce((sum, t) => sum + t.quantity, 0);
    const effectiveLimit = Math.min(event.maxRegistrations || totalCategorySeats, totalCategorySeats);
    const seatsRemaining = Math.max(0, effectiveLimit - totalRegistrations);

    const now = new Date();
    const isBeforeStart = event.registrationStart && now < new Date(event.registrationStart);
    const isAfterEnd = event.registrationEnd && now > new Date(event.registrationEnd);
    const isRegistrationOpen =
      event.status === 'published' && !isBeforeStart && !isAfterEnd && seatsRemaining > 0;

    res.json({
      event,
      availability: {
        totalRegistrations,
        seatsRemaining,
        isRegistrationOpen,
        isBeforeStart: Boolean(isBeforeStart),
        isAfterEnd: Boolean(isAfterEnd),
        isSoldOut: seatsRemaining <= 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

const validateResponses = (formFields, responses) => {
  const errors = [];
  for (const field of formFields) {
    const value = responses?.[field.name];
    const isEmpty =
      value === undefined ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0);

    if (field.required && isEmpty) {
      errors.push(`${field.label} is required`);
      continue;
    }

    if (isEmpty) continue;

    if (field.type === 'email' && !/^\S+@\S+\.\S+$/.test(String(value))) {
      errors.push(`${field.label} must be a valid email address`);
    }

    if (field.type === 'phone' && !/^[+\d\s()-]{7,20}$/.test(String(value))) {
      errors.push(`${field.label} must be a valid phone number`);
    }

    if (field.type === 'number') {
      const num = Number(value);
      if (Number.isNaN(num)) {
        errors.push(`${field.label} must be a number`);
      } else {
        if (field.validation?.min !== undefined && num < field.validation.min) {
          errors.push(`${field.label} must be at least ${field.validation.min}`);
        }
        if (field.validation?.max !== undefined && num > field.validation.max) {
          errors.push(`${field.label} must be at most ${field.validation.max}`);
        }
      }
    }

    if (typeof value === 'string') {
      if (field.validation?.minLength && value.length < field.validation.minLength) {
        errors.push(`${field.label} must be at least ${field.validation.minLength} characters`);
      }
      if (field.validation?.maxLength && value.length > field.validation.maxLength) {
        errors.push(`${field.label} must be at most ${field.validation.maxLength} characters`);
      }
    }
  }
  return errors;
};

router.post('/events/:slug/register', async (req, res, next) => {
  try {
    const { ticketCategoryId, responses } = req.body;

    const event = await Event.findOne({ slug: req.params.slug.toLowerCase() });
    if (!event || event.isTakenDown) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.status !== 'published') {
      return res.status(400).json({ message: 'Registrations are currently closed for this event' });
    }

    const now = new Date();
    if (event.registrationStart && now < new Date(event.registrationStart)) {
      return res.status(400).json({ message: 'Registration has not started yet' });
    }
    if (event.registrationEnd && now > new Date(event.registrationEnd)) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    const totalCurrent = await Registration.countDocuments({
      event: event._id,
      status: 'confirmed',
    });
    if (totalCurrent >= event.maxRegistrations) {
      return res.status(400).json({ message: 'This event has reached maximum capacity' });
    }

    const ticket = event.ticketCategories.id(ticketCategoryId);
    if (!ticket) {
      return res.status(400).json({ message: 'Please select a valid ticket category' });
    }

    const validationErrors = validateResponses(event.formFields, responses);
    if (validationErrors.length > 0) {
      return res.status(400).json({ message: validationErrors[0], errors: validationErrors });
    }

    // Atomic seat increment to prevent race-condition overbooking
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: event._id,
        'ticketCategories._id': ticketCategoryId,
        $expr: {
          $lt: [
            {
              $let: {
                vars: {
                  cat: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: '$ticketCategories',
                          as: 't',
                          cond: { $eq: ['$$t._id', ticket._id] },
                        },
                      },
                      0,
                    ],
                  },
                },
                in: '$$cat.registeredCount',
              },
            },
            ticket.quantity,
          ],
        },
      },
      { $inc: { 'ticketCategories.$.registeredCount': 1 } },
      { new: true }
    );

    if (!updatedEvent) {
      return res.status(400).json({ message: 'Selected ticket category is sold out' });
    }

    const registrationId = `EVT-${Date.now().toString(36).toUpperCase().slice(-4)}${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;

    const participantName =
      responses?.fullName || responses?.name || responses?.['Full Name'] || '';
    const participantEmail =
      responses?.email || responses?.['Email Address'] || responses?.['Email'] || '';
    const participantPhone =
      responses?.phone || responses?.['Phone Number'] || responses?.['Phone'] || '';

    const qrPayload = JSON.stringify({
      registrationId,
      event: event.name,
      ticket: ticket.name,
      participant: participantName,
    });
    const qrCodeDataUrl = await QRCode.toDataURL(qrPayload, {
      width: 240,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    });

    const registration = await Registration.create({
      registrationId,
      event: event._id,
      organization: event.organization,
      ticketCategoryId: ticket._id,
      ticketCategoryName: ticket.name,
      participantName,
      participantEmail,
      participantPhone,
      responses,
      qrCodeDataUrl,
    });

    if (participantEmail) {
      sendConfirmationEmail({
        to: participantEmail,
        participantName,
        eventName: event.name,
        eventDate: event.date,
        eventTime: `${event.startTime} - ${event.endTime}`,
        venue: event.mode === 'online' ? 'Online Event' : event.venue,
        registrationId,
        ticketCategory: ticket.name,
        qrCodeDataUrl,
      });
    }

    res.status(201).json({
      registration: {
        registrationId: registration.registrationId,
        ticketCategoryName: registration.ticketCategoryName,
        participantName: registration.participantName,
        participantEmail: registration.participantEmail,
        qrCodeDataUrl: registration.qrCodeDataUrl,
        createdAt: registration.createdAt,
        event: {
          name: event.name,
          slug: event.slug,
          date: event.date,
          startTime: event.startTime,
          endTime: event.endTime,
          venue: event.venue,
          mode: event.mode,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/registrations/:registrationId', async (req, res, next) => {
  try {
    const registration = await Registration.findOne({
      registrationId: req.params.registrationId,
    })
      .populate('event', 'name slug date startTime endTime venue mode bannerImage')
      .lean();

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    res.json({ registration });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

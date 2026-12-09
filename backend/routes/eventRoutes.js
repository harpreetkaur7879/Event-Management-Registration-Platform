const express = require('express');
const slugify = require('slugify');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protectOrg } = require('../middleware/auth');

const router = express.Router();

router.use(protectOrg);

const generateUniqueSlug = async (name) => {
  const base = slugify(name, { lower: true, strict: true }) || 'event';
  let slug = base;
  let exists = await Event.findOne({ slug });
  let counter = 1;
  while (exists) {
    slug = `${base}-${Math.random().toString(36).substring(2, 6)}${counter > 1 ? counter : ''}`;
    exists = await Event.findOne({ slug });
    counter++;
  }
  return slug;
};

const defaultSections = (eventData, org) => [
  {
    id: 'sec-about',
    type: 'about',
    title: 'About the Event',
    enabled: true,
    order: 0,
    data: {
      content: eventData.description || '',
    },
  },
  {
    id: 'sec-schedule',
    type: 'schedule',
    title: 'Event Schedule',
    enabled: true,
    order: 1,
    data: {
      items: [
        {
          time: eventData.startTime || '10:00 AM',
          title: 'Registration & Opening Remarks',
          speaker: eventData.organizerName || org.name,
          description: 'Welcome attendees and kickoff session.',
        },
      ],
    },
  },
  {
    id: 'sec-speakers',
    type: 'speakers',
    title: 'Speakers & Guests',
    enabled: true,
    order: 2,
    data: {
      items: [],
    },
  },
  {
    id: 'sec-sponsors',
    type: 'sponsors',
    title: 'Sponsors & Partners',
    enabled: false,
    order: 3,
    data: {
      items: [],
    },
  },
  {
    id: 'sec-venue',
    type: 'venue',
    title: 'Venue & Logistics',
    enabled: true,
    order: 4,
    data: {
      venueName: eventData.venue || 'To be announced',
      directions: '',
    },
  },
  {
    id: 'sec-faqs',
    type: 'faqs',
    title: 'Frequently Asked Questions',
    enabled: true,
    order: 5,
    data: {
      items: [
        {
          question: 'Is registration free?',
          answer: 'Yes, all passes for this event are completely free upon registration.',
        },
      ],
    },
  },
  {
    id: 'sec-contact',
    type: 'contact',
    title: 'Contact Information',
    enabled: true,
    order: 6,
    data: {
      email: eventData.contactEmail || org.email,
      phone: eventData.contactPhone || org.phone,
    },
  },
];

const defaultFormFields = () => [
  {
    id: 'fld-fullname',
    label: 'Full Name',
    name: 'fullName',
    type: 'short_text',
    required: true,
    placeholder: 'Enter your full name',
    options: [],
    order: 0,
  },
  {
    id: 'fld-email',
    label: 'Email Address',
    name: 'email',
    type: 'email',
    required: true,
    placeholder: 'you@example.com',
    options: [],
    order: 1,
  },
  {
    id: 'fld-phone',
    label: 'Phone Number',
    name: 'phone',
    type: 'phone',
    required: true,
    placeholder: '+1 (555) 000-0000',
    options: [],
    order: 2,
  },
];

router.get('/dashboard', async (req, res, next) => {
  try {
    const orgId = req.org._id;
    const now = new Date();

    const [events, totalRegistrations, recentRegistrations] = await Promise.all([
      Event.find({ organization: orgId }).sort({ date: 1 }).lean(),
      Registration.countDocuments({ organization: orgId }),
      Registration.find({ organization: orgId })
        .populate('event', 'name slug date')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const regCounts = await Registration.aggregate([
      { $match: { organization: orgId } },
      { $group: { _id: '$event', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(regCounts.map((r) => [String(r._id), r.count]));

    const enrichedEvents = events.map((ev) => ({
      ...ev,
      registrationCount: countMap[String(ev._id)] || 0,
    }));

    const upcomingEvents = enrichedEvents.filter(
      (ev) => new Date(ev.date) >= now && ev.status !== 'cancelled'
    );
    const pastEvents = enrichedEvents.filter((ev) => new Date(ev.date) < now);

    res.json({
      stats: {
        totalEvents: events.length,
        activeEvents: events.filter((e) => e.status === 'published' && !e.isTakenDown).length,
        totalRegistrations,
      },
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const events = await Event.find({ organization: req.org._id })
      .sort({ createdAt: -1 })
      .lean();

    const regCounts = await Registration.aggregate([
      { $match: { organization: req.org._id } },
      { $group: { _id: '$event', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(regCounts.map((r) => [String(r._id), r.count]));

    const result = events.map((ev) => ({
      ...ev,
      registrationCount: countMap[String(ev._id)] || 0,
    }));

    res.json({ events: result });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const {
      name,
      description,
      category,
      date,
      startTime,
      endTime,
      mode,
      venue,
      onlineLink,
      organizerName,
      contactEmail,
      contactPhone,
      bannerImage,
      logoImage,
      galleryImages,
      promoVideoUrl,
      maxRegistrations,
      registrationStart,
      registrationEnd,
      ticketCategories,
    } = req.body;

    if (!name || !description || !category || !date || !startTime || !endTime) {
      return res.status(400).json({
        message: 'Name, description, category, date, start time, and end time are required',
      });
    }

    const slug = await generateUniqueSlug(name);

    const tickets =
      Array.isArray(ticketCategories) && ticketCategories.length > 0
        ? ticketCategories
        : [
            {
              name: 'General Admission',
              description: 'Standard free entry pass',
              quantity: Number(maxRegistrations) || 200,
              registeredCount: 0,
            },
          ];

    const event = await Event.create({
      organization: req.org._id,
      name,
      slug,
      description,
      category,
      date,
      startTime,
      endTime,
      mode: mode || 'offline',
      venue: venue || '',
      onlineLink: onlineLink || '',
      organizerName: organizerName || req.org.name,
      contactEmail: contactEmail || req.org.email,
      contactPhone: contactPhone || req.org.phone,
      bannerImage: bannerImage || '',
      logoImage: logoImage || req.org.logo || '',
      galleryImages: galleryImages || [],
      promoVideoUrl: promoVideoUrl || '',
      maxRegistrations: Number(maxRegistrations) || 500,
      registrationStart: registrationStart || new Date(),
      registrationEnd: registrationEnd || date,
      ticketCategories: tickets,
      formFields: defaultFormFields(),
      landingPage: {
        template: 'modern',
        theme: {
          primaryColor: '#4f46e5',
          accentColor: '#0ea5e9',
          fontFamily: 'Inter',
        },
        heroHeading: name,
        heroSubheading: description.slice(0, 160),
        highlights: ['Networking Opportunities', 'Expert Sessions', 'Free Certificate'],
        sections: defaultSections(req.body, req.org),
      },
    });

    res.status(201).json({ event });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      organization: req.org._id,
    });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ event });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      organization: req.org._id,
    });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const allowedFields = [
      'name',
      'description',
      'category',
      'date',
      'startTime',
      'endTime',
      'mode',
      'venue',
      'onlineLink',
      'organizerName',
      'contactEmail',
      'contactPhone',
      'bannerImage',
      'logoImage',
      'galleryImages',
      'promoVideoUrl',
      'landingPage',
      'formFields',
      'ticketCategories',
      'maxRegistrations',
      'registrationStart',
      'registrationEnd',
      'status',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    if (req.body.slug && req.body.slug !== event.slug) {
      const normalized = slugify(req.body.slug, { lower: true, strict: true });
      const existing = await Event.findOne({ slug: normalized, _id: { $ne: event._id } });
      if (existing) {
        return res.status(409).json({ message: 'This URL slug is already taken' });
      }
      event.slug = normalized;
    }

    await event.save();
    res.json({ event });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['draft', 'published', 'closed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, organization: req.org._id },
      { status },
      { new: true }
    );
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ event });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const event = await Event.findOneAndDelete({
      _id: req.params.id,
      organization: req.org._id,
    });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    await Registration.deleteMany({ event: event._id });
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/analytics', async (req, res, next) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      organization: req.org._id,
    }).lean();

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const registrations = await Registration.find({
      event: event._id,
      status: 'confirmed',
    })
      .select('ticketCategoryName createdAt')
      .lean();

    const totalCapacity = event.ticketCategories.reduce((acc, t) => acc + t.quantity, 0);
    const effectiveLimit = Math.min(event.maxRegistrations || totalCapacity, totalCapacity);
    const totalRegistrations = registrations.length;
    const seatsRemaining = Math.max(0, effectiveLimit - totalRegistrations);

    const byCategory = event.ticketCategories.map((cat) => ({
      _id: cat._id,
      name: cat.name,
      quantity: cat.quantity,
      registeredCount: cat.registeredCount,
      remaining: Math.max(0, cat.quantity - cat.registeredCount),
    }));

    const timelineMap = {};
    registrations.forEach((r) => {
      const day = new Date(r.createdAt).toISOString().split('T')[0];
      timelineMap[day] = (timelineMap[day] || 0) + 1;
    });

    const timeline = Object.entries(timelineMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    res.json({
      totalRegistrations,
      effectiveLimit,
      seatsRemaining,
      byCategory,
      timeline,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/registrations', async (req, res, next) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      organization: req.org._id,
    }).lean();

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const { search, ticketCategoryId, date } = req.query;
    const query = { event: event._id };

    if (ticketCategoryId) {
      query.ticketCategoryId = ticketCategoryId;
    }

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { participantName: regex },
        { participantEmail: regex },
        { participantPhone: regex },
        { registrationId: regex },
      ];
    }

    const registrations = await Registration.find(query).sort({ createdAt: -1 }).lean();
    res.json({ registrations });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/registrations/export', async (req, res, next) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      organization: req.org._id,
    }).lean();

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const registrations = await Registration.find({ event: event._id })
      .sort({ createdAt: -1 })
      .lean();

    const dynamicKeys = event.formFields.map((f) => f.name);
    const headers = [
      'Registration ID',
      'Ticket Category',
      'Registered At',
      ...event.formFields.map((f) => f.label),
    ];

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '';
      const str = Array.isArray(val) ? val.join('; ') : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = registrations.map((reg) => [
      reg.registrationId,
      reg.ticketCategoryName,
      new Date(reg.createdAt).toISOString(),
      ...dynamicKeys.map((k) => reg.responses?.[k] ?? ''),
    ]);

    const csv = [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join(
      '\n'
    );

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${event.slug}-participants.csv"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

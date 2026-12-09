const express = require('express');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Organization = require('../models/Organization');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protectAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    const token = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET, {
      expiresIn: '2d',
    });

    res.json({
      token,
      admin: { _id: admin._id, name: admin.name, email: admin.email },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/overview', protectAdmin, async (req, res, next) => {
  try {
    const [organizations, events, totalRegistrations] = await Promise.all([
      Organization.find().sort({ createdAt: -1 }).lean(),
      Event.find().populate('organization', 'name email').sort({ createdAt: -1 }).lean(),
      Registration.countDocuments(),
    ]);

    const regCounts = await Registration.aggregate([
      { $group: { _id: '$event', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(regCounts.map((r) => [String(r._id), r.count]));

    const enrichedEvents = events.map((ev) => ({
      ...ev,
      registrationCount: countMap[String(ev._id)] || 0,
    }));

    res.json({
      stats: {
        totalOrganizations: organizations.length,
        activeOrganizations: organizations.filter((o) => o.isActive).length,
        totalEvents: events.length,
        publishedEvents: events.filter((e) => e.status === 'published' && !e.isTakenDown).length,
        totalRegistrations,
      },
      organizations,
      events: enrichedEvents,
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/organizations/:id/toggle', protectAdmin, async (req, res, next) => {
  try {
    const org = await Organization.findById(req.params.id);
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }
    org.isActive = !org.isActive;
    await org.save();
    res.json({ organization: org });
  } catch (error) {
    next(error);
  }
});

router.patch('/events/:id/takedown', protectAdmin, async (req, res, next) => {
  try {
    const { isTakenDown, reason } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    event.isTakenDown = typeof isTakenDown === 'boolean' ? isTakenDown : !event.isTakenDown;
    event.takeDownReason = event.isTakenDown ? reason || 'Policy violation' : '';
    await event.save();
    res.json({ event });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

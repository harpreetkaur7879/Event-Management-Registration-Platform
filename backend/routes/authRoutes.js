const express = require('express');
const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');
const { protectOrg } = require('../middleware/auth');

const router = express.Router();

const signToken = (id) =>
  jwt.sign({ id, role: 'organization' }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, phone, password, logo, description } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone, and password are required' });
    }

    const existing = await Organization.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An organization with this email already exists' });
    }

    const org = await Organization.create({
      name,
      email,
      phone,
      password,
      logo: logo || '',
      description: description || '',
    });

    const token = signToken(org._id);

    res.status(201).json({
      token,
      organization: {
        _id: org._id,
        name: org.name,
        email: org.email,
        phone: org.phone,
        logo: org.logo,
        description: org.description,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const org = await Organization.findOne({ email: email.toLowerCase() }).select('+password');
    if (!org || !(await org.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!org.isActive) {
      return res.status(403).json({ message: 'This organization account has been deactivated' });
    }

    const token = signToken(org._id);

    res.json({
      token,
      organization: {
        _id: org._id,
        name: org.name,
        email: org.email,
        phone: org.phone,
        logo: org.logo,
        description: org.description,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/me', protectOrg, async (req, res) => {
  res.json({
    organization: {
      _id: req.org._id,
      name: req.org.name,
      email: req.org.email,
      phone: req.org.phone,
      logo: req.org.logo,
      description: req.org.description,
    },
  });
});

router.put('/me', protectOrg, async (req, res, next) => {
  try {
    const { name, phone, logo, description } = req.body;
    const updated = await Organization.findByIdAndUpdate(
      req.org._id,
      { name, phone, logo, description },
      { new: true, runValidators: true }
    );
    res.json({ organization: updated });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

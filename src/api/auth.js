const express = require('express');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const config = require('../config');
const User = require('../models/User');
const Organization = require('../models/Organization');
const { AppError } = require('../middleware/errorHandler');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const signupSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  name: Joi.string().min(1).max(100).required(),
  organizationName: Joi.string().min(1).max(200).required(),
  industry: Joi.string().required(),
  sizeBand: Joi.string().valid('1-10', '11-50', '51-200', '201-500').required(),
  country: Joi.string().length(2).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

function generateToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organization_id,
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiry }
  );
}

// POST /api/auth/signup
router.post('/signup', async (req, res, next) => {
  try {
    const { error, value } = signupSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

    const existing = await User.findByEmail(value.email);
    if (existing) throw new AppError('Email already registered', 409, 'EMAIL_EXISTS');

    // Create organization
    const slug = value.organizationName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const org = await Organization.create({
      name: value.organizationName,
      slug: slug + '-' + Date.now().toString(36),
      industry: value.industry,
      size_band: value.sizeBand,
      country: value.country,
      plan: 'free',
      trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14-day trial
    });

    // Create owner user
    const user = await User.create({
      email: value.email,
      password: value.password,
      name: value.name,
      organizationId: org.id,
      role: 'owner',
    });

    const token = generateToken({ ...user, organization_id: org.id });

    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      organization: { id: org.id, name: org.name, plan: org.plan },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

    const user = await User.findByEmail(value.email);
    if (!user) throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');

    const valid = await User.verifyPassword(value.password, user.password_hash);
    if (!valid) throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');

    await User.updateLastLogin(user.id);
    const token = generateToken(user);

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) throw new AppError('User not found', 404);

    const org = await Organization.findById(user.organization_id);

    res.json({ user, organization: org });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

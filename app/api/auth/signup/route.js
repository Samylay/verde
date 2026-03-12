import { NextResponse } from 'next/server';
import Joi from 'joi';
import User from '@/src/models/User';
import Organization from '@/src/models/Organization';
import { signToken } from '@/lib/auth';
import { handler, parseBody, AppError } from '@/lib/api-utils';

const signupSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  name: Joi.string().min(1).max(100).required(),
  organizationName: Joi.string().min(1).max(200).required(),
  industry: Joi.string().required(),
  sizeBand: Joi.string().valid('1-10', '11-50', '51-200', '201-500').required(),
  country: Joi.string().length(2).required(),
});

export const POST = handler(async (request) => {
  const body = await parseBody(request);
  const { error, value } = signupSchema.validate(body);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

  const existing = await User.findByEmail(value.email);
  if (existing) throw new AppError('Email already registered', 409, 'EMAIL_EXISTS');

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
    trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  });

  const user = await User.create({
    email: value.email,
    password: value.password,
    name: value.name,
    organizationId: org.id,
    role: 'owner',
  });

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    organizationId: org.id,
  });

  return NextResponse.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
    organization: { id: org.id, name: org.name, plan: org.plan },
  }, { status: 201 });
});

import { NextResponse } from 'next/server';
import Joi from 'joi';
import User from '@/src/models/User';
import { signToken } from '@/lib/auth';
import { handler, parseBody, AppError } from '@/lib/api-utils';

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const POST = handler(async (request) => {
  const body = await parseBody(request);
  const { error, value } = loginSchema.validate(body);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

  const user = await User.findByEmail(value.email);
  if (!user) throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');

  const valid = await User.verifyPassword(value.password, user.password_hash);
  if (!valid) throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');

  await User.updateLastLogin(user.id);

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    organizationId: user.organization_id,
  });

  return NextResponse.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
});

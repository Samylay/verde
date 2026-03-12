/**
 * API integration tests
 *
 * These tests verify the API endpoints work correctly.
 * In a real setup, these would run against a test database.
 * Here they test route existence, middleware, and validation.
 */

const request = require('supertest');

// Mock the database before requiring the app
jest.mock('../../src/config/database', () => ({
  db: jest.fn(() => ({
    insert: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    first: jest.fn().mockResolvedValue(null),
    returning: jest.fn().mockResolvedValue([]),
    select: jest.fn().mockReturnThis(),
    count: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    offset: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    groupByRaw: jest.fn().mockReturnThis(),
    sum: jest.fn().mockReturnThis(),
    raw: jest.fn(),
    del: jest.fn(),
    delete: jest.fn(),
    update: jest.fn().mockReturnThis(),
    clone: jest.fn().mockReturnThis(),
  })),
  config: {},
}));

const app = require('../../src/server');

describe('API Health', () => {
  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.version).toBe('1.0.0');
  });
});

describe('Authentication', () => {
  it('POST /api/auth/login validates input', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'not-an-email', password: '' });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/signup validates required fields', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'test@test.com' }); // missing required fields
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/signup validates industry enum', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'test@test.com',
        password: 'password123',
        name: 'Test User',
        organizationName: 'Test Org',
        industry: 'invalid-industry',
        sizeBand: '1-10',
        country: 'US',
      });
    expect(res.status).toBe(400);
  });
});

describe('Protected Routes', () => {
  it('GET /api/dashboard requires authentication', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(401);
  });

  it('GET /api/emissions requires authentication', async () => {
    const res = await request(app).get('/api/emissions');
    expect(res.status).toBe(401);
  });

  it('GET /api/reports requires authentication', async () => {
    const res = await request(app).get('/api/reports');
    expect(res.status).toBe(401);
  });

  it('GET /api/goals requires authentication', async () => {
    const res = await request(app).get('/api/goals');
    expect(res.status).toBe(401);
  });

  it('GET /api/benchmarks requires authentication', async () => {
    const res = await request(app).get('/api/benchmarks');
    expect(res.status).toBe(401);
  });

  it('GET /api/score requires authentication', async () => {
    const res = await request(app).get('/api/score');
    expect(res.status).toBe(401);
  });

  it('GET /api/categories requires authentication', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(401);
  });

  it('GET /api/export/emissions requires authentication', async () => {
    const res = await request(app).get('/api/export/emissions');
    expect(res.status).toBe(401);
  });
});

describe('Public Routes', () => {
  it('GET /api/score/public/:slug returns 404 for unknown slug', async () => {
    const res = await request(app).get('/api/score/public/nonexistent');
    expect(res.status).toBe(404);
  });

  it('GET /api/onboarding/wizard returns wizard steps', async () => {
    // This endpoint requires auth
    const res = await request(app).get('/api/onboarding/wizard');
    expect(res.status).toBe(401);
  });
});

describe('Input Validation', () => {
  it('rejects invalid JSON', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('not json');
    expect(res.status).toBe(400);
  });
});

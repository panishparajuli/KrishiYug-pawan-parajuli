import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// ── Mock auth/role middleware directly ───────────────────────────────────────
const mockFarmer = { _id: '662b6f4e1f744e8cfc2f0f42', phoneNumber: '9841234567', name: 'Ram Bahadur', role: 'farmer' };
const mockAdmin  = { _id: '662b6f4e1f744e8cfc2f0f43', email: 'admin@krishiyug.com', name: 'Admin', role: 'admin' };

let currentUser = mockFarmer;

jest.unstable_mockModule('../../../backend/src/middlewares/auth.middleware.js', () => ({
  verifyJWT: (req, _res, next) => { req.user = currentUser; next(); },
}));

jest.unstable_mockModule('../../../backend/src/middlewares/roleAuth.middleware.js', () => ({
  authorizeRoles: (..._roles) => (_req, _res, next) => next(),
}));

const mockUserFindOne  = jest.fn();
const mockUserCreate   = jest.fn();
const mockUserFindById = jest.fn();

jest.unstable_mockModule('../../../backend/src/models/user.model.js', () => ({
  default: { findOne: mockUserFindOne, create: mockUserCreate, findById: mockUserFindById },
}));

// ── Dynamic imports ─────────────────────────────────────────────────────────
const { default: authRoutes } = await import('../../../backend/src/routes/auth.routes.js');

// ── Express app ─────────────────────────────────────────────────────────────
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({ success: false, message: err.message, errors: err.errors || [] });
});

// ── Default mock user returned by create (prevents TypeError if validation is bypassed) ──
const defaultMockUser = {
  ...mockFarmer,
  generateAuthToken: () => 'mock-jwt-token',
  toJSON: () => ({ _id: mockFarmer._id, name: mockFarmer.name, role: mockFarmer.role }),
};

// Helper to return a promise that also supports .select() chaining
const mockQuery = (val) => {
  const promise = Promise.resolve(val);
  promise.select = jest.fn().mockResolvedValue(val);
  return promise;
};

// ── Tests ───────────────────────────────────────────────────────────────────
describe('Authentication Module Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    currentUser = mockFarmer;
    mockUserCreate.mockResolvedValue(defaultMockUser);
    mockUserFindOne.mockImplementation(() => {
      const p = Promise.resolve(null);
      p.select = jest.fn().mockResolvedValue(null);
      return p;
    });
  });

  test('TC_AUTH_001: Register farmer successfully with valid details', async () => {
    mockUserFindOne.mockResolvedValue(null);
    mockUserCreate.mockResolvedValue({
      ...mockFarmer,
      generateAuthToken: () => 'mock-jwt-token',
      toJSON: () => ({ _id: mockFarmer._id, name: mockFarmer.name, role: mockFarmer.role }),
    });

    const res = await request(app).post('/api/auth/register').send({
      phoneNumber: '9841234567', password: 'password123', name: 'Ram Bahadur', role: 'farmer',
      farmerDetails: {
        farmType: 'crop', farmSize: 5,
        location: { district: 'Morang', village: 'Biratnagar', ward: '3', lat: 26.4525, lng: 87.2718 },
      },
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBe('mock-jwt-token');
    expect(res.body.data.redirectTo).toBe('/farmer');
  });

  test('TC_AUTH_002: Fail registration – missing farmerDetails for farmer role', async () => {
    mockUserFindOne.mockImplementation(() => {
      const p = Promise.resolve(null);
      p.select = jest.fn().mockResolvedValue(null);
      return p;
    });

    const res = await request(app).post('/api/auth/register').send({
      phoneNumber: '9841234567', password: 'password123', name: 'Ram Bahadur', role: 'farmer',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(mockUserCreate).not.toHaveBeenCalled();
  });

  test('TC_AUTH_003: Fail registration – duplicate phone number', async () => {
    mockUserFindOne.mockResolvedValue(mockFarmer);

    const res = await request(app).post('/api/auth/register').send({
      phoneNumber: '9841234567', password: 'password123', name: 'Ram Bahadur', role: 'farmer',
      farmerDetails: {
        farmType: 'crop', farmSize: 5,
        location: { district: 'Morang', village: 'Biratnagar', ward: '3', lat: 26.4525, lng: 87.2718 },
      },
    });
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Phone number already registered');
  });

  test('TC_AUTH_004: Login successfully with valid credentials', async () => {
    mockUserFindOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        ...mockFarmer,
        comparePassword: async () => true,
        generateAuthToken: () => 'mock-jwt-token',
        toJSON: () => ({ _id: mockFarmer._id, name: mockFarmer.name, role: mockFarmer.role }),
      }),
    });

    const res = await request(app).post('/api/auth/login').send({
      phoneNumber: '9841234567', password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBe('mock-jwt-token');
    expect(res.body.data.redirectTo).toBe('/farmer');
  });

  test('TC_AUTH_005: Fail login – invalid password', async () => {
    mockUserFindOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({ ...mockFarmer, comparePassword: async () => false }),
    });

    const res = await request(app).post('/api/auth/login').send({
      phoneNumber: '9841234567', password: 'wrongpassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Invalid credentials');
  });

  test('TC_AUTH_006: Fail login – non-existent user', async () => {
    mockUserFindOne.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });

    const res = await request(app).post('/api/auth/login').send({
      phoneNumber: '9800000000', password: 'password123',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Invalid credentials');
  });

  test('TC_AUTH_007: Logout successfully with valid token', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Logout successful');
  });
});

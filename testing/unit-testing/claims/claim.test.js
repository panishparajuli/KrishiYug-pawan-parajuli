import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// ── Strategy: mock auth/role middleware directly ─────────────────────────────
const mockFarmer = { _id: '662b6f4e1f744e8cfc2f0f42', name: 'Ram Bahadur', role: 'farmer', phoneNumber: '9841234567' };
const mockAdmin  = { _id: '662b6f4e1f744e8cfc2f0f43', name: 'Admin', role: 'admin', email: 'admin@k.com' };
let currentUser  = mockFarmer;

jest.unstable_mockModule('../../../backend/src/middlewares/auth.middleware.js', () => ({
  verifyJWT: (req, _res, next) => { req.user = currentUser; next(); },
}));
jest.unstable_mockModule('../../../backend/src/middlewares/roleAuth.middleware.js', () => ({
  authorizeRoles: (..._roles) => (_req, _res, next) => next(),
}));

// Model mocks
const mockUserFindById = jest.fn();
const mockUserFindOne  = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/user.model.js', () => ({
  default: { findById: mockUserFindById, findOne: mockUserFindOne, create: jest.fn() },
}));

const mockPolicyFindById = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/policy.model.js', () => ({
  default: { findById: mockPolicyFindById, create: jest.fn(), find: jest.fn() },
}));

const mockClaimCreate   = jest.fn();
const mockClaimFindById = jest.fn();
const mockClaimFind     = jest.fn();
const mockClaimFindOne  = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/claim.model.js', () => ({
  default: { create: mockClaimCreate, findById: mockClaimFindById, find: mockClaimFind, findOne: mockClaimFindOne },
}));

const mockNotificationCreate = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/notification.model.js', () => ({
  default: { create: mockNotificationCreate, find: jest.fn(), findOneAndUpdate: jest.fn() },
}));

// Cloudinary mocks – prevent real uploads
jest.unstable_mockModule('../../../backend/src/config/cloudinary.js', () => ({
  default: {
    uploader: {
      upload_stream: (_opts, cb) => {
        cb(null, { secure_url: 'https://res.cloudinary.com/mock/image.jpg' });
        return { end: jest.fn() };
      },
    },
  },
}));
jest.unstable_mockModule('../../../backend/src/utils/cloudinaryStatus.js', () => ({
  isCloudinaryConfigured: () => true,
  getCloudinarySetupMessage: () => 'Cloudinary configured (mock)',
}));

// ── Dynamic imports ─────────────────────────────────────────────────────────
const { default: claimRoutes } = await import('../../../backend/src/routes/claim.routes.js');

// ── Express app ─────────────────────────────────────────────────────────────
const app = express();
app.use(express.json());
app.use('/api/claims', claimRoutes);
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({ success: false, message: err.message, errors: err.errors || [] });
});

// ── Fixtures ────────────────────────────────────────────────────────────────
const mockCropPolicy = {
  _id: '662b6f4e1f744e8cfc2f0f50', name: 'Rice Crop Insurance',
  policyType: 'crop', coverageAmount: 50000, premium: 1000, isActive: true,
  insuranceCompanyId: '662b6f4e1f744e8cfc2f0f45',
};
const mockLivestockPolicy = {
  _id: '662b6f4e1f744e8cfc2f0f51', name: 'Cow Insurance',
  policyType: 'livestock', coverageAmount: 150000, premium: 3000, isActive: true,
  insuranceCompanyId: '662b6f4e1f744e8cfc2f0f45',
};
const mockClaim = {
  _id: '662b6f4e1f744e8cfc2f0f99', farmerId: mockFarmer._id, policyId: mockCropPolicy._id,
  description: 'Loss of paddy crop due to heavy rainfall',
  media: { images: ['https://res.cloudinary.com/mock/image.jpg'], video: null },
  status: 'pending', policyType: 'crop',
};

// ── Tests ───────────────────────────────────────────────────────────────────
describe('Claims Module Unit Tests', () => {
  beforeEach(() => { jest.clearAllMocks(); currentUser = mockFarmer; });

  test('TC_CLAIMS_001: Submit claim successfully with valid crop policy', async () => {
    mockPolicyFindById.mockResolvedValue(mockCropPolicy);
    mockClaimCreate.mockResolvedValue(mockClaim);
    mockUserFindOne.mockResolvedValue(mockAdmin);
    mockNotificationCreate.mockResolvedValue({});
    mockClaimFindById.mockReturnValue({
      populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue(mockClaim) }),
    });

    const res = await request(app)
      .post('/api/claims/submit')
      .set('Authorization', 'Bearer mock-jwt-token')
      .field('policyId', mockCropPolicy._id)
      .field('description', 'Loss of paddy crop due to heavy rainfall')
      .attach('images', Buffer.from('mockImageBytes'), { filename: 'test.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBe(mockClaim._id);
  });

  test('TC_CLAIMS_002: Fail claim submission – non-existent policy', async () => {
    mockPolicyFindById.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/claims/submit')
      .set('Authorization', 'Bearer mock-jwt-token')
      .field('policyId', 'nonexistentid')
      .field('description', 'Loss of crop')
      .attach('images', Buffer.from('mock'), { filename: 'img.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Policy not found or inactive');
  });

  test('TC_CLAIMS_003: Fail livestock claim – missing tag number', async () => {
    mockPolicyFindById.mockResolvedValue(mockLivestockPolicy);

    const res = await request(app)
      .post('/api/claims/submit')
      .set('Authorization', 'Bearer mock-jwt-token')
      .field('policyId', mockLivestockPolicy._id)
      .field('description', 'My cow passed away suddenly')
      .attach('images', Buffer.from('mock'), { filename: 'img.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Tag number is mandatory for livestock claims');
  });

  test('TC_CLAIMS_004: Fail claim submission – no media evidence', async () => {
    mockPolicyFindById.mockResolvedValue(mockCropPolicy);

    const res = await request(app)
      .post('/api/claims/submit')
      .set('Authorization', 'Bearer mock-jwt-token')
      .field('policyId', mockCropPolicy._id)
      .field('description', 'Loss of paddy crop due to heavy rainfall');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('At least one image or video is required as evidence');
  });

  test('TC_CLAIMS_005: Fail claim submission – image exceeds 5MB limit', async () => {
    mockPolicyFindById.mockResolvedValue(mockCropPolicy);

    const res = await request(app)
      .post('/api/claims/submit')
      .set('Authorization', 'Bearer mock-jwt-token')
      .field('policyId', mockCropPolicy._id)
      .field('description', 'Loss of paddy crop due to heavy rainfall')
      .attach('images', Buffer.alloc(6 * 1024 * 1024), { filename: 'large.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('exceeds the 5MB limit');
  });

  test('TC_CLAIMS_006: Retrieve farmer claims list successfully', async () => {
    mockClaimFind.mockReturnValue({
      populate: jest.fn().mockReturnValue({ sort: jest.fn().mockResolvedValue([mockClaim]) }),
    });

    const res = await request(app)
      .get('/api/claims/my-claims')
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data[0]._id).toBe(mockClaim._id);
  });

  test('TC_CLAIMS_007: Retrieve claim by ID – admin/insurance role', async () => {
    currentUser = mockAdmin;
    mockClaimFindById.mockReturnValue({
      populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue(mockClaim) }),
    });

    const res = await request(app)
      .get(`/api/claims/${mockClaim._id}`)
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBe(mockClaim._id);
  });

  test('TC_CLAIMS_008: Return 404 for non-existent claim ID', async () => {
    currentUser = mockAdmin;
    mockClaimFindById.mockReturnValue({
      populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue(null) }),
    });

    const res = await request(app)
      .get('/api/claims/662b6f4e1f744e8cfc2f0f90')
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Claim not found');
  });
});

import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// ── Strategy: mock auth/role middleware directly ─────────────────────────────
const mockFarmer = {
  _id: '662b6f4e1f744e8cfc2f0f42', phoneNumber: '9841234567', name: 'Ram', role: 'farmer',
  farmerDetails: {
    farmType: 'crop', farmSize: 5,
    location: { district: 'Morang', village: 'Biratnagar', ward: '3', lat: 26.45, lng: 87.27, region: 'Terai' },
  },
};
const mockAdmin = { _id: '662b6f4e1f744e8cfc2f0f43', email: 'admin@k.com', name: 'Admin', role: 'admin' };
const mockInsuranceCo = { _id: '662b6f4e1f744e8cfc2f0f45', name: 'Sagarmatha Insurance', role: 'insurance_company', companyName: 'Sagarmatha Ltd' };

let currentUser = mockAdmin;

jest.unstable_mockModule('../../../backend/src/middlewares/auth.middleware.js', () => ({
  verifyJWT: (req, _res, next) => { req.user = currentUser; next(); },
}));
jest.unstable_mockModule('../../../backend/src/middlewares/roleAuth.middleware.js', () => ({
  authorizeRoles: (..._roles) => (_req, _res, next) => next(),
}));

// Model mocks
const mockUserFindById = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/user.model.js', () => ({
  default: { findById: mockUserFindById, findOne: jest.fn(), create: jest.fn() },
}));

const mockPolicyCreate         = jest.fn();
const mockPolicyFind           = jest.fn();
const mockPolicyFindById       = jest.fn();
const mockPolicyFindByIdUpdate = jest.fn();
const mockPolicyFindByIdDelete = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/policy.model.js', () => ({
  default: {
    create:           mockPolicyCreate,
    find:             mockPolicyFind,
    findById:         mockPolicyFindById,
    findByIdAndUpdate: mockPolicyFindByIdUpdate,
    findByIdAndDelete: mockPolicyFindByIdDelete,
  },
}));

const mockPolicyPurchaseCreate = jest.fn();
const mockPolicyPurchaseFindOne = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/policyPurchase.model.js', () => ({
  default: {
    create:  mockPolicyPurchaseCreate,
    findOne: mockPolicyPurchaseFindOne,
    find:    jest.fn(),
    findById: jest.fn(),
  },
}));

// Cloudinary mocks
jest.unstable_mockModule('../../../backend/src/config/cloudinary.js', () => ({
  default: { uploader: { upload_stream: jest.fn() } },
}));

// ── Dynamic imports ─────────────────────────────────────────────────────────
const { default: policyRoutes } = await import('../../../backend/src/routes/policy.routes.js');

// ── Express app ─────────────────────────────────────────────────────────────
const app = express();
app.use(express.json());
app.use('/api/policies', policyRoutes);
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({ success: false, message: err.message, errors: err.errors || [] });
});

// ── Fixtures ────────────────────────────────────────────────────────────────
const mockPolicy = {
  _id: '662b6f4e1f744e8cfc2f0f50', name: 'Rice Crop Insurance',
  description: 'Covers crop damage due to drought or flooding',
  policyType: 'crop', coverageAmount: 50000, premium: 1000,
  applicableRegions: ['Terai'], isActive: true,
  insuranceCompanyId: '662b6f4e1f744e8cfc2f0f45',
  toObject() { return this; },
};

// ── Tests ───────────────────────────────────────────────────────────────────
describe('Policy Module Unit Tests', () => {
  beforeEach(() => { jest.clearAllMocks(); currentUser = mockAdmin; });

  test('TC_POLICY_001: Create policy by admin successfully', async () => {
    mockUserFindById.mockResolvedValue(mockInsuranceCo);
    mockPolicyCreate.mockResolvedValue(mockPolicy);
    mockPolicyFindById.mockReturnValue({ populate: jest.fn().mockResolvedValue(mockPolicy) });

    const res = await request(app)
      .post('/api/policies')
      .send({
        name: 'Rice Crop Insurance',
        description: 'Covers crop damage due to drought or flooding',
        policyType: 'crop', coverageAmount: 50000, premium: 1000,
        applicableRegions: ['Terai'], insuranceCompanyId: mockInsuranceCo._id,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBe(mockPolicy._id);
  });

  test('TC_POLICY_002: Fail policy creation – invalid premium amount', async () => {
    const res = await request(app)
      .post('/api/policies')
      .send({
        name: 'Bad Policy', description: 'Covers crop damage due to drought or flooding',
        policyType: 'crop', coverageAmount: 50000, premium: -100,
        insuranceCompanyId: mockInsuranceCo._id,
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Validation failed');
  });

  test('TC_POLICY_003: Retrieve all policies as admin', async () => {
    mockPolicyFind.mockReturnValue({
      populate: jest.fn().mockReturnValue({ sort: jest.fn().mockResolvedValue([mockPolicy]) }),
    });

    const res = await request(app).get('/api/policies/all');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data[0]._id).toBe(mockPolicy._id);
  });

  test('TC_POLICY_004: Update policy by admin successfully', async () => {
    mockUserFindById.mockResolvedValue(mockInsuranceCo);
    mockPolicyFindById.mockResolvedValue(mockPolicy);
    mockPolicyFindByIdUpdate.mockReturnValue({
      populate: jest.fn().mockResolvedValue({ ...mockPolicy, coverageAmount: 60000 }),
    });

    const res = await request(app)
      .put(`/api/policies/${mockPolicy._id}`)
      .send({ coverageAmount: 60000 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.coverageAmount).toBe(60000);
  });

  test('TC_POLICY_005: Toggle policy active status', async () => {
    const mockSave = jest.fn().mockResolvedValue(true);
    mockPolicyFindById.mockResolvedValue({ ...mockPolicy, save: mockSave });

    const res = await request(app).patch(`/api/policies/${mockPolicy._id}/toggle`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockSave).toHaveBeenCalled();
  });

  test('TC_POLICY_006: Retrieve recommended policies for farmer', async () => {
    currentUser = mockFarmer;
    mockUserFindById.mockReturnValue({ select: jest.fn().mockResolvedValue(mockFarmer) });
    mockPolicyFind.mockReturnValue({ populate: jest.fn().mockResolvedValue([mockPolicy]) });

    const res = await request(app).get('/api/policies/recommended');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.policies[0]._id).toBe(mockPolicy._id);
    expect(res.body.data.farmerProfile.farmType).toBe('crop');
  });

  // eSewa Sandbox Integration Unit Tests
  test('TC_POLICY_007: Buy policy initiates eSewa parameters correctly', async () => {
    currentUser = mockFarmer;
    mockPolicyFindById.mockResolvedValue(mockPolicy);
    
    const mockPurchase = {
      _id: '662b6f4e1f744e8cfc2f0f77',
      farmerId: mockFarmer._id,
      policyId: mockPolicy._id,
      status: 'pending',
      paymentStatus: 'pending',
      save: jest.fn().mockResolvedValue(true)
    };
    mockPolicyPurchaseCreate.mockResolvedValue(mockPurchase);

    const res = await request(app)
      .post('/api/policies/buy')
      .send({
        policyId: mockPolicy._id,
        farmSize: '5',
        cropTypes: 'Rice, Wheat',
        citizenshipNumber: '123-456',
        wardNumber: '3',
        landOwnershipNo: 'LN-999',
        municipalityName: 'Biratnagar',
        bankName: 'Nabil Bank',
        bankAccountNo: '999888',
        nomineeName: 'Shyam'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.esewaParams).toBeDefined();
    expect(res.body.data.esewaParams.amount).toBe(mockPolicy.premium);
    expect(res.body.data.esewaParams.signature).toBeDefined();
    expect(res.body.data.esewaUrl).toContain('esewa.com.np');
  });

  test('TC_POLICY_008: Verify payment successfully and activate policy', async () => {
    currentUser = mockFarmer;
    
    // Create correct signature for test
    const crypto = await import('crypto');
    const secretKey = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q";
    const payloadData = {
      transaction_code: 'TXN-SUCCESS-123',
      status: 'COMPLETE',
      total_amount: '1000',
      transaction_uuid: 'TXN-662b6f4e1f744e8cfc2f0f77-999',
      product_code: 'EPAYTEST',
      signed_field_names: 'transaction_code,status,total_amount,transaction_uuid,product_code'
    };
    const message = `transaction_code=TXN-SUCCESS-123,status=COMPLETE,total_amount=1000,transaction_uuid=TXN-662b6f4e1f744e8cfc2f0f77-999,product_code=EPAYTEST`;
    const signature = crypto.createHmac("sha256", secretKey).update(message).digest("base64");
    payloadData.signature = signature;

    const base64Data = Buffer.from(JSON.stringify(payloadData)).toString('base64');

    const mockSave = jest.fn().mockResolvedValue(true);
    const mockPurchase = {
      _id: '662b6f4e1f744e8cfc2f0f77',
      paymentStatus: 'pending',
      save: mockSave
    };
    mockPolicyPurchaseFindOne.mockResolvedValue(mockPurchase);

    const res = await request(app)
      .post('/api/policies/payment/verify')
      .send({ data: base64Data });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockPurchase.paymentStatus).toBe('completed');
    expect(mockSave).toHaveBeenCalled();
  });
});

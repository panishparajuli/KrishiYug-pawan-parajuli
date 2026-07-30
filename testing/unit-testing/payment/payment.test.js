import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import crypto from 'crypto';

// ── Mock auth/role middleware directly ───────────────────────────────────────
const mockFarmer = { _id: '662b6f4e1f744e8cfc2f0f42', phoneNumber: '9841234567', name: 'Ram Bahadur', role: 'farmer' };
let currentUser = mockFarmer;

jest.unstable_mockModule('../../../backend/src/middlewares/auth.middleware.js', () => ({
  verifyJWT: (req, _res, next) => { req.user = currentUser; next(); },
}));

jest.unstable_mockModule('../../../backend/src/middlewares/roleAuth.middleware.js', () => ({
  authorizeRoles: (..._roles) => (_req, _res, next) => next(),
}));

jest.unstable_mockModule('../../../backend/src/config/multer.js', () => ({
  uploadApplicationMedia: (_req, _res, next) => next(),
}));

// ── Model Mocks ─────────────────────────────────────────────────────────────
const mockPolicyFindById = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/policy.model.js', () => ({
  default: { findById: mockPolicyFindById, find: jest.fn(), create: jest.fn() },
}));

const mockPurchaseCreate = jest.fn();
const mockPurchaseFindOne = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/policyPurchase.model.js', () => ({
  default: { create: mockPurchaseCreate, findOne: mockPurchaseFindOne, find: jest.fn() },
}));

jest.unstable_mockModule('../../../backend/src/models/user.model.js', () => ({
  default: { findById: jest.fn(), findOne: jest.fn(), create: jest.fn() },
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

// ── Shared Fixtures ─────────────────────────────────────────────────────────
const mockPolicy = {
  _id: '662b6f4e1f744e8cfc2f0f50',
  title: 'Paddy Crop Shield',
  premiumAmount: 1500,
  premium: 1500,
  isActive: true,
};

// ── Tests ───────────────────────────────────────────────────────────────────
describe('eSewa Payment Integration Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    currentUser = mockFarmer;
    process.env.ESEWA_SECRET_KEY = '8gBm/:&EnhH.1/q';
    process.env.ESEWA_PRODUCT_CODE = 'EPAYTEST';
  });

  test('TC_PAYMENT_001: Buy policy initiates eSewa payment parameters correctly', async () => {
    mockPolicyFindById.mockResolvedValue(mockPolicy);
    mockPurchaseCreate.mockResolvedValue({
      _id: '662b6f4e1f744e8cfc2f0f99',
      farmerId: mockFarmer._id,
      policyId: mockPolicy._id,
      paymentStatus: 'pending',
      save: jest.fn().mockResolvedValue(true),
    });

    const res = await request(app)
      .post('/api/policies/buy')
      .send({
        policyId: mockPolicy._id,
        landArea: 3,
        cropType: 'Paddy',
        location: { district: 'Kaski', village: 'Pokhara', ward: '5' },
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.purchaseId).toBeDefined();
    expect(res.body.data.esewaUrl).toBeDefined();
    expect(res.body.data.esewaParams.amount).toBe(1500);
    expect(res.body.data.esewaParams.total_amount).toBe(1500);
    expect(res.body.data.esewaParams.product_code).toBe('EPAYTEST');
    expect(res.body.data.esewaParams.signature).toBeDefined();
    expect(mockPurchaseCreate).toHaveBeenCalled();
  });

  test('TC_PAYMENT_002: Verify payment successfully and activate policy', async () => {
    const transactionUuid = 'TXN-1700000000000-123';
    const totalAmount = '1500';
    const productCode = 'EPAYTEST';
    const status = 'COMPLETE';
    const transactionCode = '0005ABC';

    const secretKey = '8gBm/:&EnhH.1/q';
    const signedFieldNames = 'total_amount,transaction_uuid,product_code';
    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
    const signature = crypto.createHmac('sha256', secretKey).update(message).digest('base64');

    const decodedPayload = {
      transaction_code: transactionCode,
      status,
      total_amount: totalAmount,
      transaction_uuid: transactionUuid,
      product_code: productCode,
      signed_field_names: signedFieldNames,
      signature,
    };

    const base64Data = Buffer.from(JSON.stringify(decodedPayload)).toString('base64');

    const mockPendingPurchase = {
      _id: '662b6f4e1f744e8cfc2f0f99',
      transactionUuid,
      paymentStatus: 'pending',
      save: jest.fn().mockResolvedValue(true),
    };
    mockPurchaseFindOne.mockResolvedValue(mockPendingPurchase);

    const res = await request(app)
      .post('/api/policies/payment/verify')
      .send({ data: base64Data });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('Payment verified successfully');
    expect(mockPendingPurchase.paymentStatus).toBe('completed');
    expect(mockPendingPurchase.save).toHaveBeenCalled();
  });

  test('TC_PAYMENT_003: Reject payment verification if signature is forged', async () => {
    const decodedPayload = {
      transaction_code: '0005ABC',
      status: 'COMPLETE',
      total_amount: '1500',
      transaction_uuid: 'TXN-1700000000000-123',
      product_code: 'EPAYTEST',
      signed_field_names: 'total_amount,transaction_uuid,product_code',
      signature: 'FORGED_INVALID_SIGNATURE==',
    };

    const base64Data = Buffer.from(JSON.stringify(decodedPayload)).toString('base64');

    const res = await request(app)
      .post('/api/policies/payment/verify')
      .send({ data: base64Data });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Signature verification failed');
  });

  test('TC_PAYMENT_004: Return 404 if policy purchase record is missing during verification', async () => {
    const transactionUuid = 'TXN-MISSING-999';
    const totalAmount = '1500';
    const productCode = 'EPAYTEST';

    const secretKey = '8gBm/:&EnhH.1/q';
    const signedFieldNames = 'total_amount,transaction_uuid,product_code';
    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
    const signature = crypto.createHmac('sha256', secretKey).update(message).digest('base64');

    const decodedPayload = {
      transaction_code: '0005ABC',
      status: 'COMPLETE',
      total_amount: totalAmount,
      transaction_uuid: transactionUuid,
      product_code: productCode,
      signed_field_names: signedFieldNames,
      signature,
    };

    const base64Data = Buffer.from(JSON.stringify(decodedPayload)).toString('base64');

    mockPurchaseFindOne.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/policies/payment/verify')
      .send({ data: base64Data });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Policy purchase record not found');
  });
});

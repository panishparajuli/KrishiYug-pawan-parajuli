import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// ── Mock auth middleware directly ────────────────────────────────────────────
const mockFarmer = { _id: '662b6f4e1f744e8cfc2f0f42', phoneNumber: '9841234567', name: 'Ram Bahadur', role: 'farmer' };
let currentUser = mockFarmer;

jest.unstable_mockModule('../../../backend/src/middlewares/auth.middleware.js', () => ({
  verifyJWT: (req, _res, next) => { req.user = currentUser; next(); },
}));

const mockUserFindById = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/user.model.js', () => ({
  default: { findById: mockUserFindById, findOne: jest.fn(), create: jest.fn() },
}));

const mockNotificationFind           = jest.fn();
const mockNotificationFindOneUpdate  = jest.fn();
const mockNotificationUpdateMany     = jest.fn();
jest.unstable_mockModule('../../../backend/src/models/notification.model.js', () => ({
  default: {
    find:             mockNotificationFind,
    findOneAndUpdate: mockNotificationFindOneUpdate,
    updateMany:       mockNotificationUpdateMany,
    create:           jest.fn(),
  },
}));

// ── Dynamic imports ─────────────────────────────────────────────────────────
const { default: notificationRoutes } = await import('../../../backend/src/routes/notification.routes.js');

// ── Express app ─────────────────────────────────────────────────────────────
const app = express();
app.use(express.json());
app.use('/api/notifications', notificationRoutes);
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({ success: false, message: err.message, errors: err.errors || [] });
});

// ── Shared fixtures ─────────────────────────────────────────────────────────
const mockNotification = {
  _id: '662b6f4e1f744e8cfc2f0f80', userId: mockFarmer._id,
  claimId: '662b6f4e1f744e8cfc2f0f99',
  message: 'New crop claim submitted successfully', status: 'pending', read: false,
};

// ── Tests ───────────────────────────────────────────────────────────────────
describe('Notification Module Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    currentUser = mockFarmer;
  });

  test('TC_NOTIFICATION_001: Retrieve user notifications successfully', async () => {
    mockNotificationFind.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({ limit: jest.fn().mockResolvedValue([mockNotification]) }),
      }),
    });

    const res = await request(app)
      .get('/api/notifications')
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data[0]._id).toBe(mockNotification._id);
  });

  test('TC_NOTIFICATION_002: Retrieve only unread notifications', async () => {
    mockNotificationFind.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({ limit: jest.fn().mockResolvedValue([mockNotification]) }),
      }),
    });

    const res = await request(app)
      .get('/api/notifications?read=false')
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockNotificationFind).toHaveBeenCalledWith({ userId: mockFarmer._id, read: false });
  });

  test('TC_NOTIFICATION_003: Mark specific notification as read', async () => {
    mockNotificationFindOneUpdate.mockResolvedValue({ ...mockNotification, read: true });

    const res = await request(app)
      .patch(`/api/notifications/${mockNotification._id}/read`)
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.read).toBe(true);
  });

  test('TC_NOTIFICATION_004: Return 404 for non-existent notification', async () => {
    mockNotificationFindOneUpdate.mockResolvedValue(null);

    const res = await request(app)
      .patch('/api/notifications/662b6f4e1f744e8cfc2f0f85/read')
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(res.status).toBe(404);
    expect(res.body.error).toContain('Notification not found');
  });

  test('TC_NOTIFICATION_005: Mark all unread notifications as read', async () => {
    mockNotificationUpdateMany.mockResolvedValue({ nModified: 2 });

    const res = await request(app)
      .patch('/api/notifications/mark-all-read')
      .set('Authorization', 'Bearer mock-jwt-token');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockNotificationUpdateMany).toHaveBeenCalledWith(
      { userId: mockFarmer._id, read: false },
      { read: true }
    );
  });
});

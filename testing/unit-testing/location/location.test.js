import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// ── Mock location service directly ──────────────────────────────────────────
const mockFetchGeocodeData = jest.fn();

jest.unstable_mockModule('../../../backend/src/services/location.service.js', () => ({
  fetchGeocodeData: mockFetchGeocodeData,
}));

// ── Dynamic imports ─────────────────────────────────────────────────────────
const { default: locationRoutes } = await import('../../../backend/src/routes/location.routes.js');

// ── Express app ─────────────────────────────────────────────────────────────
const app = express();
app.use(express.json());
app.use('/api/location', locationRoutes);

// ── Tests ───────────────────────────────────────────────────────────────────
describe('Location Module Unit Tests', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv, GOOGLE_MAPS_API_KEY: 'mock-google-maps-key' };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  test('TC_LOCATION_001: Reverse geocode coordinates successfully', async () => {
    mockFetchGeocodeData.mockResolvedValue({
      status: 'OK',
      results: [{
        formatted_address: 'Biratnagar Ward 3, Morang, Nepal',
        address_components: [
          { long_name: 'Morang',      types: ['administrative_area_level_2'] },
          { long_name: 'Biratnagar', types: ['locality'] },
        ],
      }],
    });

    const res = await request(app)
      .post('/api/location/reverse-geocode')
      .send({ lat: 26.4525, lng: 87.2718 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.district).toBe('Morang');
    expect(res.body.data.palika).toBe('Biratnagar');
    expect(res.body.data.fullAddress).toBe('Biratnagar Ward 3, Morang, Nepal');
    expect(mockFetchGeocodeData).toHaveBeenCalled();
  });

  test('TC_LOCATION_002: Fail geocoding – missing coordinates', async () => {
    const res = await request(app)
      .post('/api/location/reverse-geocode')
      .send({ lat: 26.4525 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Latitude and Longitude are required');
  });

  test('TC_LOCATION_003: Fail geocoding – GOOGLE_MAPS_API_KEY not configured', async () => {
    delete process.env.GOOGLE_MAPS_API_KEY;

    const res = await request(app)
      .post('/api/location/reverse-geocode')
      .send({ lat: 26.4525, lng: 87.2718 });

    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Google Maps API key is not configured');
  });

  test('TC_LOCATION_004: Handle Google Maps API REQUEST_DENIED gracefully', async () => {
    mockFetchGeocodeData.mockResolvedValue({
      status: 'REQUEST_DENIED',
      error_message: 'The provided API key is invalid',
    });

    const res = await request(app)
      .post('/api/location/reverse-geocode')
      .send({ lat: 26.4525, lng: 87.2718 });

    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('The provided API key is invalid');
  });

  test('TC_LOCATION_005: Parse address components – administrative_area_level_3 as palika', async () => {
    mockFetchGeocodeData.mockResolvedValue({
      status: 'OK',
      results: [{
        formatted_address: 'Biratnagar Palika, Morang District, Nepal',
        address_components: [
          { long_name: 'Morang District',    types: ['administrative_area_level_2'] },
          { long_name: 'Biratnagar Palika', types: ['administrative_area_level_3'] },
        ],
      }],
    });

    const res = await request(app)
      .post('/api/location/reverse-geocode')
      .send({ lat: 26.4525, lng: 87.2718 });

    expect(res.status).toBe(200);
    expect(res.body.data.district).toBe('Morang District');
    expect(res.body.data.palika).toBe('Biratnagar Palika');
  });
});

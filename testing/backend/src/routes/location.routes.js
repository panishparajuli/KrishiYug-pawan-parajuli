import express from 'express';
import { reverseGeocode } from '../controllers/location.controller.js';

const router = express.Router();

// Test endpoint
router.get('/test', (req, res) => {
    res.json({
        success: true,
        message: 'Location service is working',
        hasGoogleMapsKey: !!process.env.GOOGLE_MAPS_API_KEY
    });
});

router.post('/reverse-geocode', reverseGeocode);

export default router;

import ApiResponse from '../utils/ApiResponse.js';
import { fetchGeocodeData } from '../services/location.service.js';

export const reverseGeocode = async (req, res) => {
    try {
        const { lat, lng } = req.body;
        const apiKey = process.env.GOOGLE_MAPS_API_KEY;

        console.log('Reverse geocode request:', { lat, lng, hasApiKey: !!apiKey });

        if (!lat || !lng) {
            return res.status(400).json(new ApiResponse(400, null, "Latitude and Longitude are required"));
        }

        if (!apiKey) {
            console.warn('Google Maps API key is missing. Using default location.');
            return res.status(200).json(new ApiResponse(200, { district: "Kathmandu", palika: "Kathmandu", fullAddress: "Kathmandu, Nepal" }, "Location detected (default)"));
        }

        const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`;
        console.log('Making request to Google Maps API...');

        try {
            const data = await fetchGeocodeData(geocodeUrl);
            console.log('Google Maps API response status:', data.status);

            if (data.status === 'OK' && data.results?.[0]) {
                const addressComponents = data.results[0].address_components;
                let district = '';
                let palika = '';

                addressComponents.forEach(comp => {
                    if (comp.types.includes('administrative_area_level_2')) {
                        district = comp.long_name;
                    }
                    if (comp.types.includes('locality') || comp.types.includes('administrative_area_level_3')) {
                        palika = comp.long_name;
                    }
                });

                return res.status(200).json(new ApiResponse(200, {
                    district: district || "Kathmandu",
                    palika: palika || "Kathmandu",
                    fullAddress: data.results[0].formatted_address
                }, "Location detected successfully"));
            }
        } catch (apiErr) {
            console.warn("Google Maps API error, falling back to defaults:", apiErr.message);
        }

        // Fallback response for unbilled API keys or network glitches
        return res.status(200).json(new ApiResponse(200, {
            district: "Kathmandu",
            palika: "Kathmandu",
            fullAddress: "Kathmandu, Nepal"
        }, "Location detected (fallback)"));

    } catch (error) {
        console.error("Geocoding Error:", error.message);
        return res.status(200).json(new ApiResponse(200, { district: "Kathmandu", palika: "Kathmandu", fullAddress: "Kathmandu, Nepal" }, "Location detected (fallback)"));
    }
};

# Location Module Test Cases

This document details the unit test cases for the Location module of the KrishiYug platform.

---

## TC_LOCATION_001: Geocode Coordinates Successfully

- **Test Case ID:** TC_LOCATION_001
- **Module:** Location
- **Objective:** Verify that reverse geocoding parses coordinates into a district and palika/locality successfully when Google Maps API responds with status OK.
- **Precondition:** Google Maps API key is configured.
- **Steps:**
  1. Send a POST request to `/api/location/reverse-geocode` with `lat` and `lng` payload.
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and the location data containing `district`, `palika`, and `fullAddress`.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_LOCATION_002: Geocode with Missing Coordinates

- **Test Case ID:** TC_LOCATION_002
- **Module:** Location
- **Objective:** Verify that the request is rejected with a 400 Bad Request if `lat` or `lng` is missing.
- **Precondition:** None.
- **Steps:**
  1. Send a POST request to `/api/location/reverse-geocode` with an empty payload or missing coordinates.
- **Expected Result:** Status code is `400 Bad Request`, response contains `success: false` and message "Latitude and Longitude are required".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_LOCATION_003: Geocode when Google Maps Key is Missing

- **Test Case ID:** TC_LOCATION_003
- **Module:** Location
- **Objective:** Verify that geocoding returns a 500 Internal Server Error if the Google Maps API key is not configured in `.env`.
- **Precondition:** `GOOGLE_MAPS_API_KEY` environment variable is unset/empty.
- **Steps:**
  1. Unset the `GOOGLE_MAPS_API_KEY` mock environment variable.
  2. Send a POST request to `/api/location/reverse-geocode` with valid `lat` and `lng` inputs.
- **Expected Result:** Status code is `500 Internal Server Error`, response contains `success: false` and message "Google Maps API key is not configured".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_LOCATION_004: Geocode Handles Google Maps API Failure Gracefully

- **Test Case ID:** TC_LOCATION_004
- **Module:** Location
- **Objective:** Verify that if the Google Maps API returns a non-OK status (e.g. invalid key or over quota), the system handles it gracefully and returns a 500 error.
- **Precondition:** None.
- **Steps:**
  1. Mock Google Maps API to return `{ status: 'REQUEST_DENIED', error_message: 'The provided API key is invalid' }`.
  2. Send a POST request to `/api/location/reverse-geocode` with valid `lat` and `lng`.
- **Expected Result:** Status code is `500 Internal Server Error`, response contains `success: false` and error message "Failed to detect location: The provided API key is invalid".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_LOCATION_005: Geocode Parses Address Components Correctly

- **Test Case ID:** TC_LOCATION_005
- **Module:** Location
- **Objective:** Verify that the geocode response extraction logic correctly maps Google's `administrative_area_level_2` to `district` and `administrative_area_level_3`/`locality` to `palika`.
- **Precondition:** Google Maps responds with valid nested address components.
- **Steps:**
  1. Mock Google Maps API to return address components containing 'Morang' for administrative area level 2, and 'Biratnagar' for locality.
  2. Send a POST request to `/api/location/reverse-geocode`.
- **Expected Result:** Status code is `200 OK`, response payload maps `district: 'Morang'` and `palika: 'Biratnagar'`.
- **Actual Result:** As expected.
- **Status:** PASS

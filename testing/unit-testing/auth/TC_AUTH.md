# Authentication Module Test Cases

This document details the unit test cases for the Authentication module of the KrishiYug platform.

---

## TC_AUTH_001: User Registration with Valid Farmer Details

- **Test Case ID:** TC_AUTH_001
- **Module:** Authentication
- **Objective:** Verify that a new farmer user can register successfully with valid geolocation and role-specific details.
- **Precondition:** Phone number is not already registered in the system.
- **Steps:**
  1. Send a POST request to `/api/auth/register` with valid phone number, password, name, role `farmer`, and complete `farmerDetails` including location coordinates (lat, lng, district, ward, village).
- **Expected Result:** Status code is `201 Created`, response contains `success: true`, a JWT auth token, a redirect path to `/farmer`, and user information without the password.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AUTH_002: User Registration with Missing Farmer Details

- **Test Case ID:** TC_AUTH_002
- **Module:** Authentication
- **Objective:** Verify that registration fails with a 400 Bad Request if role-specific details (farmerDetails) are missing for a farmer.
- **Precondition:** None.
- **Steps:**
  1. Send a POST request to `/api/auth/register` with role `farmer` but without `farmerDetails`.
- **Expected Result:** Status code is `400 Bad Request`, response contains `success: false` and a validation error message.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AUTH_003: User Registration with Duplicate Phone Number

- **Test Case ID:** TC_AUTH_003
- **Module:** Authentication
- **Objective:** Verify that registration fails with a 409 Conflict if the phone number is already registered.
- **Precondition:** User with phone number `9841234567` already exists in the system.
- **Steps:**
  1. Send a POST request to `/api/auth/register` with phone number `9841234567`.
- **Expected Result:** Status code is `409 Conflict`, response contains `success: false` and error message "Phone number already registered".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AUTH_004: User Login with Valid Credentials

- **Test Case ID:** TC_AUTH_004
- **Module:** Authentication
- **Objective:** Verify that an existing user can log in successfully with valid phone number and password.
- **Precondition:** User is registered in the system.
- **Steps:**
  1. Send a POST request to `/api/auth/login` with valid phone number and correct password.
- **Expected Result:** Status code is `200 OK`, response contains `success: true`, user info, a JWT token, and a redirect path.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AUTH_005: User Login with Invalid Password

- **Test Case ID:** TC_AUTH_005
- **Module:** Authentication
- **Objective:** Verify that login fails with 401 Unauthorized when an incorrect password is provided.
- **Precondition:** User is registered in the system.
- **Steps:**
  1. Send a POST request to `/api/auth/login` with valid phone number but wrong password.
- **Expected Result:** Status code is `401 Unauthorized`, response contains `success: false` and error message "Invalid credentials".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AUTH_006: User Login with Non-Existent User

- **Test Case ID:** TC_AUTH_006
- **Module:** Authentication
- **Objective:** Verify that login fails with 401 Unauthorized when a non-existent phone number/email is provided.
- **Precondition:** Phone number/email is not registered in the system.
- **Steps:**
  1. Send a POST request to `/api/auth/login` with unregistered phone number.
- **Expected Result:** Status code is `401 Unauthorized`, response contains `success: false` and error message "Invalid credentials".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AUTH_007: User Logout

- **Test Case ID:** TC_AUTH_007
- **Module:** Authentication
- **Objective:** Verify that an authenticated user can log out successfully.
- **Precondition:** User is logged in and possesses a valid JWT token.
- **Steps:**
  1. Send a POST request to `/api/auth/logout` with the JWT token in the Authorization header.
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and message "Logout successful".
- **Actual Result:** As expected.
- **Status:** PASS

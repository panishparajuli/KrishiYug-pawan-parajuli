# Policy Module Test Cases

This document details the unit test cases for the Policy module of the KrishiYug platform.

---

## TC_POLICY_001: Create Policy by Admin Successfully

- **Test Case ID:** TC_POLICY_001
- **Module:** Policy
- **Objective:** Verify that an administrator can create a new insurance policy successfully.
- **Precondition:** Admin is authenticated, and a valid insurance company ID is referenced.
- **Steps:**
  1. Send a POST request to `/api/policies/` with valid name, description, coverageAmount, premium, policyType, and a valid insuranceCompanyId.
- **Expected Result:** Status code is `201 Created`, response contains `success: true` and the populated policy details.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_POLICY_002: Create Policy with Invalid Premium Amount

- **Test Case ID:** TC_POLICY_002
- **Module:** Policy
- **Objective:** Verify that policy creation fails with a 400 Bad Request if the premium amount is negative.
- **Precondition:** Admin is authenticated.
- **Steps:**
  1. Send a POST request to `/api/policies/` with a negative premium amount (e.g., `-500`).
- **Expected Result:** Status code is `400 Bad Request`, response contains `success: false` and a validation error message.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_POLICY_003: Retrieve All Policies by Admin

- **Test Case ID:** TC_POLICY_003
- **Module:** Policy
- **Objective:** Verify that administrators can fetch all policies in the platform.
- **Precondition:** Admin is authenticated.
- **Steps:**
  1. Send a GET request to `/api/policies/all`.
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and an array of all policies.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_POLICY_004: Update Policy by Admin Successfully

- **Test Case ID:** TC_POLICY_004
- **Module:** Policy
- **Objective:** Verify that administrators can update details of an existing policy.
- **Precondition:** Policy exists, admin is authenticated.
- **Steps:**
  1. Send a PUT request to `/api/policies/:policyId` with updated fields (e.g., new coverageAmount).
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and the updated policy details.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_POLICY_005: Toggle Policy Status by Admin

- **Test Case ID:** TC_POLICY_005
- **Module:** Policy
- **Objective:** Verify that administrators can toggle the active/inactive status of a policy.
- **Precondition:** Policy exists, admin is authenticated.
- **Steps:**
  1. Send a PATCH request to `/api/policies/:policyId/toggle`.
- **Expected Result:** Status code is `200 OK`, response contains `success: true`, status is toggled, and a confirmation message is returned.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_POLICY_006: Retrieve Recommended Policies for Farmer

- **Test Case ID:** TC_POLICY_006
- **Module:** Policy
- **Objective:** Verify that farmers receive policy recommendations matching their farm profile.
- **Precondition:** Farmer is authenticated and has profile details (e.g., livestock).
- **Steps:**
  1. Send a GET request to `/api/policies/recommended`.
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and a filtered list of policies matching the farm profile.
- **Actual Result:** As expected.
- **Status:** PASS

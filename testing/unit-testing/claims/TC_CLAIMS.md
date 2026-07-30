# Claims Module Test Cases

This document details the unit test cases for the Claims module of the KrishiYug platform.

---

## TC_CLAIMS_001: Submit Claim Successfully with Valid Crop Policy

- **Test Case ID:** TC_CLAIMS_001
- **Module:** Claims
- **Objective:** Verify that a farmer can submit a claim with valid evidence for an active crop policy.
- **Precondition:** Farmer is logged in, has a valid crop policy.
- **Steps:**
  1. Send a POST request to `/api/claims/submit` with `policyId` of a crop policy, `description`, and at least one image/video file attached.
- **Expected Result:** Status code is `201 Created`, response contains `success: true`, status is set to `pending`, and the claim record is returned.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_CLAIMS_002: Submit Claim with Inexistent/Missing Policy

- **Test Case ID:** TC_CLAIMS_002
- **Module:** Claims
- **Objective:** Verify that submitting a claim for a non-existent or inactive policy fails with a 404 Not Found.
- **Precondition:** Farmer is logged in.
- **Steps:**
  1. Send a POST request to `/api/claims/submit` with an invalid `policyId` and mock files.
- **Expected Result:** Status code is `404 Not Found`, response contains `success: false` and error message "Policy not found or inactive".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_CLAIMS_003: Submit Livestock Claim Without Tag Number

- **Test Case ID:** TC_CLAIMS_003
- **Module:** Claims
- **Objective:** Verify that submitting a livestock claim fails if the mandatory tag number is not provided.
- **Precondition:** Farmer is logged in, has an active livestock policy.
- **Steps:**
  1. Send a POST request to `/api/claims/submit` with `policyId` of a livestock policy, `description`, evidence files, but *without* `tagNumber`.
- **Expected Result:** Status code is `400 Bad Request`, response contains `success: false` and error message "Tag number is mandatory for livestock claims".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_CLAIMS_004: Submit Claim Without Media Evidence

- **Test Case ID:** TC_CLAIMS_004
- **Module:** Claims
- **Objective:** Verify that submitting a claim fails if no media files (images or video) are provided.
- **Precondition:** Farmer is logged in, has an active policy.
- **Steps:**
  1. Send a POST request to `/api/claims/submit` with `policyId` and `description`, but without attaching any files.
- **Expected Result:** Status code is `400 Bad Request`, response contains `success: false` and error message "At least one image or video is required as evidence".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_CLAIMS_005: Submit Claim with Image Exceeding Size Limit

- **Test Case ID:** TC_CLAIMS_005
- **Module:** Claims
- **Objective:** Verify that submitting a claim fails if an uploaded image exceeds the 5MB file size limit.
- **Precondition:** Farmer is logged in.
- **Steps:**
  1. Send a POST request to `/api/claims/submit` with an image file larger than 5MB.
- **Expected Result:** Status code is `400 Bad Request`, response contains `success: false` and error message indicating the file exceeds the limit.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_CLAIMS_006: Retrieve User's Claims Successfully

- **Test Case ID:** TC_CLAIMS_006
- **Module:** Claims
- **Objective:** Verify that a farmer can retrieve their own submitted claims list.
- **Precondition:** Farmer is logged in.
- **Steps:**
  1. Send a GET request to `/api/claims/my-claims`.
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and an array of claims.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_CLAIMS_007: Retrieve Claim by ID Successfully

- **Test Case ID:** TC_CLAIMS_007
- **Module:** Claims
- **Objective:** Verify that authorized users (admin/insurance) can retrieve detailed information of a claim by ID.
- **Precondition:** User is logged in as `admin` or `insurance_company`.
- **Steps:**
  1. Send a GET request to `/api/claims/:claimId`.
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and the claim details.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_CLAIMS_008: Retrieve Non-Existent Claim by ID

- **Test Case ID:** TC_CLAIMS_008
- **Module:** Claims
- **Objective:** Verify that searching for a non-existent claim ID returns a 404 Not Found.
- **Precondition:** User is logged in as `admin` or `insurance_company`.
- **Steps:**
  1. Send a GET request to `/api/claims/invalidclaimid123`.
- **Expected Result:** Status code is `404 Not Found`, response contains `success: false` and error message "Claim not found".
- **Actual Result:** As expected.
- **Status:** PASS

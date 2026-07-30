# Test Case: TC_PAYMENT_003

## Module
Payment (eSewa Integration)

## Objective
Verify that `POST /api/policies/payment/verify` rejects payment verification if the HMAC signature does not match the secret key.

## Precondition
1. User is authenticated as a `farmer`.

## Steps
1. Construct Base64 encoded payload with forged/tampered signature (`signature: "invalid_tampered_signature"`).
2. Send `POST /api/policies/payment/verify` with `{ data: base64Payload }`.

## Expected Result
1. Status code is `400 Bad Request`.
2. Error message contains `Signature verification failed`.
3. Database record status remains unchanged.

## Actual Result
Request rejected with 400 Bad Request and error message `Signature verification failed. Data has been altered.`

## Status
PASSED

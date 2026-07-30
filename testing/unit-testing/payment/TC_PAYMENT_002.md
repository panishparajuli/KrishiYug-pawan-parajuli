# Test Case: TC_PAYMENT_002

## Module
Payment (eSewa Integration)

## Objective
Verify that the server successfully decodes Base64 eSewa response payload, validates HMAC signature, and updates policy status to `completed`.

## Precondition
1. User is authenticated as a `farmer`.
2. A pending `PolicyPurchase` record with matching `transactionUuid` exists in MongoDB.

## Steps
1. Construct Base64 encoded payload matching eSewa signature standard (`transaction_code`, `status`, `total_amount`, `transaction_uuid`, `product_code`, `signed_field_names`, `signature`).
2. Send `POST /api/policies/payment/verify` with `{ data: base64Payload }`.

## Expected Result
1. Status code is `200 OK`.
2. HMAC signature verification passes.
3. `PolicyPurchase` record status updated to `completed` with `esewaDetails`.

## Actual Result
Payment successfully verified and policy purchase activated in database.

## Status
PASSED

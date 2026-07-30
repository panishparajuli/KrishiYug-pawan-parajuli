# Test Case: TC_PAYMENT_001

## Module
Payment (eSewa Integration)

## Objective
Verify that a farmer can initiate a policy purchase and receive formatted eSewa payment gateway parameters including HMAC-SHA256 signature.

## Precondition
1. User is authenticated as a `farmer`.
2. Target policy exists in active state in MongoDB.

## Steps
1. Send `POST /api/policies/buy` with valid `policyId`, land details, and supporting document uploads.
2. Intercept response payload from backend.

## Expected Result
1. Status code is `200 OK`.
2. Response contains eSewa configuration parameters: `amount`, `tax_amount`, `total_amount`, `transaction_uuid`, `product_code`, `signature`, and `esewaUrl`.
3. `PolicyPurchase` record is saved in MongoDB with status `pending`.

## Actual Result
eSewa signature and parameters successfully generated, `PolicyPurchase` pending record created.

## Status
PASSED

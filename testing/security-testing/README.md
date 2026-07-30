# Security Testing Specification

This folder is reserved for Security Auditing and Vulnerability Testing of the KrishiYug platform.

## Scope
1. **Role-Based Access Control (RBAC)**: Ensure endpoints like `/api/admin` or `/api/policies` reject unauthorized requests (e.g. farmers trying to view all claims or create policies).
2. **SQL/NoSQL Injection**: Scan input parameter validations (e.g. Zod validation sanitization).
3. **Rate Limiting & DoS Protection**: Validate Express rate limiters on AI chat endpoints.
4. **JWT Security**: Verify JWT signing verification, expiration enforcement, and secret protection.

## Tools
- **OWASP ZAP**
- **Snyk**
- **npm audit**

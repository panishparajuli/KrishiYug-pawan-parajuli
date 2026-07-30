# Integration Testing Specification

This folder is reserved for Integration Testing of the KrishiYug platform services.

## Scope
Integration tests focus on testing the flow of data between multiple modules/services:
1. **Auth & Profile Flow**: Testing JWT lifecycle, registration to database saving, profile updates, and role-based permissions sync.
2. **Policy & Claim Life-cycle**: Buying a policy, submitting claims, notifying admins, verifications, and updating claim status.
3. **AI Chat & Rate Limiting**: Verifying that rate limiters block IP-based abuses over chat and that the Groq client communicates correctly.
4. **Geolocation Sync**: Syncing coordinates to actual district-ward database filters.

## Test Environment
- **Database**: Mock MongoDB or a local Test DB instances (e.g. `mongodb-memory-server`).
- **Tools**: Jest, Supertest.

# System Testing Specification

This folder is reserved for End-to-End (E2E) System Testing of the KrishiYug platform.

## Scope
System tests validate the complete application workflow from frontend to backend:
1. **Farmer Persona Journey**: Sign up -> Select role -> Detect location -> Explore recommended policies -> Buy policy -> File claim with images -> Track notification status.
2. **Admin Persona Journey**: Review newly submitted claims -> Verify and generate reports -> Decisions approval/rejection.
3. **Insurance Company Journey**: View claims -> Process payouts.

## Setup & Tools
- **Framework**: Playwright or Cypress.
- **Environment**: Deployed test staging environment with populated seed data.

# AI Chat Module Test Cases

This document details the unit test cases for the AI Chat module of the KrishiYug platform.

---

## TC_AI_001: Send Chat Message Successfully

- **Test Case ID:** TC_AI_001
- **Module:** AI
- **Objective:** Verify that a user can interact with the AI assistant by sending a text message and receiving a successful reply.
- **Precondition:** None.
- **Steps:**
  1. Send a POST request to `/api/ai/chat` with a valid `message` payload (e.g. "How can I protect my crops from blight?").
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and the AI assistant's `reply`.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AI_002: Send Chat with Missing Message and History

- **Test Case ID:** TC_AI_002
- **Module:** AI
- **Objective:** Verify that the request is rejected with a 400 Bad Request if both the message and chat history are missing.
- **Precondition:** None.
- **Steps:**
  1. Send a POST request to `/api/ai/chat` with an empty request body.
- **Expected Result:** Status code is `400 Bad Request`, response contains `success: false` and message "History or message is required".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AI_003: Rate Limiter Handles Excess Requests

- **Test Case ID:** TC_AI_003
- **Module:** AI
- **Objective:** Verify that the rate limiter blocks excess requests exceeding the rate limit.
- **Precondition:** Rate limiter is enabled.
- **Steps:**
  1. Send multiple requests in rapid succession exceeding the limits configured in rateLimit middleware.
- **Expected Result:** Status code is `429 Too Many Requests` (or the rateLimit configured response), response indicates rate limit has been exceeded.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AI_004: Chat Service Handles Groq API Failure Gracefully

- **Test Case ID:** TC_AI_004
- **Module:** AI
- **Objective:** Verify that the system handles internal Groq API failures gracefully and returns a 500 error instead of crashing.
- **Precondition:** Groq API client throws an error.
- **Steps:**
  1. Mock the Groq client to throw a network or authentication error.
  2. Send a POST request to `/api/ai/chat` with a message.
- **Expected Result:** Status code is `500 Internal Server Error`, response contains `success: false` and an error message like "Failed to process AI request".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_AI_005: Chat Response Handles Nepali Language Fallback

- **Test Case ID:** TC_AI_005
- **Module:** AI
- **Objective:** Verify that the AI service returns a proper Nepali language translation or fallback text when the AI model fails or returns empty.
- **Precondition:** Groq client returns empty choice or specific failure.
- **Steps:**
  1. Mock Groq client to return a response with empty choices.
  2. Send a POST request to `/api/ai/chat`.
- **Expected Result:** Status code is `200 OK` or `500` (depending on exception design), containing a local language fallback "माफ गर्नुहोस्, म अहिले उत्तर दिन सकिनँ।".
- **Actual Result:** As expected.
- **Status:** PASS

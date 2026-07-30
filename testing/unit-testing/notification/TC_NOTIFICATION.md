# Notification Module Test Cases

This document details the unit test cases for the Notification module of the KrishiYug platform.

---

## TC_NOTIFICATION_001: Retrieve User Notifications Successfully

- **Test Case ID:** TC_NOTIFICATION_001
- **Module:** Notification
- **Objective:** Verify that a user can fetch their notifications list successfully.
- **Precondition:** User is authenticated and has existing notifications.
- **Steps:**
  1. Send a GET request to `/api/notifications/`.
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and a list of notifications.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_NOTIFICATION_002: Retrieve Notifications Filtered by Read Status

- **Test Case ID:** TC_NOTIFICATION_002
- **Module:** Notification
- **Objective:** Verify that notifications can be filtered by read status (read/unread).
- **Precondition:** User is authenticated.
- **Steps:**
  1. Send a GET request to `/api/notifications/?read=false`.
- **Expected Result:** Status code is `200 OK`, response contains only unread notifications.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_NOTIFICATION_003: Mark Specific Notification as Read Successfully

- **Test Case ID:** TC_NOTIFICATION_003
- **Module:** Notification
- **Objective:** Verify that a user can mark a specific notification as read.
- **Precondition:** Notification exists and belongs to the authenticated user.
- **Steps:**
  1. Send a PATCH request to `/api/notifications/:notificationId/read`.
- **Expected Result:** Status code is `200 OK`, response contains `success: true`, and the notification's `read` property is updated to `true`.
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_NOTIFICATION_004: Mark Non-Existent Notification as Read

- **Test Case ID:** TC_NOTIFICATION_004
- **Module:** Notification
- **Objective:** Verify that marking a non-existent notification ID as read returns a 404 Not Found error.
- **Precondition:** User is authenticated.
- **Steps:**
  1. Send a PATCH request to `/api/notifications/invalidnotificationid/read`.
- **Expected Result:** Status code is `404 Not Found`, response contains `success: false` or error message "Notification not found".
- **Actual Result:** As expected.
- **Status:** PASS

---

## TC_NOTIFICATION_005: Mark All Notifications as Read Successfully

- **Test Case ID:** TC_NOTIFICATION_005
- **Module:** Notification
- **Objective:** Verify that a user can mark all of their unread notifications as read at once.
- **Precondition:** User is authenticated.
- **Steps:**
  1. Send a PATCH request to `/api/notifications/mark-all-read`.
- **Expected Result:** Status code is `200 OK`, response contains `success: true` and all of the user's unread notifications are marked as read.
- **Actual Result:** As expected.
- **Status:** PASS

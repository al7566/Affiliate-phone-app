# API Endpoints Documentation

## Overview

This document describes the new API endpoints added for the app marketplace, subscriptions, and gamification features.

## Base URL

All endpoints are relative to: `http://localhost:5000/api`

## Authentication

Currently, endpoints use email-based identification. In production, implement proper authentication with JWT tokens.

---

## Subscriptions API

### Get User Subscriptions

Retrieve all subscriptions for a user.

**Endpoint:** `GET /api/subscriptions`

**Query Parameters:**
- `userEmail` (required): User's email address

**Response:**
```json
[
  {
    "id": "uuid",
    "appType": "saas",
    "appName": "SaaS Platform",
    "userEmail": "user@example.com",
    "userName": "John Doe",
    "status": "active",
    "price": "199.99",
    "billingCycle": "monthly",
    "startDate": "2024-01-01T00:00:00Z",
    "nextBillingDate": "2024-02-01T00:00:00Z",
    "cancelledAt": null,
    "metadata": null,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

### Create Subscription

Create a new app subscription.

**Endpoint:** `POST /api/subscriptions`

**Request Body:**
```json
{
  "appType": "ecommerce",
  "appName": "E-commerce Store",
  "userEmail": "user@example.com",
  "userName": "John Doe",
  "status": "active",
  "price": 149.99,
  "billingCycle": "monthly",
  "nextBillingDate": "2024-02-01T00:00:00Z",
  "metadata": "{\"features\": [\"inventory\", \"payments\"]}"
}
```

**Response:** `201 Created`

---

## Gamification API

### Get User Progress

**Endpoint:** `GET /api/gamification/progress`

**Query Parameters:**
- `userEmail` (required): User's email address

**Response:**
```json
{
  "id": "uuid",
  "userEmail": "user@example.com",
  "userName": "johndoe",
  "totalPoints": 3450,
  "currentLevel": 12,
  "currentStreak": 5,
  "longestStreak": 14,
  "completedChallenges": ["scan-1", "vault-1", "network-1"],
  "unlockedAchievements": ["scan-master", "vault-guardian"],
  "dailyChallengesCompleted": 45,
  "weeklyGoalProgress": 6
}
```

### Complete Challenge

**Endpoint:** `POST /api/gamification/challenge/complete`

**Request Body:**
```json
{
  "userEmail": "user@example.com",
  "challengeId": "scan-1",
  "challengeType": "daily",
  "pointsEarned": 50
}
```

**Response:** `201 Created`

---

## Error Responses

All endpoints follow a consistent error response format:

**400 Bad Request:**
```json
{
  "error": "Invalid subscription data",
  "details": { /* Zod validation errors */ }
}
```

**404 Not Found:**
```json
{
  "error": "Subscription not found"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Failed to fetch subscriptions"
}
```

---

Last Updated: December 2024

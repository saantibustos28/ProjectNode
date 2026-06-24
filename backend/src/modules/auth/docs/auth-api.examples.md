# Auth API examples

Base URL: `http://localhost:3000`

## POST /auth/login

Request:

```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@demo.com",
  "password": "Password123"
}
```

Response `200`:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "0b9c2a36-7f76-48c8-bc7f-a719d71a5d91",
    "tenantId": "0de6e2e0-2c14-47e2-9d48-19013c973bc0",
    "role": {
      "id": "1adee6a4-56e2-45c0-9cc2-0f5b5538ed7a",
      "code": "OWNER",
      "name": "Owner"
    },
    "firstName": "Admin",
    "lastName": "Demo",
    "email": "admin@demo.com",
    "status": "ACTIVE"
  }
}
```

Response `401`:

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

## POST /auth/refresh

Request:

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

Response `200`:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "0b9c2a36-7f76-48c8-bc7f-a719d71a5d91",
    "tenantId": "0de6e2e0-2c14-47e2-9d48-19013c973bc0",
    "role": {
      "id": "1adee6a4-56e2-45c0-9cc2-0f5b5538ed7a",
      "code": "OWNER",
      "name": "Owner"
    },
    "firstName": "Admin",
    "lastName": "Demo",
    "email": "admin@demo.com",
    "status": "ACTIVE"
  }
}
```

## POST /auth/logout

Request:

```http
POST /auth/logout
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

Response `204`: empty body.

## GET /auth/me

Request:

```http
GET /auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

Response `200`:

```json
{
  "id": "0b9c2a36-7f76-48c8-bc7f-a719d71a5d91",
  "tenantId": "0de6e2e0-2c14-47e2-9d48-19013c973bc0",
  "role": {
    "id": "1adee6a4-56e2-45c0-9cc2-0f5b5538ed7a",
    "code": "OWNER",
    "name": "Owner"
  },
  "firstName": "Admin",
  "lastName": "Demo",
  "email": "admin@demo.com",
  "status": "ACTIVE"
}
```

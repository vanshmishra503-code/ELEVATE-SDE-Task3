# ELEVATE-SDE-Task-3
Backend for the Certificate Issuing & Verification Platform.

## Tech stack
- **Backend:** Node.js with Express
- **Database:** SQLite (better-sqlite3)
- **Auth:** JWT, with bcrypt-hashed admin password

## Setup
Requires Node.js >=22.

1. `npm install`
2. Copy `.env.example` to `.env` and set your own values
3. `npm start` (runs on http://localhost:5000)

The database file and first admin account are created on first start.

## API endpoints
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/applications | Public |
| GET | /api/applications/track/:applicationId | Public |
| GET | /api/certificates/verify/:certificateId | Public |
| POST | /api/admin/login | Public |
| GET | /api/admin/applications | Admin |
| PATCH | /api/admin/applications/:applicationId/approve | Admin |
| PATCH | /api/admin/applications/:applicationId/reject | Admin |
| GET | /api/admin/certificates | Admin |
| GET | /api/admin/certificates/:certificateId/revoke | Admin |

Admin routes need the header `Authorization: Bearer <token>`.

## Sample request
```json
POST /api/applications
{ "name": "Test User", "phone": "9876543210", "gender": "Male", "city": "Pune", "state": "Maharashtra" }
```

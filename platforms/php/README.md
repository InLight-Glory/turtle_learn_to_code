# Hosted PHP/MySQL edition foundation

This folder provides the first server-side boundary for a hosted edition:
session login, role-bearing users, revision-safe progress snapshots, audit
events, prepared statements, secure cookie settings, and a MySQL schema.

Setup outline:

1. Create a MySQL database and run `schema.sql`.
2. Copy `config.example.php` to `config.php` outside the public web root and set secrets.
3. Point `/api/*` to `public/api.php` (the included `.htaccess` supports Apache).
4. Serve the repository's static files, with `/v2/` as the recommended entry.
5. Create users through a controlled administrator script using PHP's
   `password_hash()`; do not insert plain-text passwords.

Routes:

- `GET /api/health`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/progress`
- `PUT /api/progress`

This is an API foundation, not a completed nationwide school deployment. SSO,
rostering, teacher dashboards, district tenancy, retention controls, consent
flows, and operational review are tracked in `docs/K12_DEPLOYMENT_PLAN.md`.

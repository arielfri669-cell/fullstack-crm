# Fullstack CRM

A CRM learning project with a browser interface and an Express/MongoDB backend for leads, services and users.

## Features

- Registration, login and role-aware navigation.
- Dashboard, lead and service lists, search and editing forms.
- User-management views and profile-image upload.
- Server-side route authorization and Joi validation.

## Stack and structure

HTML, CSS and JavaScript frontend in `crm-front/`; Express, Mongoose, JWT, bcrypt and Cloudinary backend. API routes are grouped under `/users`, `/leads` and `/services`.

## Local setup (PowerShell)

Use Node.js 24 and a separate disposable MongoDB database. Do not point this preparation copy at an existing or production database.

```powershell
npm ci
Copy-Item .env.example .env
# Set a private SECRET_KEY and a disposable MongoDB connection in .env.
npm start
```

The API defaults to `http://localhost:8000`; `GET /` is a basic health endpoint. Run only one project on port 8000 at a time. Successful image uploads require your own Cloudinary configuration.

## Verification

See `PORTFOLIO_STATUS.md` for actual results. The existing `npm test` is a placeholder, not a test suite. Core workflows were verified against an isolated local MongoDB database with synthetic records. Cloudinary uploads were not tested.

## Frontend

With the API running, open a second terminal at the repository root:

```powershell
python -m http.server 5173 --bind 127.0.0.1 --directory crm-front
```

Open `http://127.0.0.1:5173/html/index.html`. The frontend targets `http://localhost:8000`. Role-aware UI does not replace server authorization.

## Remaining work

The original root README described unrelated task/category endpoints; this preparation replaces it. Authentication and core CRUD workflows passed isolated end-to-end verification. Cloudinary uploads remain unverified. Review CORS and fixed localhost URLs before deployment.

## Local demo accounts

For a disposable local MongoDB database whose name starts with `portfolio_`, create synthetic demo accounts after configuring `.env`:

```powershell
$env:DEMO_PASSWORD = "ChooseYourOwn8"
node scripts/create-demo-users.js
Remove-Item Env:DEMO_PASSWORD
```

Use your own temporary password of 8–14 characters. The helper creates `demo-user@example.com` and `demo-admin@example.com`, plus `demo-manager@example.com`. Existing accounts are left unchanged. The helper refuses remote databases and database names outside the `portfolio_` prefix. Do not use these accounts or passwords for a public deployment.

## Preview

![Application preview](docs/dashboard.png)

Screenshots use synthetic demo data.

## Project context

Educational portfolio project. Preparation added setup documentation and verification; see `PORTFOLIO_STATUS.md` for the exact validation scope. This is a local demonstration, not a production deployment.

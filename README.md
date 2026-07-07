# Star Recruiters

PostgreSQL-backed recruitment website for healthcare candidates and the Star Recruiters team. Candidates can browse live jobs, apply with a resume attachment, and send contact enquiries. Admin can post, edit, delete jobs, and review applications.

## Run locally

Install dependencies:

```bash
npm install
```

Create a PostgreSQL database and configure `.env` from `.env.example`:

```bash
cp .env.example .env
```

Set `DATABASE_URL` to your PostgreSQL connection string and configure SMTP values for form emails. The API creates the required `jobs` and `applications` tables on startup.

Start the backend API:

```bash
npm run server
```

Start the React frontend in another terminal:

```bash
npm run dev
```

Frontend: `http://localhost:5173`
Backend health check: `http://localhost:5000/api/health`

## Production Requirements

- `DATABASE_URL` or `POSTGRES_URL` must point to PostgreSQL.
- `JWT_SECRET` must be a long random string.
- Set either `ADMIN_PASSWORD_HASH` or a strong `ADMIN_PASSWORD`.
- SMTP variables must be configured so applications and contact forms email `FORM_RECIPIENT_EMAIL`.
- `VITE_API_URL` must point to the deployed backend `/api` URL.

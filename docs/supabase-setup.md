# Supabase Setup

## 1. Create the Supabase project

1. Open Supabase and create a project.
2. Go to **Project Settings > API**.
3. Copy:
   - Project URL -> `SUPABASE_URL` and `VITE_SUPABASE_URL`
   - anon public key -> `SUPABASE_ANON_KEY` and `VITE_SUPABASE_ANON_KEY`
4. Go to **Project Settings > Database > Connection string**.
5. Use the **Pooler** connection string for `DATABASE_URL`.

## 2. Configure environment files

Backend `backend/.env`:

```env
DATABASE_URL=postgresql://postgres.your-project:your-db-password@aws-0-region.pooler.supabase.com:6543/postgres?sslmode=require
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
AUTHORITY_SIGNUP_EMAILS=authority1@city.gov,authority2@city.gov
ADMIN_SIGNUP_EMAILS=admin@yourdomain.com
FRONTEND_URL=http://localhost:5173
API_KEY=wastewise-demo-key
```

Frontend `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_API_KEY=wastewise-demo-key
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_AUTHORITY_SIGNUP_EMAILS=authority1@city.gov,authority2@city.gov
VITE_ADMIN_SIGNUP_EMAILS=admin@yourdomain.com
```

Use comma-separated emails for multiple admin or authority accounts. Citizen and fleet signups are limited to `@gmail.com` addresses.

## 3. Create database tables

Run `backend/database/schema.sql` in the Supabase SQL editor, then run `backend/database/seed.sql` if you want demo data.

## 4. Configure Supabase Auth

1. Go to **Authentication > Providers**.
2. Enable **Email**.
3. Turn email confirmation on or off depending on your deployment preference.
4. Add your site URL:
   - local: `http://localhost:5173`
   - production: your deployed frontend URL

## 5. Signup behavior

- Admin signup only works when the email is listed in `ADMIN_SIGNUP_EMAILS` and `VITE_ADMIN_SIGNUP_EMAILS`.
- Authority signup only works when the email is listed in `AUTHORITY_SIGNUP_EMAILS` and `VITE_AUTHORITY_SIGNUP_EMAILS`.
- Citizen and fleet signup require a Gmail address.
- After login, the app redirects to `/app/overview`; that route renders the correct dashboard for the authenticated role.

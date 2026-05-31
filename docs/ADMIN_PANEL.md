# OnCanvas Admin Panel

## Login URL

https://www.oncanvas.in/admin-login

(Customer accounts cannot access the admin panel.)

## Password — where is it?

The admin password is **not stored in the website code**. It lives only on your **API server** as environment variables:

| Variable | Purpose |
|----------|---------|
| `ADMIN_EMAIL` | Login email |
| `ADMIN_PASSWORD` | Login password |

If you never set these on Render, login will show: *"Admin credentials are not configured"*.

Example defaults in `backend/.env.example` (change before production):

- Email: `admin@oncanvas.art`
- Password: `your_strong_admin_password_here`

**Nobody else can see your real password** — only whoever has access to your Render dashboard.

## How to set or change password (Render)

1. Open [Render Dashboard](https://dashboard.render.com)
2. Select service **oncanvas-backend**
3. **Environment** → Add or edit:
   - `ADMIN_EMAIL` = your admin email (e.g. `you@oncanvas.in`)
   - `ADMIN_PASSWORD` = a strong password (16+ characters, letters + numbers)
4. **Save** → Render will **redeploy** automatically (1–3 minutes)
5. Log in again at `/admin-login` with the new credentials

Also ensure `JWT_SECRET` is set (same secret used for customer login tokens).

## What works on Render backend

| Feature | Status |
|---------|--------|
| Login / session | Yes |
| Dashboard stats | Yes |
| Orders (list, detail, status, cancel) | Yes |
| Users (list, detail) | Yes |
| Analytics (basic) | Yes |
| Products CMS / image upload | Coming soon (stub) |
| Custom designs admin | Coming soon (stub) |

## Local development

```bash
cd backend
# Copy .env.example → .env and set ADMIN_EMAIL, ADMIN_PASSWORD, MONGODB_URI, JWT_SECRET
npm install
node server.js
```

Frontend: `npm run dev` → open http://localhost:5173/admin-login

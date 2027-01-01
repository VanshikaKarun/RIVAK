# Deploying RIVAK

Order: **Cloudinary → Neon → backend → frontend → connect them**. Do the whole thing once for the
development (free) setup, check it, then repeat for the public shop.

| Component   | Development   | Public shop                             |
|-------------|---------------|-----------------------------------------|
| React       | Render Static | Render Static                           |
| Spring Boot | Render Free   | Render paid, always-on                  |
| PostgreSQL  | Neon Free     | Neon Launch, configured for availability |
| Images      | Cloudinary Free | Cloudinary Free                       |

Never put passwords or keys in the code or in git. Type them only into Render's **Environment** page.
Dashboard button names can differ slightly from the ones below.

## 0. Get the code onto GitHub

Render builds from GitHub, so the changes must be committed, pushed and merged into `main`.

## 1. Cloudinary (images)

1. Sign up at cloudinary.com (free plan).
2. Open **Settings → API Keys**.
3. Copy the **Cloud name** (also on the Dashboard), **API key** and **API secret**, and join them into one value,
   with no spaces or `< >`: `cloudinary://API_KEY:API_SECRET@CLOUD_NAME`

## 2. Neon (database)

1. Sign up at neon.com and create a project. Region: **Singapore** (closest to Mumbai of the usual choices).
   Database name: `rivak`.
2. Press **Connect**, and turn **Connection pooling off** (the backend pools connections itself).
3. Neon shows `postgresql://USER:PASSWORD@HOST/rivak?sslmode=require&...`. Split it into three values:

   | Variable            | Value                                          |
   |---------------------|------------------------------------------------|
   | `RIVAK_DB_URL`      | `jdbc:postgresql://HOST/rivak?sslmode=require` |
   | `RIVAK_DB_USER`     | `USER`                                         |
   | `RIVAK_DB_PASSWORD` | `PASSWORD`                                     |

Tables are created automatically when the backend first starts.

## 3. Backend (Render Web Service)

1. Render → **New → Web Service** → connect the `RIVAK` repository.
2. Settings:
   - Branch: `main`
   - Root Directory: `rivak-backend`
   - Language / Runtime: **Docker** (the `Dockerfile` is in that folder)
   - Region: **Singapore** (same as the database)
   - Instance type: **Free** (development)
   - Health Check Path: `/actuator/health`
3. Environment variables:

   | Variable               | Value                                                       |
   |------------------------|-------------------------------------------------------------|
   | `RIVAK_DB_URL`         | from step 2                                                 |
   | `RIVAK_DB_USER`        | from step 2                                                 |
   | `RIVAK_DB_PASSWORD`    | from step 2                                                 |
   | `RIVAK_JWT_SECRET`     | a new random text of 32+ characters (Render can generate it) |
   | `CLOUDINARY_URL`       | from step 1                                                 |
   | `RIVAK_ADMIN_PASSWORD` | a temporary password for the first `admin` login            |
   | `RIVAK_CORS_ORIGINS`   | leave for step 5                                            |

4. Deploy. In **Logs**, look for `Photo uploads go to Cloudinary` and `Started RivakBackendApplication`.
5. Open `https://YOUR-BACKEND.onrender.com/actuator/health`. It should show `"status":"UP"`.

## 4. Frontend (Render Static Site)

1. Render → **New → Static Site** → same repository.
2. Settings:
   - Branch: `main`
   - Root Directory: `rivak-frontend`
   - Build Command: `npm ci && npm run build`
   - Publish Directory: `dist`
3. Environment variables:
   - `VITE_API_URL` = `https://YOUR-BACKEND.onrender.com` (no `/` at the end)
   - `NODE_VERSION` = `22`
4. **Redirects/Rewrites** → add: Source `/*`, Destination `/index.html`, Action **Rewrite**.
   Without this, refreshing a product page gives "Not Found".

`VITE_API_URL` is baked in at build time: after changing it, redeploy the static site.

## 5. Connect the two

On the backend, set `RIVAK_CORS_ORIGINS` to the static site's address, exactly, with no `/` at the end:
`https://YOUR-SITE.onrender.com`. Save; Render redeploys.

## 6. Check it

1. Open the site. The first visit on the free plan shows "Getting your products ready..." for a minute or more.
2. Go to `/admin/login`, sign in as `admin` with the temporary password, and set a new one.
3. Add one product with a photo. The photo's address should start with `https://res.cloudinary.com/`.
4. Refresh the product page, and try a misspelled search.
5. Delete the `RIVAK_ADMIN_PASSWORD` variable; it is only used when there are no users.

The hosted database starts **empty**. Add products in the admin panel or with the Excel import.
(The "Load sample products" button only exists in local development.)

## 7. Public shop

Repeat steps 2–6 with separate services and a separate database, changing only:

- **Neon:** Launch plan; on the production branch's compute, turn **scale to zero off**. An always-running
  database is billed for the hours it runs, so check the usage page after a few days.
- **Render backend:** a paid instance type. Start with the smallest, and move up if the logs show it
  running out of memory.
- **Secrets:** a new `RIVAK_JWT_SECRET` and admin password, not the development ones.
- **Domain (if bought):** add it to the static site under **Custom Domains**, then add
  `https://yourdomain` to `RIVAK_CORS_ORIGINS` (comma-separated).

Before inviting customers: replace photos that show supplier names or handwriting, and confirm the
opening hours in `rivak-frontend/src/config/site.ts`.

## Reading the logs

Render → your backend → **Logs**. Every request writes one line, and all lines from the same request
share a short id:

```
INFO [3f9a1c2e priya] ... Product updated: RVK-L-0004
INFO [3f9a1c2e priya] ... PUT /api/admin/products/RVK-L-0004 -> 200 (84 ms)
```

- An error message ending in `(ref: 3f9a1c2e)` can be found by searching the logs for that id.
  Ask staff to send a screenshot with it.
- Search for `ERROR` for crashes (the full trace follows), `WARN` for failed logins and server errors.
- For more detail, set `RIVAK_LOG_LEVEL` = `DEBUG`, and remove it afterwards.
- Passwords and login tokens are not logged.
- Render keeps logs only for a limited number of days (it depends on the plan), so copy what you need.
- Problems inside a visitor's browser don't reach these logs. Press F12 → **Console** and look for `[rivak]`.

## If something goes wrong

| What you see                               | Likely cause                                                             |
|--------------------------------------------|--------------------------------------------------------------------------|
| "Getting your products ready" never ends   | Backend failed (check Logs), wrong `VITE_API_URL`, or wrong `RIVAK_CORS_ORIGINS` |
| Log: `password authentication failed`      | Wrong database user or password                                          |
| Log: `CLOUDINARY_URL must look like...`    | Value includes `CLOUDINARY_URL=`, quotes or `<...>`                      |
| "The photo could not be uploaded"          | Wrong Cloudinary key or secret                                           |
| "Not Found" on refresh                     | The rewrite rule in step 4 is missing                                    |

# Deploying Tandon Finance & Insurance on Hostinger

You can deploy this application on Hostinger using either **Shared Web Hosting (`public_html`)** or **Hostinger Node.js / VPS Hosting**.

---

## Option A: Hostinger Shared Web Hosting (`public_html` Static Upload)

Because the database (Cloud Firestore) and admin authentication (Firebase Auth) run securely via Firebase rules, the entire website, enquiry forms, blog, and Admin CRM work on Hostinger Shared Hosting without needing a Node.js server.

1. Run the production build locally:
   ```bash
   npm install
   npm run build
   ```
2. Open the generated `dist/` folder. It already includes:
   - `index.html` and `assets/*`
   - `.htaccess` (Apache/LiteSpeed SPA routing so routes like `/life-insurance`, `/motor-insurance`, and `/admin` work directly)
   - `robots.txt` and `sitemap.xml`
   - `src/assets/images/*`
3. Upload **all contents inside `dist/`** (including the hidden `.htaccess` file) into your Hostinger domain's **`public_html/`** folder via **hPanel → File Manager** or FTP.
4. **Authorize your domain in Firebase**:
   - Open **Firebase Console → Authentication → Settings → Authorized domains**
   - Add your Hostinger domain (e.g., `yourdomain.com` and `www.yourdomain.com`) so Admin Google Sign-In works on your live URL.

> Note: Direct file upload (`/api/upload`) and Resend server emails require Option B (Node.js hosting). On Shared Hosting, use image URLs or the built-in brand image selector in Blog Management.

---

## Option B: Hostinger Node.js Web App or VPS (Full-Stack with Email & Uploads)

1. Upload the project files (excluding `node_modules` and `dist`) to your Hostinger Node.js app directory or connect your Git repository in hPanel.
2. In Hostinger **hPanel → Node.js** (or `.env` on VPS), set environment variables:
   - `NODE_ENV=production`
   - `APP_URL=https://yourdomain.com`
   - `RESEND_API_KEY=...` (optional, for transactional emails)
   - `RESEND_FROM_EMAIL=Tandon Finance & Insurance <notifications@yourdomain.com>` (optional)
   - `ADMIN_NOTIFICATION_EMAIL=tandonsoumya5@gmail.com` (optional)
3. Build and start the server:
   - **Build command**: `npm install && npm run build:hostinger`
   - **Start command**: `npm run start:hostinger` (uses `process.env.PORT` automatically)
4. Add your Hostinger domain to **Firebase Console → Authentication → Settings → Authorized domains**.

# JAGMAAN Portfolio CRM Backend — 3-Minute Setup

GitHub Pages hosts static HTML/CSS/JS only, so it cannot safely hold Google API keys or send authenticated emails. This project uses **Google Apps Script Web App (`backend/Code.gs`)** as a free, private, zero-secret backend that connects directly to your private Google Sheet and Gmail notifications.

## Why This Is Secure
- Your Google Sheet stays **100% Private** (never shared publicly).
- Zero API keys, service account JSON files, or admin passwords exist in GitHub or frontend JavaScript.
- Admin login checks a salted SHA-256 hash stored inside Apps Script **Script Properties**.
- Protected by honeypot spam check, minimum fill-time check, idempotency deduplication, rate limiting, `LockService`, and spreadsheet formula-injection sanitization.
- Email notifications run inside a separate `try/catch` AFTER the row is saved, so a mail issue never duplicates or loses an inquiry.

## Step-by-Step Deployment

1. Open your private CRM Google Sheet (created during setup) and click **Extensions → Apps Script**.
2. Replace everything in `Code.gs` with the contents of `backend/Code.gs` and press **Save**.
3. Open **Project Settings (gear icon) → Script Properties → Add script property** and add:
   - `SPREADSHEET_ID` = *(the ID between `/d/` and `/edit` in your Google Sheet URL)*
   - `ADMIN_EMAIL` = `alljagmaan@gmail.com`
   - `ADMIN_DASHBOARD_URL` = `https://jagmaan-singh.github.io/portfolio/admin/`
4. Back in the **Editor**, temporarily run a one-time setup function or enter in the function runner:
   - Select **`setAdminPassword`** — add a tiny temporary wrapper function:
     ```javascript
     function initPasswordOnce() {
       setAdminPassword("YOUR_STRONG_PASSWORD_MIN_8_CHARS");
     }
     ```
   - Click **Run** (approve Google's prompt: *Review permissions → Choose your account → Advanced → Go to project → Allow*).
   - **Delete `initPasswordOnce()` immediately after running** so the plain password is never left in code!
5. Select **`setupCRM`** from the function dropdown and click **Run** (creates/formats the 13 headers and status dropdown on the `Inquiries` tab).
6. Click **Deploy → New deployment**:
   - Select type: **Web app**
   - Execute as: **Me (`alljagmaan@gmail.com`)**
   - Who has access: **Anyone**
   - Click **Deploy** and copy the **`https://script.google.com/macros/s/.../exec`** URL.
7. Paste that URL into `js/config.js`:
   ```javascript
   crmApiUrl: "https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec",
   ```
   and push `js/config.js` to GitHub (`main` branch).

## Alternative Backend Note
If you later move beyond Apps Script's generous daily quotas, the same JSON contract (`inquiry.create`, `admin.login`, `admin.logout`, `admin.list`, `admin.update`) can be moved to **Vercel Functions** or **Cloudflare Workers** using a Google Service Account stored in environment variables.

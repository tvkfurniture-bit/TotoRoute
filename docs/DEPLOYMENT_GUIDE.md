# RickshawRoute™ — Free-Tier Deployment & Operations Guide

> **Zero Paid Infrastructure:** This deployment uses only free Google Apps Script, Google Sheets, Google Drive, MailApp, Google Calendar, optional Google Gemini Free Tier, and GitHub Pages.

---

## 1. Google Apps Script Backend & Database Setup

1. Open [script.google.com](https://script.google.com) using the Google account that will own the database and Drive folders.
2. Create a new project named **`RickshawRoute-Backend`**.
3. Open **Project Settings** (gear icon) and check **Show "appsscript.json" manifest file in editor**.
4. Replace `appsscript.json` with `backend/appsscript.json` (File #1).
5. Create script files in the GAS editor matching each backend file (`#2`–`#12` and optionally `#39` `BackendUnitTests.gs`):
   - `Config.gs`
   - `Database.gs`
   - `Security.gs`
   - `AuthService.gs`
   - `DriverService.gs`
   - `BookingService.gs`
   - `CatalogAndFeedbackService.gs`
   - `AutomationService.gs`
   - `AIService.gs`
   - `AdminService.gs`
   - `Main.gs`
   - `BackendUnitTests.gs`
6. Save all files (`Ctrl+S` / `Cmd+S`).

### Configure Script Properties (Secrets Never Stored in Code)
In **Project Settings → Script Properties**, add:
- `ADMIN_BOOTSTRAP_KEY`: A strong private passphrase used once to create your first Admin user.
- `ADMIN_ALERT_EMAIL`: Email address to receive manual dispatch escalations & support alerts.
- `PUBLIC_APP_URL`: Your GitHub Pages URL (e.g., `https://<username>.github.io/rickshawroute`).
- `GEMINI_API_KEY` *(Optional)*: Free-tier key from [Google AI Studio](https://aistudio.google.com/) for AI sightseeing & demand briefs (falls back deterministically if omitted).

*(Note: `SPREADSHEET_ID`, `SESSION_PEPPER`, `DRIVE_KYC_FOLDER_ID`, and `DRIVE_BACKUP_FOLDER_ID` are auto-generated safely when you run `bootstrapDatabase()`.)*

### Initialize Database & Run Unit Tests
1. In the GAS Editor toolbar function dropdown, select **`bootstrapDatabase`** and click **Run**.
2. Grant the requested Google permissions (**Advanced → Go to RickshawRoute-Backend (unsafe)** for your own unverified personal deployment).
3. Open the Execution Log and copy/visit the `spreadsheetUrl` to verify all 14 sheets and Purbasthali/Kalna reference data were created cleanly.
4. Select **`runBackendUnitTests`** and click **Run** to confirm all assertions pass (`"failed": 0`).
5. Select **`installAutomationTriggers`** and click **Run** to activate the 10-min offer timeout sweep, 15-min scheduled pickup reminder sweep, and 02:00 IST nightly backup.

---

## 2. Deploy the GAS Web App API

1. In the GAS Editor, click **Deploy → New deployment**.
2. Click the gear icon → **Web app**.
3. Configure:
   - **Description:** `RickshawRoute API v1.1`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. Click **Deploy** and copy the resulting **`https://script.google.com/macros/s/.../exec`** Web App URL.
5. Open that URL in your browser to verify it returns `{"ok":true,"code":"OK",...}`.

*(Whenever you update `.gs` files later, use **Deploy → Manage deployments → Edit → New version** so the `/exec` URL stays identical.)*

---

## 3. Build & Deploy Frontend PWA to GitHub Pages (Free)

### Option A: Local Build + GitHub Pages (`gh-pages` branch)
1. In `frontend/`, create `.env.local` (do NOT commit secrets; `VITE_GAS_API_URL` is your public `/exec` URL):
   ```env
   VITE_GAS_API_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec

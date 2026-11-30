# Contact form → private Google Sheet

Each message sent from the contact page becomes a row in a Google Sheet that only you can open, and you get an email for it.

```
Visitor → /api/contact (your site on Vercel) → Apps Script (your Google account) → Sheet + email to you
```

The script URL and the secret are kept in server settings only (Vercel, `.env.local`). They are never in the code, on GitHub or sent to the browser.

## 1. Create the sheet

1. Go to [sheets.new](https://sheets.new) and name it, for example `Portfolio messages`.
2. Don't share it. Leave "General access" on **Restricted**.

## 2. Add the script

1. In the sheet: **Extensions → Apps Script**.
2. Delete what's in `Code.gs` and paste the content of [`Code.gs`](Code.gs) from this folder. Save.
3. Make a secret: a long random password, for example from a password manager (32+ characters, letters and numbers).
4. **Project Settings** (gear icon) → **Script properties** → **Add script property**:
   - Property: `SECRET`
   - Value: your secret

## 3. Deploy it

1. **Deploy → New deployment** → type **Web app**.
2. Execute as: **Me**. Who has access: **Anyone**.
   "Anyone" only means the site can reach the script; without the secret it refuses everything, and it never returns the sheet's data.
3. **Deploy**, then authorise it with your Google account. Google warns that the app isn't verified because it's your own script: click **Advanced → Go to … (unsafe)** → **Allow**.
4. Copy the **Web app URL** (it ends with `/exec`).

If you edit the script later: **Deploy → Manage deployments → Edit → Version: New version → Deploy**, so the URL stays the same.

## 4. Add the settings

**On your computer**, create `.env.local` at the project root (it's ignored by git):

```
SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/…/exec
SHEETS_SECRET=your-secret
```

Restart `npm run dev`.

**On Vercel**: Project → **Settings → Environment Variables**, add the same two (Production and Preview), then redeploy.

## 5. Test

Send a message from `/contact`. A `Messages` tab appears in the sheet with the row, and you get an email; **Reply** answers the sender directly.

## Keep it private

- Turn on **2-Step Verification** on your Google account: the sheet is as safe as that account.
- Never share the sheet or set it to "Anyone with the link".
- If the secret leaks, change it in Script properties and in Vercel (no redeploy of the script needed).
- To stop the emails and keep only the sheet, remove the `notify_(row);` line in the script and deploy a new version.

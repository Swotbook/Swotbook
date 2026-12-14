# Turning on sync between your iPhone and iPad

This takes about 10 minutes and is free. You only do it once.
Supabase sometimes renames buttons, so a label may be slightly different from what's written here.

## 1. Create a Supabase project

1. Go to **https://supabase.com** and click **Start your project**.
2. Sign in with **GitHub** (the same account as this repo is easiest).
3. Click **New project**. If it asks for an organisation, accept the one it suggests (Free plan).
4. Fill in:
   - **Project name**: `revision`
   - **Database password**: click **Generate a password**. You won't need it for this site, but you can save it in your password manager.
   - **Region**: **West EU (London)**, the closest to the UK.
5. Click **Create new project** and wait a minute or two until the dashboard stops saying it's setting up.

## 2. Create the table

1. In the left sidebar, click **SQL Editor** (the icon looks like `>_`).
2. Click **New query** (or the **+** button).
3. Open [`schema.sql`](schema.sql) in this folder, copy **all** of it, and paste it into the editor.
4. Click **Run** (bottom right, or Ctrl/Cmd + Enter).
5. You should see **Success. No rows returned**.

This creates one table called `items` and turns on **Row Level Security**, so each signed-in account can only see and change its own rows.
To check: click **Table Editor** in the sidebar, then `items`. It should say **RLS enabled** (or show no "RLS disabled" warning).

## 3. Let your site sign people in

1. In the left sidebar, click **Authentication**, then **URL Configuration** (it may be under **Configuration**).
2. Set **Site URL** to:
   `https://YOUR-USERNAME.github.io/YOUR-REPO/`
3. Under **Redirect URLs**, click **Add URL**, paste the same address, and click **Save**.
4. Email sign-in is on by default. To check, go to **Authentication**, then **Sign In / Providers** (or **Providers**), then **Email**. **Enable Email provider** should be on.

If your site's address is different (check it under **Settings**, then **Pages** in the GitHub repo), use your address in both places. Keep the `/` on the end.

## 4. Copy two values into the site

1. Click **Project Settings** (the gear at the bottom of the sidebar), then **API** (it may be called **API Keys** or **Data API**).
2. Copy the **Project URL**. It looks like `https://abcdefghijkl.supabase.co`.
3. Copy the key labelled **anon** **public**. Newer projects call it the **Publishable key**, starting `sb_publishable_`.
   - **Do not** copy the **service_role** or **Secret** key. It bypasses the security and must never go in this public repo.
4. Open `js/config.js` in this repo and paste them between the quotes:

   ```js
   export const SUPABASE_URL = 'https://abcdefghijkl.supabase.co';
   export const SUPABASE_ANON_KEY = 'paste-the-anon-or-publishable-key-here';
   ```

5. Commit the change, or ask Claude to do it.

The anon key is designed to be public. It only lets someone use the site as a signed-in user, and Row Level Security stops anyone seeing anyone else's data.

## 5. Sign in on each device

1. Open the site, go to **Settings**, then **Sync across devices**, enter your email and tap **Send sign-in link**.
2. Open the email **on that same device** and tap the link. The site opens signed in, and the label under the date shows **Synced**.
3. Do the same on your other device.

Notes:
- If you added the site to your Home Screen, that counts as a separate browser on iPhone and iPad. Sign in from inside it, and open the email link while the Home Screen app is closed if it doesn't pick it up. Signing in through Safari first and then adding to the Home Screen also works.
- The free plan only sends a few sign-in emails per hour. If one doesn't arrive, wait a bit and check your junk folder.
- Free projects pause after about a week with no use. If sync says **Sync error** after a long break, open supabase.com and click **Restore project**.

## How sync behaves

- Everything still saves on the device first, so the site works with no internet. Changes upload when you're back online.
- Each homework task, session, card, rating, exam date and setting syncs separately. If you change the same thing on both devices, the most recent change wins.
- The first time you sign in, everything already on the device is uploaded. If the cloud already has the same item, you keep the most recent copy. Data from before sync existed has no date, so the cloud copy is kept unless the device's flashcard has more reviews.
- **Copy backup** and **Restore** in Settings still work. Restoring replaces everything and then syncs to your other devices.

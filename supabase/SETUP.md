# Turning on accounts: sign in and sync between devices

This takes about 10 minutes and is free. You only do it once. Afterwards a **Sign in** button appears on the site,
and anyone can create a free account (email and password, or a sign-in link by email) to back up their progress
and use it on their phone and laptop.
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
5. On the same page, **Confirm email** is on by default: a new account gets an email with a link to click before it can sign in. Leave it on (it stops people signing up with someone else's email), or turn it off so new accounts can sign in straight away.
6. Supabase's built-in email only sends a few emails an hour. That's fine for you and some friends. If lots of people sign up, add your own email service under **Authentication**, then **Emails**, then **SMTP Settings**.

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

1. Open the site and tap **Sign in** (top right of the intro page, or in the sidebar; on a phone it's the person icon at the top).
2. Tap **Create a free account**, enter your email and a password (at least 8 characters), and tap **Create account**.
   If **Confirm email** is on, open the email Supabase sends and tap the link, on the same device.
3. The label under the date shows **Synced**. Everything already on that device is added to your account.
4. On your other device, open the site, tap **Sign in** and use the same email and password. Your subjects and progress download.

Forgot the password? On the sign-in screen tap **Forgot your password? Get a sign-in link**. Once you're in,
change it from the account screen (tap **Account** in the sidebar).

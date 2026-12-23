# Turning on accounts: sign in and sync between devices

The sign-in screens are already built into the site. They stay hidden until the site is connected to
Supabase, a free online database. Connecting takes about 10 minutes and you only do it once. Afterwards a
**Sign in** button appears, and you can create an account to back up your progress and use it on your
phone and laptop.

It's easiest on a laptop or computer, but a phone works too. Supabase sometimes renames buttons, so a
label may be slightly different from what's written here.

## 1. Create a Supabase project

1. Go to **supabase.com** and click **Start your project**.
2. Sign in with **GitHub** (the same account as this repo is easiest).
3. Click **New project**. If it asks for an organisation, accept the one it suggests (Free plan).
4. Fill in:
   - **Project name**: `swotbook`
   - **Database password**: click **Generate a password**. The site never needs it, but save it in your password manager anyway.
   - **Region**: **West EU (London)**, the closest to the UK.
5. Click **Create new project** and wait a minute or two until it stops saying it's setting up.

## 2. Create the table

1. In the left sidebar, click **SQL Editor** (the icon looks like `>_`).
2. Click **New query** (or the **+** button).
3. Open [`schema.sql`](schema.sql) in this folder, copy **all** of it, and paste it into the editor.
4. Click **Run** (bottom right, or Ctrl/Cmd + Enter).
5. You should see **Success. No rows returned**.

This creates one table called `items` and turns on **Row Level Security**, so each account can only see
and change its own rows. To check: click **Table Editor** in the sidebar, then `items`. There should be no
"RLS disabled" warning.

It also gives each account a limit (60,000 saved items or 40 MB, far more than years of revision needs), so
nobody can sign up and fill your database.

**Set this up before 23 December 2026?** Do these steps again with the new `schema.sql`. It adds the limits
and tightens who can do what. Everything saved stays as it is, and it's safe to run more than once.

## 3. Let the site sign people in

1. In the left sidebar, click **Authentication**, then **URL Configuration**.
2. Set **Site URL** to `https://swotbook.github.io/` and click **Save**.
3. Under **Redirect URLs**, click **Add URL**, paste the same address, and save.
4. Go to **Authentication**, then **Sign In / Providers**, then **Email**. Check **Enable Email provider** is on.
5. On the same page, **turn off Confirm email** and click **Save**.

Why step 5: until you connect your own email service, Supabase only sends emails to the addresses on your
Supabase team (the email of the account you signed up to Supabase with). Any other address gets
"Email address not authorized". With **Confirm email** off, anyone can create an account with an email and
password straight away, with no email needed.

The **Forgot your password? Get a sign-in link** option still sends an email, so for now it only works for
your Supabase team email, a few times an hour. To send to anyone, add an email service (Resend, Brevo and
others have free plans) under **Authentication**, then **Emails**, then **SMTP Settings**. Then you can
turn **Confirm email** back on if you like.

## 4. Copy two values into the site

1. Click the **Connect** button at the top of your project. It shows the **Project URL** and the
   **Publishable key**. (They're also under **Project Settings**, then **API Keys**.)
2. The Project URL looks like `https://abcdefghijkl.supabase.co`.
3. The publishable key starts `sb_publishable_`. If you only see a long key starting `eyJ` labelled
   **anon**, that's the older version and works too, but Supabase is retiring those in early 2027.
   - **Never** copy a **Secret** key (`sb_secret_...`) or the **service_role** key. They skip all the
     security, and this repo is public.
4. Open `js/config.js` in this repo and paste them between the quotes:

   ```js
   export const SUPABASE_URL = 'https://abcdefghijkl.supabase.co';
   export const SUPABASE_ANON_KEY = 'sb_publishable_...';
   ```

5. Open `index.html`. Near the top, a line starting `<meta http-equiv="Content-Security-Policy"` lists every
   address the page is allowed to talk to. Change the `supabase.co` address in it to your Project URL.
6. Commit the change, or send both values to Claude and ask it to do it.

The publishable key is designed to be public. On its own it can't read anything: Row Level Security only
lets a signed-in account read and change its own rows.

## 5. Sign in on each device

1. Open the site and tap **Sign in** (top of the intro page, or in the sidebar; on a phone it's the
   person icon at the top). If you don't see it yet, close the site and open it again so it picks up the update.
2. Tap **Create a free account**, enter your email and a password (at least 8 characters), and tap
   **Create account**.
3. The account screen shows **Synced**. Everything already on that device is added to your account.
4. On your other device, open the site, tap **Sign in** and use the same email and password. Your subjects
   and progress download.

Change your password any time from the account screen (tap **Account** in the sidebar). On a shared computer,
sign out when you've finished: it offers to clear your revision off that computer too.

## 6. Keep the keys to it safe

The site can only be as safe as the two accounts that run it.

- Turn on **two-step sign-in** for GitHub (**Settings**, then **Password and authentication**). Whoever has your GitHub account
  can change the site.
- Do the same for Supabase (click your picture, then **Account preferences**, then **Security**) if you sign in there with an email and password. If you
  sign in with GitHub, the first one covers it.
- Never send anyone the **database password**, a **Secret** key (`sb_secret_...`) or the **service_role** key, whoever they
  say they are. Nothing on the site needs them. If one ever gets out, make a new one straight away under **Project Settings**.

## If something goes wrong

- **"Email address not authorized"**: **Confirm email** is still on (step 3.5), or you asked for a sign-in
  link to an address that isn't on your Supabase team.
- **Signing in does nothing, or says it couldn't sync**: check the table was created (step 2) and that
  both values in `js/config.js` were pasted in full, inside the quotes.
- **Too many tries**: Supabase limits sign-ins and emails per hour. Wait a few minutes.
- **Supabase may pause a free project that nobody has used for about a week.** Open your project on
  supabase.com and restore it. Nothing is lost, and progress is always saved on each device too.

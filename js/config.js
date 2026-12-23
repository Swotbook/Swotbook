/* Site settings.

   FEEDBACK_URL: where "Suggest a feature" goes. A GitHub "new issue" page works for anyone with a
   GitHub account; a Google Form link works for everyone.

   Accounts (sign in and sync, with Supabase) are on while the two values below are filled in (empty them to
   turn accounts off). There's a "Sign in" button: students can create a free account with an email and password, or get a
   sign-in link by email, and their progress backs up and syncs between their devices. Without an account
   everything still saves on the device. How to set it up: supabase/SETUP.md.
   Only ever paste the publishable key (sb_publishable_..., or the older anon key), NEVER a secret key
   (sb_secret_...) or the service_role key: this repo is public. */
export const FEEDBACK_URL = 'https://github.com/Swotbook/swotbook.github.io/issues/new?title=Feature%20idea%3A%20';
export const SUPABASE_URL = 'https://ciorbxvzturzfpsbicya.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_PuW-o1og51rQ9-HvyhxKxw_Od09b8hB';

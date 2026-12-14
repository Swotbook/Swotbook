/* Site settings.

   FEEDBACK_URL: where "Suggest a feature" goes. A GitHub "new issue" page works for anyone with a
   GitHub account; a Google Form link works for everyone.

   Cloud sync (Supabase) is OFF: the public site keeps everything on each student's device, with no
   accounts. The sync code is still in js/sync/ if you ever want it for a private copy: see
   supabase/SETUP.md. Only ever paste the anon / publishable key, NEVER the service_role / secret key. */
export const FEEDBACK_URL = 'https://github.com/fhawkey/my-dashboard/issues/new?title=Feature%20idea%3A%20';
export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';

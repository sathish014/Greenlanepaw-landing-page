// Public address of the site, used for absolute links in the page head (search engines need them).
// Set NEXT_PUBLIC_SITE_URL when building, e.g. https://www.example.com. On Vercel the production domain is used.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : undefined);

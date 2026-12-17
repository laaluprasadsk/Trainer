/** Public site address, used for absolute links in metadata, robots and sitemap. */
export const SITE_URL = (
  process.env.APP_URL || "https://yourtrainrr.com"
).replace(/\/$/, "");

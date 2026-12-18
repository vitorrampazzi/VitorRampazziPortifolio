/**
 * Absolute URL of the site, used by metadata, Open Graph, sitemap and robots.
 *
 * Order of precedence:
 * 1. NEXT_PUBLIC_SITE_URL (set it when a custom domain is added)
 * 2. VERCEL_PROJECT_PRODUCTION_URL (provided automatically by Vercel)
 * 3. localhost for development
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProduction) return `https://${vercelProduction}`;

  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();

export function absoluteUrl(path = "/"): string {
  return new URL(path, `${siteUrl}/`).toString();
}

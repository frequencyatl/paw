export function getBaseUrl() {
  // IMPORTANT: Don't use `headers()` here.
  // During `next build`, pages may be statically analyzed / pre-rendered and
  // calling `headers()` can cause the build to fail.
  //
  // On Vercel, `VERCEL_URL` is available at build/runtime.
  // You can also set NEXT_PUBLIC_APP_URL to force an origin.
  const explicit = process.env.NEXT_PUBLIC_APP_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel = process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}

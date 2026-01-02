export const BRAND = {
  name: "Frequency ATL",
  tagline: "Underground to main stage.",
  // Match your website: black/white + orange accent.
  colors: {
    ink: "#0b0b0b",
    paper: "#ffffff",
    muted: "rgba(0,0,0,.65)",
    border: "rgba(0,0,0,.12)",
    accent: "#ff4d00", // tweak to match your exact orange
  },
  fonts: {
    // Set these to match Squarespace (Design → Fonts).
    // Use a full CSS font-family stack.
    display: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
    sans: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
  },
  sources: {
    siteBase: "https://www.frequencyatl.com",
    // Bandsintown city page you already link to:
    bandsintownCity: "https://www.bandsintown.com/c/atlanta-ga",
  },
} as const;

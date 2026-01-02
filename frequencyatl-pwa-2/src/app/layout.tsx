import "./globals.css";
import type { Metadata, Viewport } from "next";
import { BRAND } from "@/config/brand";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: `${BRAND.name} App`,
  description: "Underground editorial + Atlanta live calendar.",
  applicationName: `${BRAND.name} App`,
  appleWebApp: { capable: true, title: `${BRAND.name} App`, statusBarStyle: "black-translucent" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: BRAND.colors.ink,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <style>{`
          :root{
            --ink:${BRAND.colors.ink};
            --paper:${BRAND.colors.paper};
            --muted:${BRAND.colors.muted};
            --border:${BRAND.colors.border};
            --accent:${BRAND.colors.accent};
            --font-display:${BRAND.fonts.display};
            --font-sans:${BRAND.fonts.sans};
          }
        `}</style>
      </head>
      <body className="font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

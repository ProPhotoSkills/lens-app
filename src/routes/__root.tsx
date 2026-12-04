import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { I18nProvider } from "../lib/i18n";
import { AuthProvider } from "../lib/auth";
import { StandProvider } from "../lib/stand";
import { pwaStarten } from "../lib/pwa";
import { useEffect } from "react";
import { CookieBanner } from "../components/cookie-banner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <p className="mt-4 text-muted-foreground">Diese Seite gibt es nicht. / This page does not exist.</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-[8px] bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            PPS Lens
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      // v15: ohne viewport-fit=cover (wie KI-Coach) – sonst legt Android/Capacitor 8 die Seite unter die
      // Statusleiste und Anmelden/Sprachen sind auf dem Handy nicht antippbar (Eric 15.11.)
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "PPS Lens" },
      { name: "description", content: "PPS Lens – dein KI-Guide für bessere Bilder: Foto hochladen, ehrliche Bewertung und konkrete Tipps bekommen." },
      { name: "author", content: "ProPhotoSkills" },
      // v17 (Eric 29.11.: „Ja, freigeben wie Books“): für Suchmaschinen freigegeben, wie books-app v21
      { name: "robots", content: "follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large" },
      // v17: Bestätigung Bing Webmaster (wie books-app) und Google Search Console (gleicher Code wie KI-Coach,
      // Quelle 0_grundlagen/02_infrastruktur/google-search-console/TAGS_google-bing-analytics_v3.md)
      { name: "msvalidate.01", content: "9B1007E353A46F4EAEBA52F1CAD547DC" },
      { name: "google-site-verification", content: "OdrrEUODlh4M0GZaT-aN0mNDcbph48d1-5XrqDUL3Ek" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "PPS Lens" },
      { property: "og:title", content: "PPS Lens – dein KI-Guide für bessere Bilder" }, // v24
      { property: "og:description", content: "Foto hochladen, ehrliche Bewertung und konkrete Tipps bekommen. Mit Look-Studio direkt im Browser." },
      { property: "og:url", content: "https://lens.prophotoskills.workers.dev/" },
      { property: "og:image", content: "https://lens.prophotoskills.workers.dev/icon-512.png" },
      { name: "theme-color", content: "#f8e800" },
      // v5: installierbar (PWA) – iPhone/iPad brauchen eigene Angaben
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Lens" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "application-name", content: "PPS Lens" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/site.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  useEffect(() => pwaStarten(), []);
  return (
    <I18nProvider>
      <AuthProvider>
        <StandProvider>
          <Outlet />
          <CookieBanner />
        </StandProvider>
      </AuthProvider>
    </I18nProvider>
  );
}

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="de">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

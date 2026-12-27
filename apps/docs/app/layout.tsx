import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { themeInitScript } from "./theme-preferences";

export const metadata: Metadata = {
  title: "PixoUI",
  description: "An original, token-driven design system for AI products.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-style="lively"
      data-accent="blue"
      suppressHydrationWarning
    >
      <body className={`${GeistSans.variable} ${GeistMono.variable}`}>
        {/*
          Parser-blocking inline script, first thing in <body>: restores
          the stored theme/style/accent (or prefers-color-scheme on a
          first visit) onto <html> before any content is parsed or
          painted, so there is no flash of the wrong theme. Plain
          inline JS, so the static export behaves identically.
        */}
        <script
          id="pixoui-theme-init"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static first-party theme init script, no user input
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
        {children}
      </body>
    </html>
  );
}

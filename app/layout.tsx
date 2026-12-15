import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "@fontsource-variable/source-sans-3";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "./globals.css";
import "./portal.css";
import "./header.css";
import "@/features/portal/ui.css";

export const metadata: Metadata = {
  title: "Avicenna Student Portal",
  description: "View tuition, payment deadlines, demand notes and receipts.",
};

// Colors the status bar in Chrome and older Safari. Keep equal to --sky-top, which Safari 26 uses.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#d3e2fd",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

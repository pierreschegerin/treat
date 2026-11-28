import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
import { withBasePath } from "@/lib/assets";

export const metadata: Metadata = {
  title: "Treat — prendre soin de soi, à son rythme",
  description: "Un espace doux pour mieux comprendre et vivre avec l'endométriose.",
  applicationName: "Treat",
  manifest: withBasePath("/manifest.json"),
  icons: {
    apple: withBasePath("/apple-touch-icon.png"),
    icon: withBasePath("/images/treat-icon-192.png"),
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Treat" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#fbf8f3",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body><AppShell>{children}</AppShell></body></html>;
}

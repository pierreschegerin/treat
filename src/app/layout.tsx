import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
import { withBasePath } from "@/lib/assets";

const roboto = localFont({
  src: "./fonts/roboto-latin.ttf",
  variable: "--font-roboto",
  weight: "100 900",
  display: "swap",
});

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
  themeColor: "#ffedc5",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr" className={roboto.variable}><body><AppShell>{children}</AppShell></body></html>;
}

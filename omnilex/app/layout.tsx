import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PlatformContextProvider } from "@/lib/i18n/context";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";

export const metadata: Metadata = {
  title: {
    default: "OMNILEX",
    template: "%s | OMNILEX",
  },
  description: "An extensible legal-intelligence learning platform",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#2757a5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>
        <PlatformContextProvider>
          {children}
          <ServiceWorkerRegistration />
        </PlatformContextProvider>
      </body>
    </html>
  );
}

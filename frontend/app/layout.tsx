import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import PWARegister from "@/components/PWARegister";

export const metadata: Metadata = {
  title: "Tech Meme Engine | v1.0.4",
  description: "Generate and discover developer memes. Built by devs, for devs.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MemeEngine",
  },
};

export const viewport: Viewport = {
  themeColor: "#00ff9d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body>
        <PWARegister />
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}

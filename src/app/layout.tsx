import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { QueryProvider } from "@/components/query-provider";
import { ServiceWorkerRegister } from "@/components/vocal/sw-register";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
});

export const metadata: Metadata = {
  title: "Vocalis — 9-Minute Daily Vocal Training",
  description:
    "A focused daily vocal training routine: Siren Technique, Lip Trills, and Soft Palate Yawns. Three minutes each. Build vocal strength, placement, and resonance.",
  keywords: [
    "vocal training",
    "voice exercises",
    "siren technique",
    "lip trills",
    "soft palate",
    "vocal warmup",
    "singing practice",
  ],
  authors: [{ name: "Vocalis" }],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Vocalis",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Vocalis — 9-Minute Daily Vocal Training",
    description:
      "Siren Technique, Lip Trills, Soft Palate Yawns. Three minutes each, nine minutes total.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#161210",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} antialiased bg-background text-foreground font-sans`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          storageKey="vocalis-theme"
          disableTransitionOnChange
        >
          <QueryProvider>
            {children}
            <ServiceWorkerRegister />
            <Toaster />
            <SonnerToaster position="top-center" richColors closeButton />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

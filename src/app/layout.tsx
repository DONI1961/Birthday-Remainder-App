import type { Metadata, Viewport } from "next";
import "./globals.css";
import { VisualEditsMessenger } from "orchids-visual-edits";
import { Toaster } from "@/components/ui/sonner";
import { OnboardingProvider } from "@/components/onboarding-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { AutoSendProvider } from "@/components/auto-send-provider";
import { SnowfallBackground } from "@/components/snowfall-background";

export const metadata: Metadata = {
  title: "Birthday Wishes",
  description: "Automatically send personalized WhatsApp birthday messages with images",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Birthday Wishes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#d97706",
};

import { AuthWrapper } from "@/components/auth-wrapper";
import { CapacitorManager } from "@/components/capacitor-manager";
import { ImmersiveBackground } from "@/components/immersive-background";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="antialiased overscroll-none safe-area-top">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AutoSendProvider>
            <OnboardingProvider>
              <AuthWrapper>
                <CapacitorManager />
                {children}
              </AuthWrapper>
            </OnboardingProvider>
          </AutoSendProvider>
          <ImmersiveBackground />
          <SnowfallBackground />
          <Toaster position="top-center" />
          <VisualEditsMessenger />
        </ThemeProvider>
      </body>
    </html>
  );
}

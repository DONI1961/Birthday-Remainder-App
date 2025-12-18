import type { Metadata } from "next";
import "./globals.css";
import { VisualEditsMessenger } from "orchids-visual-edits";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Birthday Wishes - Never Miss a Birthday",
  description: "Automatically send personalized WhatsApp birthday messages with images",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <Toaster position="top-right" />
        <VisualEditsMessenger />
      </body>
    </html>
  );
}

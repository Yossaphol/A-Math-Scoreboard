import type { Metadata } from "next";
import { Anuphan, Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { FlashToastHost } from "@/components/ui/FlashToastHost";
import { AlertViewport } from "@/components/ui/alerts/AlertViewport";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Geist has no Thai letters — without this, Thai falls back to whatever each device has.
const anuphan = Anuphan({
  variable: "--font-anuphan",
  subsets: ["thai"],
});

export const metadata: Metadata = {
  title: "Amatch",
  description: "Tournament score & pairing system",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${anuphan.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <AlertViewport />
        <Suspense fallback={null}>
          <FlashToastHost />
        </Suspense>
      </body>
    </html>
  );
}

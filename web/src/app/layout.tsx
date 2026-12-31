import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import Nav from "@/components/Nav";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Bagwala | Move your bags across Mumbai, not your wallet",
  description: "Book a luggage pickup. Your bags ride a shared van to your destination, cheaper than a cab.",
};

export const viewport: Viewport = { themeColor: "#0b9a70", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <AuthProvider>
          <Nav />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-6">{children}</main>
          <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            Bagwala prototype · Mumbai · payments, maps and SMS are mocked
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}

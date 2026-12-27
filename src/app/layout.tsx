import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Morning Brief",
  description: "Instruments, Watchlist & Daily Brief",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
        <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
            <header className="border-b border-gray-200 bg-white text-gray-900">
            <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
                <Link href="/" className="text-lg font-semibold text-gray-900">
                Mini Morning Brief
                </Link>
                <div className="flex gap-6 text-sm font-medium text-gray-700">
                <Link href="/" className="hover:text-blue-600">
                    Instruments
                </Link>
                <Link href="/watchlist" className="hover:text-blue-600">
                    Watchlist
                </Link>
                <Link href="/brief" className="hover:text-blue-600">
                    Brief
                </Link>
                </div>
            </nav>
            </header>
            <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
        </body>
    </html>
  );
}
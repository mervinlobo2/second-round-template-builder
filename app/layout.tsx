import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Second Round",
  description: "Second Round – Debt Management Communication System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Canvas LMS Integration Hub",
  description: "Admin dashboard for Canvas LMS sync operations and data visibility."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "BKK AI Civic Command Center — กรุงเทพมหานคร",
  description: "ระบบผู้ช่วยวิเคราะห์และประสานแผนงานเขตทางอัจฉริยะ กรุงเทพมหานคร (AI for Bangkok)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

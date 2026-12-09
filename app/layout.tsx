import type { Metadata, Viewport } from "next";
import { Quattrocento, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const quattrocento = Quattrocento({
  variable: "--font-quattrocento",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "WhatsApp Wrapped 2026 · bismillah zuad",
  description: "Rekap setahun ngobrol di grup bismillah zuad — angka, statistik, dan julukan.",
};

export const viewport: Viewport = {
  themeColor: "#0b4f4f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${quattrocento.variable} ${jetbrains.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}

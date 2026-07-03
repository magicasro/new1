import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: "Vesper • SLSP + CRM + WP Pro",
  description:
    "Vesper Enterprise Operations Dashboard – CRM, WordPress, SLSP PDF Forensic, AutoOps AI",
  openGraph: {
    title: "Vesper Enterprise Dashboard",
    description: "Enterprise Operations Dashboard pre SK firmy",
    url: appUrl,
    siteName: "Vesper",
    locale: "sk_SK",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sk" className="dark">
      <body
        className={`${inter.variable} ${jetbrains.variable} min-h-screen antialiased`}
      >
        <Sidebar />
        <main className="ml-64 min-h-screen">{children}</main>
      </body>
    </html>
  );
}

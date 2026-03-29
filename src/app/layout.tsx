import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import "./globals.css";
import { LenisProvider } from "@/components/LenisProvider";
import { AuthProvider } from "@/lib/auth";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Webild - Idea to website",
  description: "Generate Websites Instantly, Customize to Perfection.",
  openGraph: {
    title: "Webild - Idea to website",
    description: "Generate Websites Instantly, Customize to Perfection.",
    url: "https://www.webild.io/",
    siteName: "Webild",
    images: [{ url: "/images/og-image.webp" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Webild - Idea to website",
    description: "Generate Websites Instantly, Customize to Perfection.",
    images: ["/images/og-image.webp"],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${interTight.variable} antialiased`}>
      <body className="min-h-full">
        <AuthProvider>
          <LenisProvider>{children}</LenisProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

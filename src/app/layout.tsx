import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { resolveSiteOrigin } from "@/lib/site-links";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteOrigin = resolveSiteOrigin();

export const metadata: Metadata = {
  ...(siteOrigin ? { metadataBase: new URL(siteOrigin) } : {}),
  title: {
    default: "Ahmad Nazzal — Full-Stack Developer",
    template: "%s · Ahmad Nazzal",
  },
  description:
    "Full-Stack Developer Ahmad Nazzal — business systems, SaaS products, and production-ready software from Amman, Jordan.",
  applicationName: "Ahmad Nazzal Portfolio",
  authors: [{ name: "Ahmad Nazzal" }],
  creator: "Ahmad Nazzal",
  keywords: [
    "Ahmad Nazzal",
    "Full-Stack Developer",
    "Amman",
    "Next.js",
    "TypeScript",
    "Nazzal Business Systems",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    ...(siteOrigin ? { url: siteOrigin } : {}),
    siteName: "Ahmad Nazzal Portfolio",
    title: "Ahmad Nazzal — Full-Stack Developer",
    description:
      "Business systems, SaaS products, and production-ready software from Amman, Jordan.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahmad Nazzal — Full-Stack Developer",
    description:
      "Business systems, SaaS products, and production-ready software from Amman, Jordan.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} min-h-dvh scroll-smooth antialiased`}
    >
      <body className="min-h-dvh overflow-x-hidden bg-[#09090b] font-sans text-zinc-100">
        <a
          href="#intro"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-zinc-100 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-zinc-900"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}

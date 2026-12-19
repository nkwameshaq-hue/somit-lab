import type { Metadata } from "next";
import { Geist, Playfair_Display } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const siteUrl = "https://somitlab.com";
const siteDescription =
  "SoMIT Lab develops AI-powered soil testing and precision agriculture tools for Uganda and Africa. Get fast soil nutrient insights and practical fertilizer guidance for more informed farming decisions.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AI Soil Testing & Precision Agriculture in Uganda",
    template: "%s | SoMIT Lab",
  },
  description: siteDescription,
  applicationName: "SoMIT Lab",
  category: "Agriculture",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "SoMIT Lab",
    title: "AI Soil Testing & Precision Agriculture in Uganda | SoMIT Lab",
    description: siteDescription,
    locale: "en_UG",
    images: [
      {
        url: "/images/farmers.jpg",
        width: 1200,
        height: 630,
        alt: "Ugandan farmer in the field — SoMIT Lab precision agriculture",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Soil Testing & Precision Agriculture in Uganda | SoMIT Lab",
    description: siteDescription,
    images: ["/images/farmers.jpg"],
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "SoMIT Lab",
  alternateName: "Soil Mobile Testing Laboratory",
  url: siteUrl,
  logo: `${siteUrl}/favicon.png`,
  description: siteDescription,
  areaServed: {
    "@type": "Country",
    name: "Uganda",
  },
  knowsAbout: [
    "Soil testing",
    "Soil nutrient analysis",
    "Precision agriculture",
    "Agricultural artificial intelligence",
    "Fertilizer recommendations",
    "Sustainable farming",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "SoMIT Lab",
  alternateName: "Soil Mobile Testing Laboratory",
  url: siteUrl,
  inLanguage: "en-UG",
  description: siteDescription,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${playfair.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="relative flex min-h-full flex-col bg-somit-bg text-somit-text">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}

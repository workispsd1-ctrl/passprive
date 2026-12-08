import type { Metadata } from "next";
import { Plus_Jakarta_Sans, DM_Sans, Playfair_Display, Inter, Libre_Baskerville, Be_Vietnam_Pro } from "next/font/google";
import { PaymentRecovery } from "@/components/PaymentRecovery";
import { TreasureHunt } from "@/components/hunt/TreasureHunt";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";
import "./theme-dark.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-libre-baskerville",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.passprive.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PassPrivé — Exclusive Deals on Dining & Stores",
    template: "%s | PassPrivé",
  },
  description:
    "Discover exclusive deals on dining and stores near you. PassPrivé gives you access to the best restaurants, boutiques, and brands — all with special member benefits.",
  keywords: [
    "dining deals",
    "store discounts",
    "exclusive offers",
    "restaurants near me",
    "luxury shopping",
    "PassPrivé",
    "Mauritius restaurants",
    "Mauritius stores",
  ],
  authors: [{ name: "PassPrivé" }],
  creator: "PassPrivé",
  publisher: "PassPrivé",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: "PassPrivé",
    title: "PassPrivé — Exclusive Deals on Dining & Stores",
    description:
      "Discover exclusive deals on dining and stores near you. PassPrivé gives you access to the best restaurants, boutiques, and brands.",
    url: SITE_URL,
    images: [
      {
        url: "/assets/brand/passprive-logo-orange.png",
        width: 885,
        height: 208,
        alt: "PassPrivé",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PassPrivé — Exclusive Deals on Dining & Stores",
    description:
      "Discover exclusive deals on dining and stores near you with PassPrivé.",
    images: ["/assets/brand/passprive-logo-orange.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${dmSans.variable} ${playfair.variable} ${inter.variable} ${libreBaskerville.variable} ${beVietnamPro.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Appearance: set data-theme before first paint */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col overflow-x-clip font-sans">
        <PaymentRecovery />
        <TreasureHunt />
        {children}
      </body>
    </html>
  );
}

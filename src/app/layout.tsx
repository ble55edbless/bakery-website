import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import RouteScrollReset from "@/components/RouteScrollReset";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { env } from "@/lib/env";

const sans = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
  display: "swap",
});

const display = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  variable: "--font-display",
  display: "swap",
});

const siteName = "Домашняя выпечка";
const description =
  "Домашняя выпечка ручной работы: хлеб, круассаны, пироги, торты и десерты с доставкой и оплатой онлайн через ЮKassa.";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: `${siteName} — свежий хлеб и десерты ручной работы`,
    template: `%s — ${siteName}`,
  },
  description,
  applicationName: siteName,
  keywords: ["домашняя выпечка", "хлеб на закваске", "круассаны", "торты на заказ", "пекарня"],
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: env.siteUrl,
    title: siteName,
    description,
    siteName,
    images: [{ url: "/og.svg", width: 1200, height: 630, alt: siteName }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description,
    images: ["/og.svg"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF8F0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={`${sans.variable} ${display.variable}`}>
      <body className="min-h-screen flex flex-col bg-cream text-ink">
        <CartProvider>
          <Header />
          <RouteScrollReset />
          <main className="flex-1">{children}</main>
          <Footer />
          <ScrollToTopButton />
          <CartDrawer />
        </CartProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Bakery",
              name: siteName,
              description,
              url: env.siteUrl,
              servesCuisine: "Bakery",
              priceRange: "₽₽",
              acceptedPaymentMethod: ["Cash", "CreditCard"],
            }),
          }}
        />
      </body>
    </html>
  );
}

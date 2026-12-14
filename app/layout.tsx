import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL("https://nex-diagram.vercel.app"),
  title: "nex-diagram — AI Drafts the Diagram. You Drag It Into Shape.",
  description: "Free open-source diagram editor that opens straight onto the canvas. Drag nodes, edit labels, import Mermaid, brand tokens with WCAG check, export PNG/SVG/HTML/drawio. No upload, no account.",
  openGraph: {
    title: "nex-diagram — AI drafts. You drag.",
    description: "The missing editor for AI diagrams. Free, open source, runs locally in your browser.",
    type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "nex-diagram — a cursor breaking a frozen AI diagram open" }],
  },
  twitter: { card: "summary_large_image", title: "nex-diagram — AI drafts. You drag.", images: ["/og.jpg"] },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23f4efe3'/%3E%3Crect x='8' y='10' width='26' height='18' rx='5' fill='%23c3d9e8' stroke='%231c1a15' stroke-width='3'/%3E%3Crect x='30' y='36' width='26' height='18' rx='5' fill='%23e4572e' stroke='%231c1a15' stroke-width='3'/%3E%3Cpath d='M21 28 C21 42 43 30 43 36' fill='none' stroke='%231c1a15' stroke-width='3'/%3E%3C/svg%3E" />
      </head>
      <body>{children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebApplication", name: "nex-diagram", applicationCategory: "DesignApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, isAccessibleForFree: true }) }} />
      </body>
    </html>
  );
}

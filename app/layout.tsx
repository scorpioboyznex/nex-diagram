import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "nex-diagram — AI Drafts the Diagram. You Drag It Into Shape.",
  description: "Free open-source diagram editor in your browser. Drag nodes, edit labels, brand tokens with WCAG check, export PNG/SVG/HTML/drawio. No upload, no account.",
  openGraph: { title: "nex-diagram — AI drafts. You drag.", description: "The missing editor for AI diagrams. Free, open source, runs locally.", type: "website" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400;1,9..144,600&family=Archivo:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebApplication", name: "nex-diagram", applicationCategory: "DesignApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, isAccessibleForFree: true }) }} />
      </body>
    </html>
  );
}

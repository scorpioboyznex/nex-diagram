import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "nex-diagram — Free Diagram Editor in Your Browser",
  description: "Drag nodes, edit labels, brand tokens, export PNG/SVG/HTML/drawio. Free open-source diagram editor, no upload, no account.",
  openGraph: { title: "nex-diagram — Free Diagram Editor", description: "AI drafts the diagram. You drag it into shape. Export anywhere.", type: "website" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebApplication", name: "nex-diagram", applicationCategory: "DesignApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, isAccessibleForFree: true }) }} />
  </body></html>);
}

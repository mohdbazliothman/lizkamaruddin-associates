import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { HOME_DESCRIPTION, HOME_TITLE, organization, SITE_URL, WEBSITE_ID, ORGANIZATION_ID } from "@/lib/seo";
import "./globals.css";
import "./poppins.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined
  },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" }
    ],
    shortcut: "/favicon-32.png",
    apple: "/favicon-32.png"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <head>
      <noscript><style>{"[data-scroll-reveal]{opacity:1!important;transform:none!important}"}</style></noscript>
    </head>
    <body className="font-sans antialiased">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [organization, {
        "@type": "WebSite", "@id": WEBSITE_ID, url: SITE_URL,
        name: "Liz Kamaruddin & Associates", inLanguage: "en", publisher: { "@id": ORGANIZATION_ID }
      }] }} />
      {children}
    </body>
  </html>;
}

import type { Metadata } from "next";

export const SITE_URL = "https://www.lizkamaruddinassociates.com";
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const HOME_TITLE = "Liz Kamaruddin & Associates | Strategic Communications Advisory";
export const HOME_DESCRIPTION = "Senior communications counsel for reputation, crisis preparedness, stakeholder engagement and leadership capability from Liz Kamaruddin & Associates.";
export const organization = {
  "@type": "Organization", "@id": ORGANIZATION_ID,
  name: "Liz Kamaruddin & Associates", alternateName: "LK&A",
  url: SITE_URL, email: "hello@lizkamaruddinassociates.com",
  logo: { "@type": "ImageObject", url: `${SITE_URL}/lka-logo.png`, width: 300, height: 300 }
};
export function pageMetadata(path: string, title: string, description: string, academy = false): Metadata {
  const url = `${SITE_URL}${path === "/" ? "/" : path}`;
  const image = academy
    ? { url: `${SITE_URL}/academylaunch/sharing.png`, width: 1200, height: 630, alt: "LK&A Comms Academy" }
    : { url: `${SITE_URL}/images/team/lka-team-group.png`, width: 1536, height: 1024, alt: "Liz Kamaruddin & Associates team" };
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Liz Kamaruddin & Associates", locale: "en_MY", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] }
  };
}
export function breadcrumbs(name: string, path: string) {
  return { "@type": "BreadcrumbList", "@id": `${SITE_URL}${path}#breadcrumbs`, itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` }
  ] };
}

import type { Metadata } from "next";

/** The address these pages are served from. The rest of the repository still names the old CLAT Tribe domain. */
const home = new URL("https://clattribe.vercel.app");

/** The title and picture that WhatsApp and other apps show when someone shares a link to a CLATutor page. */
export function sharing(title: string, description: string, picture: string, url?: string): Metadata {
  const images = [{ url: `/og/${picture}.jpg`, width: 1200, height: 630, alt: title }];
  return {
    metadataBase: home,
    openGraph: { type: "website", locale: "en_IN", siteName: "CLATutor", title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

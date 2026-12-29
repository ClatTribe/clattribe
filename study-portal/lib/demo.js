
export const DEMO_EMAIL = "demo@example.com";

export function isDemoEmail(email) {
  return String(email || "").toLowerCase() === DEMO_EMAIL;
}

export const WHATSAPP_UPSELL_URL =
  "https://wa.me/918150884422?text=" +
  encodeURIComponent(
    "Hi! I explored the CLATutor portal and want to unlock full access. Please share the details."
  );

export const PLANS_URL = "https://clatutor.com/courses-online.html";

// Video chapters a demo/free account can actually PLAY (everything else
// is visible but locked). Shared by PackPlayer and the Video Lessons
// "Explore by topic" strip so both order open-first, locked-last.
export const DEMO_OPEN_VIDEO_CHAPTERS = [/profit and loss/i, /direction and distance/i, /blood relation/i];

export function openUpsell(source) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ct:upsell", { detail: { source: source || "generic" } }));
}

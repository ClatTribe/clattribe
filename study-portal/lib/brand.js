// Every brand detail lives here. Change it once and the whole portal follows.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const WHATSAPP = "918150884422";
module.exports = {
  NAME: "CLATutor",
  TAGLINE: "Shaping Minds Since 2008",
  BASE, // "/study" while the portal sits under another address, "" on its own address
  SITE_URL, // full public address, with /study when there is one
  PHONE: "+" + WHATSAPP,
  WHATSAPP_URL: "https://wa.me/" + WHATSAPP,
  EMAIL: "hello@clatutor.com",
  HOME_URL: "/", // the website's home page, on the same address, outside this portal
  COURSES_URL: "https://clatutor.com/courses-online.html",
  LOGO: BASE + "/logo.png",
  MARK: BASE + "/mark.png",
  DEMO_EMAIL: "demo@example.com", // no such account exists until one is made for this portal
};

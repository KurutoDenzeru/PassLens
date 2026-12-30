// Shared site identity and search copy for the page head, structured data,
// and RSS feed.

export const DEFAULT_SITE = "https://passlens.netlify.app";
export const SITE_NAME = "PassLens";
export const AUTHOR_NAME = "Kurt Calacday";
export const AUTHOR_URL = "https://www.linkedin.com/in/kurtcalacday/";
export const SITE_SECTION = "DeepSeek passes";
export const SITE_TITLE = "RouterPlus vs Vercel vs Malibu vs OpenKodo for DeepSeek";

export const SITE_KEYWORDS = [
  "RouterPlus Pass",
  "Vercel Token Pass",
  "Malibu Pass",
  "Malibu AI",
  "OpenKodo Lite",
  "RouterPlus vs Vercel",
  "Malibu vs Vercel",
  "Malibu vs RouterPlus",
  "Vercel vs OpenKodo Lite",
  "RouterPlus vs OpenKodo Lite",
  "Vercel Token Pass alternative",
  "RouterPlus Pass pricing",
  "Malibu Pass pricing",
  "OpenKodo Lite pricing",
  "DeepSeek V4.1 Flash 1214",
  "DeepSeek API pricing",
  "DeepSeek peak hours",
  "DeepSeek coding plan",
  "cheap DeepSeek API",
  "AI coding subscription comparison",
  "$5 DeepSeek pass",
  "DeepSeek pass comparison",
] as const;

export const siteDescription = (checked: string): string =>
  "Compare four $5 DeepSeek V4.1 Flash 1214 passes: RouterPlus, Vercel, Malibu, and OpenKodo Lite. Value, caps, speed, and price. Updated " +
  checked +
  ".";

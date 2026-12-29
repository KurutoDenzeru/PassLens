// RSS feed for the dated DeepSeek pass comparison. One item, matching the
// homepage article.
import data from "../data/deepseek.json";
import { AUTHOR_NAME, DEFAULT_SITE, SITE_NAME, SITE_TITLE, siteDescription } from "../lib/site";

const SITE = import.meta.env.SITE ?? DEFAULT_SITE;

export const prerender = true;

const escapeXml = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const link = new URL("/", SITE).href;
  const feed = new URL("/rss.xml", SITE).href;
  const published = new Date(data.publishedAt ?? data.fetchedAt).toUTCString();
  const modified = new Date(data.fetchedAt).toUTCString();
  const description = siteDescription(data.checked);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(link)}</link>
    <description>${escapeXml(description)}</description>
    <language>en-us</language>
    <lastBuildDate>${modified}</lastBuildDate>
    <atom:link href="${escapeXml(feed)}" rel="self" type="application/rss+xml" />
    <item>
      <title>${escapeXml(SITE_TITLE)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${published}</pubDate>
      <dc:creator>${escapeXml(AUTHOR_NAME)}</dc:creator>
      <category>DeepSeek passes</category>
      <description>${escapeXml(description)}</description>
    </item>
  </channel>
</rss>
`;
  return new Response(body, {
    headers: { "content-type": "application/rss+xml; charset=utf-8" },
  });
}

import { config, getArchiveYears, getPhotoYears } from "#lib/config.js";
import { prisma } from "#lib/server/db.js";
import { editionAvailability } from "#lib/server/edition.js";

// Only list URLs that answer 200: redirects and 404s waste crawl budget
export async function GET({ url }) {
  const domain = url.origin;

  const staticPages = [
    "",
    "news",
    "project",
    "project/organization",
    "project/research",
    "community",
    "community/testimonials",
    "community/faculty",
    "community/organizers",
    "community/audience",
    "community/alumni",
    "community/awards",
    "community/join",
    "privacy",
    "faq",
    "community/photos",
    "community/photos/lecturers",
    "archives",
    "videos",
    "sponsors",
    // /call redirects to the current year while the call is closed
    ...(config.callIsOpen ? ["call"] : []),
  ];

  // The current year has its full set of pages; past years only keep
  // lectures and workshops (/YEAR itself redirects to /YEAR/lectures)
  const currentYearPages = [
    "",
    "lectures",
    "workshops",
    "lunch-sessions",
    "meetings",
    "informations",
  ];
  // Seminars and participants stay out until they are filled ("available soon" pages)
  const edition = await editionAvailability();
  if (edition.seminars) currentYearPages.push("seminars");
  if (edition.participants) currentYearPages.push("students");
  const archiveYears = getArchiveYears().filter((year) => year !== config.currentYear);

  const presentations = await prisma.$queryRaw<Array<{ id: number; year: number }>>`
		SELECT e_presentation.id, YEAR(e_themes.date_new) AS year
		FROM e_presentation
		JOIN e_themes ON e_presentation.id_themes = e_themes.id
		WHERE e_themes.lecwp IN ('lectures', 'workshops') AND e_themes.date_new IS NOT NULL
		ORDER BY year DESC, e_presentation.id ASC
	`;

  const news = await prisma.news_article.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
    orderBy: { publishedAt: "desc" },
  });

  // changefreq and priority are ignored by search engines: only loc, and lastmod when known
  const entries: Array<{ loc: string; lastmod?: string }> = [
    ...staticPages.map((page) => ({ loc: `${domain}/${page}` })),
    ...currentYearPages.map((page) => ({ loc: `${domain}/${config.currentYear}${page ? `/${page}` : ""}` })),
    ...archiveYears.flatMap((year) => [{ loc: `${domain}/${year}/lectures` }, { loc: `${domain}/${year}/workshops` }]),
    ...news.map((a) => ({ loc: `${domain}/news/${a.slug}`, lastmod: a.updatedAt.toISOString().slice(0, 10) })),
    ...getPhotoYears().map((year) => ({ loc: `${domain}/photos/${year}` })),
    // Cancelled sessions (badSessions) answer 404, even if they have presentations
    ...presentations
      .filter((p) => !config.badSessions.includes(Number(p.year)))
      .map((p) => ({ loc: `${domain}/${Number(p.year)}/presentation/${p.id}` })),
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map((e) => `  <url><loc>${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}</url>`)
  .join("\n")}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "max-age=0, s-maxage=3600",
    },
  });
}

// Plan du site pour les moteurs de recherche : pages statiques + articles publiés sur Sanity.
// Mis en cache 1 h (les nouveaux articles y apparaissent sans redéploiement).
const SITE_URL = "https://www.vincentasani.me";

const STATIC_PAGES = [
	{ path: "/", changefreq: "monthly", priority: "1.0" },
	{ path: "/projets", changefreq: "monthly", priority: "0.8" },
	{ path: "/articles", changefreq: "weekly", priority: "0.8" }
];

const escapeXml = (s: string) =>
	s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

export default defineCachedEventHandler(
	async (event) => {
		const articles = await fetchFeedArticles().catch(() => []);
		const lastArticle = articles[0]?._updatedAt;

		const urls = [
			...STATIC_PAGES.map((p) => ({
				loc: `${SITE_URL}${p.path === "/" ? "/" : p.path}`,
				lastmod: p.path === "/articles" ? lastArticle : undefined,
				changefreq: p.changefreq,
				priority: p.priority,
				image: undefined as string | undefined
			})),
			...articles.map((a) => ({
				loc: `${SITE_URL}/articles/${a.slug}`,
				lastmod: a._updatedAt,
				changefreq: "yearly",
				priority: "0.7",
				image: a.imageUrl
			}))
		];

		const body = urls
			.map((u) =>
				[
					"\t<url>",
					`\t\t<loc>${escapeXml(u.loc)}</loc>`,
					u.lastmod ? `\t\t<lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : "",
					`\t\t<changefreq>${u.changefreq}</changefreq>`,
					`\t\t<priority>${u.priority}</priority>`,
					u.image ? `\t\t<image:image><image:loc>${escapeXml(u.image)}</image:loc></image:image>` : "",
					"\t</url>"
				]
					.filter(Boolean)
					.join("\n")
			)
			.join("\n");

		setHeader(event, "Content-Type", "application/xml; charset=utf-8");
		return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`;
	},
	{ maxAge: 60 * 60, swr: true, name: "sitemap" }
);

// Flux RSS des articles (découverte par les agrégateurs et certains moteurs). Mis en cache 1 h.
const SITE_URL = "https://www.vincentasani.me";

const escapeXml = (s: string) =>
	s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

const excerpt = (text = "", max = 300) => {
	const clean = text.replace(/\s+/g, " ").trim();
	return clean.length <= max ? clean : `${clean.slice(0, max).replace(/\s+\S*$/, "")}…`;
};

export default defineCachedEventHandler(
	async (event) => {
		const articles = await fetchFeedArticles().catch(() => []);

		const items = articles
			.map((a) => {
				const url = `${SITE_URL}/articles/${a.slug}`;
				return [
					"\t\t<item>",
					`\t\t\t<title>${escapeXml(a.title)}</title>`,
					`\t\t\t<link>${url}</link>`,
					`\t\t\t<guid isPermaLink="true">${url}</guid>`,
					`\t\t\t<pubDate>${new Date(a.date).toUTCString()}</pubDate>`,
					a.category ? `\t\t\t<category>${escapeXml(a.category)}</category>` : "",
					`\t\t\t<description>${escapeXml(excerpt(a.text))}</description>`,
					"\t\t</item>"
				]
					.filter(Boolean)
					.join("\n");
			})
			.join("\n");

		setHeader(event, "Content-Type", "application/rss+xml; charset=utf-8");
		return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>Vincent Asani — Articles</title>
		<link>${SITE_URL}/articles</link>
		<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
		<description>Articles de Vincent Asani sur l'IA, le développement web et la création numérique en Afrique.</description>
		<language>fr</language>
		${articles[0] ? `<lastBuildDate>${new Date(articles[0]._updatedAt).toUTCString()}</lastBuildDate>` : ""}
${items}
	</channel>
</rss>
`;
	},
	{ maxAge: 60 * 60, swr: true, name: "rss" }
);

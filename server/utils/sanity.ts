// Lecture des articles Sanity côté serveur (sitemap, flux RSS) via l'API HTTP publique du CDN Sanity.
const PROJECT_ID = "ims5v334";
const DATASET = "production";
const API_VERSION = "2024-01-01";

export interface FeedArticle {
	_id: string;
	title: string;
	slug: string;
	date: string;
	_updatedAt: string;
	category?: string;
	imageUrl?: string;
	text?: string;
}

export async function sanityQuery<T>(query: string): Promise<T> {
	const url = `https://${PROJECT_ID}.apicdn.sanity.io/v${API_VERSION}/data/query/${DATASET}?query=${encodeURIComponent(query)}`;
	const res = await $fetch<{ result: T }>(url);
	return res.result;
}

export const fetchFeedArticles = () =>
	sanityQuery<FeedArticle[]>(
		`*[_type == "article" && defined(slug.current)] | order(date desc) {
			_id, title, "slug": slug.current, date, _updatedAt,
			"category": categorie->title,
			"imageUrl": image.asset->url,
			"text": pt::text(content)
		}`
	);

// SEO commun à toutes les pages : titre, description, URL canonique, Open Graph / Twitter et données structurées.
// La langue est choisie par cookie sur une même adresse : les robots (sans cookie) voient la version française.

export const SITE_URL = "https://www.vincentasani.me";
export const SITE_NAME = "Vincent Asani";
export const TWITTER_HANDLE = "@vincejs77";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/img/og.png`;

const OG_LOCALES = { fr: "fr_FR", en: "en_US" } as const;

// Adresse absolue d'un chemin du site (sans slash final, sauf pour la racine)
export const absoluteUrl = (path = "/") => {
	if (/^https?:\/\//.test(path)) return path;
	const clean = path.split(/[?#]/)[0]!.replace(/\/+$/, "");
	return `${SITE_URL}${clean.startsWith("/") ? clean : `/${clean}`}`;
};

// Raccourcit un texte pour une meta description (~155 caractères, coupé sur un mot)
export const truncate = (text: string, max = 155) => {
	const clean = text.replace(/\s+/g, " ").trim();
	if (clean.length <= max) return clean;
	return `${clean.slice(0, max - 1).replace(/[\s,;:.!?—-]+\S*$/, "")}…`;
};

type MaybeGetter<T> = T | (() => T);
const read = <T>(v: MaybeGetter<T>): T => (typeof v === "function" ? (v as () => T)() : v);

interface PageSeo {
	title: MaybeGetter<string>;
	description: MaybeGetter<string>;
	// Chemin canonique de la page (ex. "/projets") ; par défaut le chemin courant
	path?: MaybeGetter<string>;
	image?: MaybeGetter<string | undefined>;
	imageAlt?: MaybeGetter<string | undefined>;
	type?: "website" | "article" | "profile";
	noindex?: boolean;
}

export const usePageSeo = (seo: PageSeo) => {
	const route = useRoute();
	const { locale } = useLang();

	const url = () => absoluteUrl(seo.path ? read(seo.path) : route.path);
	const image = () => read(seo.image) || DEFAULT_OG_IMAGE;
	const imageAlt = () => read(seo.imageAlt) || read(seo.title);

	useHead({
		title: () => read(seo.title),
		link: [{ rel: "canonical", href: url }]
	});

	useSeoMeta({
		description: () => read(seo.description),
		robots: seo.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
		ogType: seo.type ?? "website",
		ogSiteName: SITE_NAME,
		ogLocale: () => OG_LOCALES[locale.value],
		ogLocaleAlternate: () => OG_LOCALES[locale.value === "fr" ? "en" : "fr"],
		ogTitle: () => read(seo.title),
		ogDescription: () => read(seo.description),
		ogUrl: url,
		ogImage: image,
		ogImageAlt: imageAlt,
		twitterCard: "summary_large_image",
		twitterSite: TWITTER_HANDLE,
		twitterCreator: TWITTER_HANDLE,
		twitterTitle: () => read(seo.title),
		twitterDescription: () => read(seo.description),
		twitterImage: image,
		twitterImageAlt: imageAlt
	});

	return { url };
};

// Données structurées schema.org (JSON-LD) ; `key` évite les doublons entre layout et pages
export const useJsonLd = (key: string, data: MaybeGetter<Record<string, unknown> | Record<string, unknown>[]>) => {
	useHead({
		script: [
			{
				key: `ld-${key}`,
				type: "application/ld+json",
				// `<` échappé pour qu'un texte ne puisse jamais fermer la balise <script>
				innerHTML: () => JSON.stringify(read(data)).replace(/</g, "\\u003c")
			}
		]
	});
};

// Identifiants stables des entités schema.org, réutilisés d'une page à l'autre
export const LD_IDS = {
	person: `${SITE_URL}/#person`,
	website: `${SITE_URL}/#website`
};

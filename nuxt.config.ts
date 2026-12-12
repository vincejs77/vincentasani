// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: "2025-06-07",
	css: ["~/assets/css/main.css", "~/assets/styles/main.scss"],
	app: {
		pageTransition: { name: "slide-down", mode: "out-in" },
		head: {
			htmlAttrs: { class: "dark" },
			title: "Vincent Asani — Ingénieur logiciel",
			meta: [
				{ charset: "utf-8" },
				{ name: "viewport", content: "width=device-width, initial-scale=1" },
				// Valeurs par défaut : chaque page les remplace via usePageSeo (app/composables/useSeo.ts)
				{ name: "description", content: "Vincent Asani, ingénieur logiciel et chef de projet à Kinshasa (RDC) : développement web Nuxt/Vue, transformation numérique et accompagnement des organisations." },
				{ name: "author", content: "Vincent Asani" },
				{ name: "format-detection", content: "telephone=no" },
				{ name: "color-scheme", content: "dark" },
				{ name: "theme-color", content: "#0a0a0a" },
				{ property: "og:site_name", content: "Vincent Asani" },
				{ property: "og:type", content: "website" },
				// Généré depuis scripts/og-image.html (npm run og)
				{ property: "og:image", content: "https://www.vincentasani.me/img/og.png" },
				{ property: "og:image:type", content: "image/png" },
				{ property: "og:image:width", content: "1200" },
				{ property: "og:image:height", content: "630" },
				{ name: "twitter:card", content: "summary_large_image" },
				{ name: "twitter:site", content: "@vincejs77" }
			],
			link: [
				{
					rel: "me",
					href: "https://twitter.com/vincejs77"
				},
				{ rel: "icon", type: "image/x-icon", href: "/img/favicons/favicon.ico" },
				{
					rel: "apple-touch-icon",
					sizes: "180x180",
					href: "/img/favicons/apple-touch-icon.png"
				},
				{
					rel: "icon",
					type: "image/png",
					sizes: "32x32",
					href: "/img/favicons/favicon-32x32.png"
				},
				{
					rel: "icon",
					type: "image/png",
					sizes: "16x16",
					href: "/img/favicons/favicon-16x16.png"
				},
				{
					rel: "mask-icon",
					href: "/img/favicons/safari-pinned-tab.svg",
					color: "#5bbad5"
				},
				{ rel: "manifest", href: "/img/favicons/site.webmanifest" },
				{ rel: "alternate", type: "application/rss+xml", title: "Vincent Asani — Articles", href: "/rss.xml" }
			],
			noscript: [{ children: "JavaScript est désactivé : certaines animations ne s'afficheront pas." }]
		}
	},
	modules: ["@nuxt/ui", "@nuxtjs/sanity", "@nuxt/content", "@pinia/nuxt", "@vercel/analytics/nuxt"],
	ui: {
		// Site en dark uniquement : pas de module color-mode, la classe `dark` est posée en dur sur <html>
		colorMode: false
	},
	runtimeConfig: {
		sanity: {
			token: process.env.NUXT_SANITY_TOKEN
		}
	},
	sanity: {
		projectId: "ims5v334",
		dataset: "production",
		apiVersion: "2024-01-01"
	},
	nitro: {
		preset: "vercel"
	},
	routeRules: {
		// Anciennes pages (contenu mince ou en double avec l'accueil) : redirections permanentes vers leurs sections
		"/about": { redirect: { to: "/#about", statusCode: 301 } },
		"/contact": { redirect: { to: "/#contact", statusCode: 301 } },
		// Plan du site et flux : mis en cache par le CDN
		"/sitemap.xml": { headers: { "cache-control": "public, max-age=3600, s-maxage=3600" } },
		"/rss.xml": { headers: { "cache-control": "public, max-age=3600, s-maxage=3600" } }
	},
	content: {
		experimental: {
			sqliteConnector: "native"
		}
	},
	fonts: {
		families: [
			{ name: "Geist", provider: "google", weights: [400, 500, 600, 700] }
		],
		experimental: {
			// Empêche fontaine de fetcher main.css comme fichier de police
			disableLocalFallbacks: true
		}
	},
	vite: {
		optimizeDeps: {
			include: [
				"@nuxtjs/sanity > @sanity/visual-editing > react",
				"@nuxtjs/sanity > @sanity/visual-editing > react/jsx-runtime",
				"@nuxtjs/sanity > @sanity/visual-editing > react-dom",
				"@nuxtjs/sanity > @sanity/visual-editing > react-dom/client",
				"@nuxtjs/sanity > @sanity/visual-editing > react-compiler-runtime",
				"@nuxtjs/sanity > @sanity/visual-editing > react-is",
				"@sanity/client"
			]
		}
	}
});

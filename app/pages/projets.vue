<template>
	<!-- Page des réalisations : la même liste que la fenêtre « navigateur », accessible par son adresse -->
	<main class="relative flex flex-col">
		<section class="relative px-6 py-12 sm:px-12 sm:py-16">
			<MagicHatchGutters />
			<div class="flex min-h-0 flex-col gap-y-8">
				<MagicBlurFade :delay="BLUR_FADE_DELAY">
					<PortfolioSectionHeader as="h1" :label="ui.projects.label" :title="ui.projects.title">
						{{ ui.projects.text }}
					</PortfolioSectionHeader>
				</MagicBlurFade>
				<MagicBlurFade :delay="BLUR_FADE_DELAY * 2">
					<p class="text-center text-xs text-muted">{{ DATA.projects.length }} {{ ui.projects.count }}</p>
				</MagicBlurFade>
				<PortfolioProjectGrid :projects="DATA.projects" :delay="BLUR_FADE_DELAY * 3" />
			</div>
		</section>
	</main>
</template>

<script setup lang="ts">
// /projets et /projects : l'adresse affichée dans la fenêtre « navigateur » mène ici dans les deux langues
definePageMeta({ alias: ["/projects"] });

const { resume: DATA, ui, locale } = useLang();

const BLUR_FADE_DELAY = 0.04;

// Une seule adresse canonique (/projets) pour la page et son alias /projects
usePageSeo({
	title: () => DATA.value.seo.projects.title,
	description: () => DATA.value.seo.projects.description,
	path: "/projets"
});

useJsonLd("page", () => ({
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "CollectionPage",
			"@id": `${SITE_URL}/projets#page`,
			url: `${SITE_URL}/projets`,
			name: DATA.value.seo.projects.title,
			description: DATA.value.seo.projects.description,
			inLanguage: locale.value,
			isPartOf: { "@id": LD_IDS.website },
			about: { "@id": LD_IDS.person },
			mainEntity: {
				"@type": "ItemList",
				numberOfItems: DATA.value.projects.length,
				itemListElement: DATA.value.projects.map((p, i) => ({
					"@type": "ListItem",
					position: i + 1,
					item: {
						"@type": "CreativeWork",
						name: p.title,
						description: p.description,
						url: p.href,
						image: p.image && absoluteUrl(p.image),
						creator: { "@id": LD_IDS.person }
					}
				}))
			}
		},
		{
			"@type": "BreadcrumbList",
			itemListElement: [
				{ "@type": "ListItem", position: 1, name: DATA.value.name, item: `${SITE_URL}/` },
				{ "@type": "ListItem", position: 2, name: ui.value.projects.window, item: `${SITE_URL}/projets` }
			]
		}
	]
}));
</script>

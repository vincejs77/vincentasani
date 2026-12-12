<template>
	<div id="v-default-layout" class="v-default-layout relative min-h-screen bg-default text-default">
		<!-- Quadrillage inspiré de agent-magicui : cadre vertical, lignes intérieures, lignes horizontales entre les sections (hachures : MagicHatchGutters) -->
		<div class="relative mx-auto min-h-screen max-w-3xl border-x border-default">
			<div aria-hidden="true" class="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 border-r border-default sm:w-6" />
			<div aria-hidden="true" class="pointer-events-none absolute inset-y-0 right-0 z-10 w-4 border-l border-default sm:w-6" />

			<header class="relative flex h-14 items-center justify-between border-b border-default px-6 sm:px-12">
				<div aria-hidden="true" class="absolute inset-0 overflow-hidden text-highlighted">
					<MagicFlickeringGrid class="[mask-image:linear-gradient(to_bottom,black,transparent)]" />
				</div>
				<NuxtLink to="/" class="relative text-sm font-semibold tracking-tight text-highlighted">{{ resume.name }}</NuxtLink>
				<MagicLangSwitch class="relative" />
			</header>

			<div class="relative pb-24">
				<slot />
			</div>
		</div>
		<MagicDock />
		<MagicBrowserWindow />
	</div>
</template>

<script setup lang="ts">
const { locale, resume } = useLang();

useHead({ htmlAttrs: { lang: locale } });

// Entités schema.org présentes sur toutes les pages : la personne (auteur du site) et le site lui-même.
// Les pages y font référence par leur @id (LD_IDS) au lieu de les répéter.
useJsonLd("site", () => {
	const r = resume.value;
	const current = r.work[0];
	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Person",
				"@id": LD_IDS.person,
				name: r.name,
				givenName: r.firstName,
				familyName: "Asani",
				url: `${SITE_URL}/`,
				image: absoluteUrl(r.avatarUrl),
				email: `mailto:${r.contact.email}`,
				jobTitle: r.ui.role,
				description: r.description,
				address: { "@type": "PostalAddress", addressLocality: "Kinshasa", addressCountry: "CD" },
				nationality: { "@type": "Country", name: "République démocratique du Congo" },
				worksFor: current && { "@type": "Organization", name: current.company, url: current.href },
				alumniOf: r.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.company })),
				knowsAbout: r.skills.map((s) => s.name),
				knowsLanguage: ["fr", "sw", "en"],
				sameAs: [...r.contact.social.map((s) => s.url), "https://twitter.com/vincejs77"]
			},
			{
				"@type": "WebSite",
				"@id": LD_IDS.website,
				url: `${SITE_URL}/`,
				name: SITE_NAME,
				description: r.description,
				inLanguage: locale.value,
				publisher: { "@id": LD_IDS.person },
				author: { "@id": LD_IDS.person }
			}
		]
	};
});
</script>

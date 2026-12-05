<template>
	<!-- Page des réalisations : la même liste que la fenêtre « navigateur », accessible par son adresse -->
	<main class="relative flex flex-col">
		<section class="relative px-6 py-12 sm:px-12 sm:py-16">
			<MagicHatchGutters />
			<div class="flex min-h-0 flex-col gap-y-8">
				<MagicBlurFade :delay="BLUR_FADE_DELAY">
					<PortfolioSectionHeader :label="ui.projects.label" :title="ui.projects.title">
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

const { resume: DATA, ui } = useLang();

const BLUR_FADE_DELAY = 0.04;

useHead({ title: () => `${ui.value.projects.window} — ${DATA.value.name}` });
</script>

<template>
	<div class="mx-auto grid w-full max-w-[800px] auto-rows-fr grid-cols-1 gap-3" :class="{ 'sm:grid-cols-2': projects.length > 1 }">
		<MagicBlurFade v-for="(project, id) in projects" :key="project.href ?? id" :delay="delay + id * 0.05" class="h-full" :in-view="!inWindow">
			<PortfolioProjectCard v-bind="project" :in-window="inWindow" />
		</MagicBlurFade>
	</div>
</template>

<script setup lang="ts">
import type { Resume } from "~/data/resume";

// Grille des réalisations, partagée entre l'accueil (sélection) et la fenêtre « navigateur » (liste complète).
// `inWindow` : les cartes ouvrent leur site dans la fenêtre au lieu d'un nouvel onglet.
withDefaults(defineProps<{ projects: Resume["projects"]; delay?: number; inWindow?: boolean }>(), { delay: 0, inWindow: false });
</script>

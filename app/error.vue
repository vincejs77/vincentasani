<template>
	<!-- Page d'erreur (404, 500…) : non indexée, avec des liens vers les pages principales pour ne pas perdre le visiteur -->
	<!-- error.vue est rendu hors de app.vue : UApp fournit le contexte des composants Nuxt UI du layout (Dock, tooltips) -->
	<UApp>
		<NuxtLayout>
			<main class="flex flex-col items-center gap-6 px-6 py-24 text-center sm:px-12">
				<p class="text-sm font-medium text-muted">{{ error?.statusCode ?? 500 }}</p>
				<h1 class="text-3xl font-bold tracking-tighter text-highlighted sm:text-4xl">{{ text.title }}</h1>
				<p class="max-w-md text-balance text-muted">{{ text.body }}</p>
				<nav class="mt-2 flex flex-wrap justify-center gap-3 text-sm font-medium">
					<NuxtLink v-for="link in links" :key="link.to" :to="link.to" :class="linkClass" @click.prevent="go(link.to)">
						{{ link.label }}
					</NuxtLink>
				</nav>
			</main>
		</NuxtLayout>
	</UApp>
</template>

<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const { locale } = useLang();

const notFound = computed(() => props.error?.statusCode === 404);
const text = computed(() =>
	locale.value === "fr"
		? {
				title: notFound.value ? "Page introuvable" : "Une erreur est survenue",
				body: notFound.value ? "Cette page n'existe pas ou a été déplacée. Voici quelques pistes pour continuer :" : "Réessayez dans un instant, ou repartez de l'une de ces pages :"
			}
		: {
				title: notFound.value ? "Page not found" : "Something went wrong",
				body: notFound.value ? "This page doesn't exist or has moved. Here are a few places to go next:" : "Try again in a moment, or start again from one of these pages:"
			}
);

const links = computed(() => [
	{ to: "/", label: locale.value === "fr" ? "Accueil" : "Home" },
	{ to: "/projets", label: locale.value === "fr" ? "Projets" : "Projects" },
	{ to: "/articles", label: "Articles" }
]);

const linkClass = "rounded-xl border border-default bg-default px-4 py-2 text-highlighted transition-colors hover:bg-muted";

const go = (to: string) => clearError({ redirect: to });

useHead({ title: () => `${text.value.title} — Vincent Asani` });
useSeoMeta({ robots: "noindex, follow" });
</script>

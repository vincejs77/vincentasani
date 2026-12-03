<template>
	<!-- Liste complète des réalisations ; chaque carte ouvre son site dans la fenêtre -->
	<div class="mx-auto w-full max-w-3xl space-y-8 p-5 sm:p-8">
		<header class="space-y-2 text-center">
			<h2 class="text-2xl font-semibold tracking-tight text-highlighted sm:text-3xl">{{ ui.projects.title }}</h2>
			<p class="mx-auto max-w-lg text-sm text-balance text-muted">{{ ui.projects.text }}</p>
			<p class="text-xs text-muted">{{ resume.projects.length }} {{ ui.projects.count }}</p>
		</header>
		<PortfolioProjectGrid :projects="resume.projects" in-window />
	</div>
</template>

<script setup lang="ts">
const { resume, ui } = useLang();

const emit = defineEmits<{ loaded: [] }>();
onMounted(() => emit("loaded"));
</script>

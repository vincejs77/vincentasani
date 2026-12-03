// Fenêtre « navigateur » partagée : le Dock et l'accueil l'ouvrent, le layout l'affiche (MagicBrowserWindow).
// `view` choisit le contenu : liste des réalisations ("projects") ou site chargé dans la fenêtre ("site") ;
// sans `view`, c'est l'aperçu du réseau social nommé (GitHub, LinkedIn).
export type BrowserTarget = { name: string; url: string; icon: string; view?: "projects" | "site" };

export const useBrowserWindow = () => {
	// Historique de navigation : `open` repart de zéro, `navigate` empile les liens suivis dans la fenêtre.
	const history = useState<BrowserTarget[]>("v-browser-history", () => []);
	const index = useState<number>("v-browser-index", () => 0);

	const target = computed<BrowserTarget | null>(() => history.value[index.value] ?? null);
	const canGoBack = computed(() => index.value > 0);
	const canGoForward = computed(() => index.value < history.value.length - 1);

	const open = (value: BrowserTarget) => {
		history.value = [value];
		index.value = 0;
	};

	const navigate = (value: BrowserTarget) => {
		history.value = [...history.value.slice(0, index.value + 1), value];
		index.value = history.value.length - 1;
	};

	const back = () => {
		if (canGoBack.value) index.value--;
	};

	const forward = () => {
		if (canGoForward.value) index.value++;
	};

	const close = () => {
		history.value = [];
		index.value = 0;
	};

	return { target, open, navigate, back, forward, canGoBack, canGoForward, close };
};

// Réalisations dans la fenêtre : la liste complète, ou le site d'une réalisation.
export const useProjectsWindow = () => {
	const { resume, ui } = useLang();
	const browser = useBrowserWindow();

	const list = (): BrowserTarget => ({
		name: ui.value.projects.window,
		url: `${resume.value.url}/${ui.value.projects.path}`,
		icon: "i-lucide-folder-kanban",
		view: "projects"
	});

	const openList = () => browser.open(list());

	// Depuis l'accueil (fenêtre fermée), la liste est placée derrière le site : « précédent » y ramène.
	const openSite = (project: { title: string; href: string }) => {
		if (!browser.target.value) browser.open(list());
		browser.navigate({ name: project.title, url: project.href, icon: "i-lucide-globe", view: "site" });
	};

	return { openList, openSite };
};

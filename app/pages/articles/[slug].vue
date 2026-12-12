<template>
  <div class="v-index relative z-20 dark:text-white">
    <div class="v-wrapper">
      <UContainer class="py-16 text-center">
        <div class="mx-auto max-w-xl">
          <div class="mb-4">
            <div class="mb-3 text-xs font-semibold text-gray-500 dark:text-gray-300">
              <span
                class="rounded-xl border border-gray-200 bg-white px-3 py-1 dark:border-gray-700 dark:bg-gray-900"
              >
                {{ categoryLabel(article.categorie?.title) }}
              </span>
              <span class="mx-2">•</span>
              <span class="dark:text-gray-500">
                {{ readingTime(content) }} {{ ui.articles.minRead }}</span
              >
            </div>
          </div>
          <h1 class="text-3xl font-black leading-[1.2] sm:text-4xl">
            {{ article.title }}
          </h1>
          <div class="mt-4 text-sm">
            <p>
              <span class="font-medium dark:text-gray-200">{{ ui.articles.publishedOn }}</span>
              <time :datetime="article.date" class="ml-1 text-gray-600 dark:text-gray-400">
                {{ convertDate__index(article.date, "dmy", locale) }}
              </time>
            </p>
            <p class="mt-2">
              <span class="font-medium dark:text-gray-200">{{ ui.articles.by }}</span>
              <NuxtLink to="/" rel="author" class="ml-1 text-gray-600 dark:text-gray-400">
                Vincent Asani
              </NuxtLink>
            </p>
          </div>
        </div>
        <div class="mt-16">
          <img
            v-bind="sanityImageAttrs(article.imageUrl, { sizes: IMAGE_SIZES.container })"
            :alt="article.title"
            fetchpriority="high"
            decoding="async"
            class="h-[250px] w-full rounded-xl object-cover sm:h-[300px]"
          />
        </div>

        <div class="mx-auto max-w-xl">
          <div v-html="content" class="v-content"></div>
          <p v-if="translated" class="mt-10 text-xs italic text-muted">
            <UIcon name="i-lucide-languages" class="mr-1 inline size-3.5 align-[-2px]" />{{ ui.articles.translated }}
          </p>
          <div class="mt-12 text-xs">
            <p>
              {{ ui.articles.updatedOn }}
              <time :datetime="article._updatedAt">
                {{ convertDate__index(article._updatedAt, "dmy", locale) }}
              </time>
            </p>
          </div>
          <div class="-m-2 mt-8 flex flex-wrap md:justify-center">
            <div class="w-full p-2 md:w-auto">
              <NuxtLink
                class="text-md block w-full rounded-full bg-gray-900 px-12 py-3.5 text-center font-bold text-white hover:bg-gray-800"
                to="/articles"
                >{{ ui.articles.readMore }}</NuxtLink
              >
            </div>
          </div>
        </div>
      </UContainer>
    </div>

    <section
      v-if="otherArticles.length"
      class="v-wrapper text-md relative dark:text-gray-300"
    >
      <UContainer class="relative z-20 pb-16 pt-">
        <h2
          class="mb-8 text-2xl font-black leading-[1.4] dark:text-gray-200 sm:text-3xl"
        >
          {{ ui.articles.readAlso }}
        </h2>
        <div class="-m-4 flex flex-wrap">
          <BaseArticleCard
            v-for="item in otherArticles"
            :key="item._id"
            v-bind="item"
            :title="titleOf(item)"
          />
        </div>
      </UContainer>
    </section>
  </div>
</template>
<script setup>
import { convertDate__index } from "~/utils/convertdate";
import htm from "htm";
import vhtml from "vhtml";
import { escapeHTML, toHTML, uriLooksSafe } from "@portabletext/to-html";

const route = useRoute();

const slug = String(route.params.slug);

const query = groq`*[_type == "article" && slug.current == $slug]{_id,title,_updatedAt,date,slug,"imageUrl":image.asset->${SANITY_ASSET_FIELDS},categorie->,content[]{
    ...,
    _type == "image" => {
      ...,
      "imageUrl":asset->${SANITY_ASSET_FIELDS}
    }
  }}`;

const otherArticlesQuery = groq`*[_type == "article" && slug.current != $slug] | order(date desc) [0...3] {
  _id,
  title,
  _updatedAt,
  date,
  slug,
  "imageUrl": image.asset->${SANITY_ASSET_FIELDS},
  categorie->,
  content
}`;

const [{ data: sanityArticle, refresh: refresh_articles }, { data: sanityOtherArticles }] =
  await Promise.all([useSanityQuery(query, { slug }), useSanityQuery(otherArticlesQuery, { slug })]);

const data_articles = computed(() => sanityArticle.value?.data ?? sanityArticle.value ?? []);

// Article inexistant : vraie erreur 404 (et non une page vide indexable ou une erreur 500)
if (!data_articles.value?.[0]) {
  throw createError({ statusCode: 404, statusMessage: "Article introuvable", fatal: true });
}

const { locale, ui } = useLang();
const { titleOf } = useArticleTitles();
const { article, translated } = useArticleTranslation(computed(() => data_articles.value[0]));
const categoryLabel = (title) => ui.value.articles.categories[title] ?? title;

function getOtherArticles() {
  return sanityOtherArticles.value?.data ?? sanityOtherArticles.value ?? [];
}

const otherArticles = computed(() => getOtherArticles());

function readingTime(text) {
  // https://thereadtime.com/
  const wpm = 183; // mots par minute
  const words = text.trim().split(/\s+/).length;
  return Math.ceil(words / wpm);
}

const html = htm.bind(vhtml);

const myPortableTextComponents = {
  types: {
    // Images du corps : srcset responsive, chargement différé, dimensions pour éviter les sauts de mise en page
    image: ({ value }) => {
      const attrs = sanityImageAttrs(value.imageUrl, { sizes: IMAGE_SIZES.prose });
      return html`<img ...${attrs} alt="${value.alt ?? ""}" loading="lazy" decoding="async" />`;
    },
    callToAction: ({ value, isInline }) =>
      isInline
        ? html`<a href="${value.url}">${value.text}</a>`
        : html`<div class="callToAction">${value.text}</div>`,
  },

  // `children` est du HTML déjà échappé par toHTML : ne pas le repasser dans vhtml (qui l'échapperait
  // une seconde fois, ex. « l'Afrique » affiché « l&#x27;Afrique »). Seuls les attributs sont échappés ici.
  block: {
    blockComment: ({ children }) => `<p>${children}</p>`,
  },

  marks: {
    link: ({ children, value }) => {
      const href = value.href || "";

      if (uriLooksSafe(href)) {
        const rel = href.startsWith("/") ? "" : ' rel="noreferrer noopener"';
        return `<a href="${escapeHTML(href)}"${rel}>${children}</a>`;
      }

      return children;
    },
  },
};
const content = computed(() =>
  toHTML(article.value.content, {
    components: myPortableTextComponents,
  }),
);

// Texte brut de l'article : extrait pour la meta description et nombre de mots pour les données structurées
const plainText = computed(() =>
  (article.value.content ?? [])
    .filter((block) => block._type === "block")
    .map((block) => (block.children ?? []).map((child) => child.text ?? "").join(""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim(),
);
const description = computed(() => truncate(plainText.value));
const wordCount = computed(() => plainText.value.split(" ").filter(Boolean).length);

const path = `/articles/${slug}`;
// Aperçu réseaux sociaux : 1200x630 recadré, en JPEG (WebP/AVIF mal supportés par certains robots)
const ogImage = computed(() =>
  sanityImageUrl(article.value.imageUrl, { width: 1200, height: 630, fit: "crop", format: "jpg", quality: 80 }),
);

usePageSeo({
  title: () => `${article.value.title} — Vincent Asani`,
  description: () => description.value,
  path,
  type: "article",
  image: () => ogImage.value,
  imageAlt: () => article.value.title,
});

useSeoMeta({
  author: "Vincent Asani",
  articlePublishedTime: () => article.value.date,
  articleModifiedTime: () => article.value._updatedAt,
  articleAuthor: [`${SITE_URL}/`],
  articleSection: () => categoryLabel(article.value.categorie?.title),
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageType: "image/jpeg",
});

useJsonLd("page", () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BlogPosting",
      "@id": `${SITE_URL}${path}#article`,
      mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${path}` },
      url: `${SITE_URL}${path}`,
      headline: article.value.title,
      description: description.value,
      image: [ogImage.value],
      datePublished: article.value.date,
      dateModified: article.value._updatedAt,
      inLanguage: locale.value,
      articleSection: categoryLabel(article.value.categorie?.title),
      wordCount: wordCount.value,
      timeRequired: `PT${readingTime(content.value)}M`,
      author: { "@id": LD_IDS.person, "@type": "Person", name: "Vincent Asani", url: `${SITE_URL}/` },
      publisher: { "@id": LD_IDS.person },
      isPartOf: { "@id": `${SITE_URL}/articles#blog` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Vincent Asani", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: ui.value.articles.title, item: `${SITE_URL}/articles` },
        { "@type": "ListItem", position: 3, name: article.value.title, item: `${SITE_URL}${path}` },
      ],
    },
  ],
}));
</script>

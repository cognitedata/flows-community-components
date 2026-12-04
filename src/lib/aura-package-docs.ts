import type * as React from 'react';

/**
 * Components whose docs page is sourced from the published `@cognite/aura`
 * package instead of the Chromatic Storybook embed:
 *
 * - `@cognite/aura/docs/<name>` — portable usage markdown
 * - `@cognite/aura/examples/<name>` — gallery component (`<Name>Gallery`)
 *
 * Keyed by catalog slug. To migrate another component once Aura ships its
 * docs and gallery, add an entry here; everything else keeps the embed.
 */
export interface AuraPackageDocsSource {
  markdown: string;
  Gallery?: React.ComponentType;
}

const markdownModules = import.meta.glob<string>(
  '/node_modules/@cognite/aura/src/components/ui/core/*/*.md',
  { query: '?raw', import: 'default', eager: true }
);

const galleryModules = import.meta.glob<Record<string, unknown>>(
  [
    '/node_modules/@cognite/aura/dist/components/ui/core/*/*.gallery.js',
    '/node_modules/@cognite/aura/dist/components/ui/core/*/examples/*.gallery.js',
  ],
  { eager: true }
);

/** Catalog slugs whose package component name differs. */
const SLUG_ALIASES: Record<string, string> = {
  radio: 'radio-group',
  scroll: 'scroll-area',
  sonner: 'sonner-toast',
  'text-area': 'textarea',
  'tree-view': 'tree',
};

const PACKAGE_NAME_TO_SLUG = Object.fromEntries(
  Object.entries(SLUG_ALIASES).map(([slug, name]) => [name, slug])
);

// DESIGN.md links to per-component guidance with package-relative hrefs,
// e.g. `./src/components/ui/core/tabs/tabs.md`.
const PACKAGE_DOC_HREF_PATTERN =
  /^(?:\.\/)?src\/components\/ui\/core\/([\w-]+)\/\1\.md$/;

/**
 * Resolves a package-relative component doc href to the site's component
 * page, or to the published file when the site has no page for it.
 */
export function resolveAuraPackageDocHref(
  href: string,
  isCatalogSlug: (slug: string) => boolean
): string {
  const name = PACKAGE_DOC_HREF_PATTERN.exec(href)?.[1];
  if (!name) return href;
  const slug = PACKAGE_NAME_TO_SLUG[name] ?? name;
  if (isCatalogSlug(slug)) return `/aura/components/${slug}`;
  return `https://unpkg.com/@cognite/aura/${href.replace(/^\.\//, '')}`;
}

const AURA_PACKAGE_DOCS: Record<string, AuraPackageDocsSource> = {};

for (const [path, markdown] of Object.entries(markdownModules)) {
  const name = path.split('/').at(-2);
  if (name) AURA_PACKAGE_DOCS[name] = { markdown };
}

for (const [path, mod] of Object.entries(galleryModules)) {
  const parts = path.split('/');
  const name = parts.at(-2) === 'examples' ? parts.at(-3) : parts.at(-2);
  if (!name) continue;
  const Gallery = Object.entries(mod).find(([key]) =>
    key.endsWith('Gallery')
  )?.[1] as React.ComponentType | undefined;
  if (Gallery && AURA_PACKAGE_DOCS[name]) {
    AURA_PACKAGE_DOCS[name].Gallery = Gallery;
  }
}

export function getAuraPackageDocs(slug: string) {
  return AURA_PACKAGE_DOCS[SLUG_ALIASES[slug] ?? slug] ?? null;
}

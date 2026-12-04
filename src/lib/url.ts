import imageSizes from '../generated/image-sizes.json';

export const SITE = 'https://asarav.github.io';
export const SITE_NAME = 'Avinash Saravanan, asarav';
export const AUTHOR = 'Avinash Saravanan';

/** Absolute, root-relative URL for an asset path declared in page data. */
export function asset(value: string): string {
  return value.startsWith('/') ? value : `/${value}`;
}

/** Same, but leaves already-absolute links (external sites) untouched. */
export function assetOrUrl(value: string): string {
  return /^[a-z]+:/i.test(value) ? value : asset(value);
}

/**
 * width/height for a local image, read from the map scripts/build-assets.mjs
 * generates at build time. Reserving the box up front keeps images from
 * shifting the page as they arrive; remote images are not fetched at build
 * time, so they get no attributes.
 */
export function imageAttrs(src: string): Record<string, number> {
  const size = (imageSizes as Record<string, number[]>)[src];
  return size && size.length === 2 ? { width: size[0], height: size[1] } : {};
}

/** Absolute URL for a data-supplied asset path, as jekyll's absolute_url did. */
export function absolute(value: string): string {
  return `${SITE}${asset(value)}`;
}

/** Canonical URL for a route path (always trailing-slash style). */
export function canonical(pathname: string): string {
  return `${SITE}${pathname}`;
}

/** Title rule: the home page stands alone, every other page is suffixed. */
export function pageTitle(title: string, pathname: string): string {
  return pathname === '/' ? title : `${title} | asarav`;
}

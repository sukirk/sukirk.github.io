export function withBase(relPath: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
  return `${base}/${String(relPath).replace(/^\/+/, '')}`
}

export function postSlug(id: string): string {
  return String(id).replace(/\.mdx?$/, '')
}

export function postHref(id: string): string {
  return withBase(`blog/${postSlug(id)}/`)
}

/** Anchor id for a tag section; URL-safe and deterministic. */
export function tagAnchor(tag: string): string {
  return 'tag-' + encodeURIComponent(String(tag).trim().toLowerCase()).replace(/%/g, '_')
}

export function tagHref(tag: string): string {
  return `${withBase('tags/')}#${tagAnchor(tag)}`
}

export function tagsHref(): string {
  return withBase('tags/')
}

export function aboutHref(): string {
  return withBase('about/')
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

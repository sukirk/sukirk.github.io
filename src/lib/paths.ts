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

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

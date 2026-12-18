import { createMarkdownProcessor } from '@astrojs/markdown-remark'

/** Render Markdown text (e.g. the About page body) with Astro's processor. */
export async function renderMarkdown(source: string): Promise<string> {
  const text = String(source || '').trim()
  if (!text) return ''
  const processor = await createMarkdownProcessor()
  const result = await processor.render(text)
  return result.code
}

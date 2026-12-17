import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'
import { formatDate, postHref } from '../lib/paths'

function markdownToText(source: string): string {
  return String(source || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/[>*_~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export const GET: APIRoute = async () => {
  const posts = await getCollection('blog', ({ data }) => !data.draft)
  const index = posts
    .map((post) => {
      const body = typeof post.body === 'string' ? post.body : ''
      return {
        title: post.data.title || '',
        description: post.data.description || '',
        tags: Array.isArray(post.data.tags) ? post.data.tags : [],
        url: postHref(post.id),
        date: formatDate(post.data.pubDate),
        text: markdownToText(body).slice(0, 20000),
      }
    })
    .sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  return new Response(JSON.stringify(index), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}

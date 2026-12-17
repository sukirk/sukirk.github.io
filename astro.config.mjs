import { defineConfig } from 'astro/config'
import { unified } from '@astrojs/markdown-remark'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

// Wrap every Markdown table so wide tables scroll inside the article instead
// of pushing the page horizontally. Kept as a tiny local rehype plugin so the
// template needs no extra dependency.
function rehypeTableScroll() {
  return (tree) => {
    const visit = (node) => {
      if (!node || !Array.isArray(node.children)) return
      node.children = node.children.map((child) => {
        visit(child)
        if (child && child.type === 'element' && child.tagName === 'table') {
          return {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-scroll'] },
            children: [child],
          }
        }
        return child
      })
    }
    visit(tree)
  }
}

// In GitHub Actions, GITHUB_REPOSITORY supplies `owner/repo` automatically.
// `<user>.github.io` is a user site with base `/`; any other repo is served at
// `https://<user>.github.io/<repo>/` and gets that base automatically.
// Local builds can override with BLOG_SITE / BLOG_BASE.
const owner = process.env.GITHUB_REPOSITORY_OWNER || (process.env.GITHUB_REPOSITORY || '').split('/')[0] || 'yourname'
const repo = (process.env.GITHUB_REPOSITORY || '').split('/')[1] || ''
const site = process.env.BLOG_SITE || `https://${owner.toLowerCase()}.github.io`
const autoBase = repo && repo.toLowerCase() !== `${owner.toLowerCase()}.github.io` ? `/${repo}` : '/'
const normalizedBase = `/${(process.env.BLOG_BASE || autoBase).replace(/^\/+|\/+$/g, '')}`
const base = normalizedBase === '/' ? '/' : `${normalizedBase}/`

export default defineConfig({
  site,
  base,
  markdown: {
    // Astro 7 defaults to Sätteri, which does not run remark/rehype plugins.
    // Opt back into unified so remark-math and rehype-katex actually execute.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, rehypeTableScroll],
    }),
  },
})

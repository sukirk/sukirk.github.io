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

// `<user>.github.io` user site: site is https://<user>.github.io, no base.
// In GitHub Actions, GITHUB_REPOSITORY_OWNER supplies the owner automatically.
// Local builds can override with BLOG_SITE=https://name.github.io.
// For a project site (`https://<user>.github.io/<repo>/`) also set base: '/<repo>'.
const owner = process.env.GITHUB_REPOSITORY_OWNER || 'yourname'
const site = process.env.BLOG_SITE || `https://${owner.toLowerCase()}.github.io`

export default defineConfig({
  site,
  markdown: {
    // Astro 7 defaults to Sätteri, which does not run remark/rehype plugins.
    // Opt back into unified so remark-math and rehype-katex actually execute.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, rehypeTableScroll],
    }),
  },
})

import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

// Published copies of vault notes live under src/content/blog. The desktop
// publisher injects title + pubDate when the vault note has no frontmatter.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().default('Untitled'),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).optional(),
    draft: z.boolean().optional(),
  }),
})

export const collections = { blog }

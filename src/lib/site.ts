import raw from '../data/site.json'

export interface SiteConfig {
  title: string
  description: string
  author: string
  theme: string
  repoUrl: string
}

const THEME_ALIASES: Record<string, string> = {
  paper: 'astropaper',
  showcase: 'astrowind',
  terminal: 'retypeset',
  magazine: 'vignette',
}

export const site: SiteConfig = {
  title: raw.title || '我的博客',
  description: raw.description || '在 gonote 里写作，通过 gonotex 发布到 GitHub Pages。',
  author: raw.author || '',
  theme: THEME_ALIASES[raw.theme || ''] || raw.theme || 'astropaper',
  repoUrl: raw.repoUrl || '',
}

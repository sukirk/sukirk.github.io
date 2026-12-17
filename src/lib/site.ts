import raw from '../data/site.json'

export interface SiteConfig {
  title: string
  description: string
  author: string
  theme: string
  repoUrl: string
}

export const site: SiteConfig = {
  title: raw.title || '我的博客',
  description: raw.description || '在 gonote 里写作，通过 gonotex 发布到 GitHub Pages。',
  author: raw.author || '',
  theme: raw.theme || 'paper',
  repoUrl: raw.repoUrl || '',
}

import rawJson from '../data/site.json'

/**
 * The only theme knobs a user can change without editing this repository.
 * Keep these defaults in sync with shared/blog-theme-customize.cjs in gonotex;
 * the Host writes only fields that differ from the defaults into site.json.
 */
const SETTING_DEFAULTS = {
  kicker: '',
  heroTitle: '',
  heroDescription: '',
  author: '',
  bio: '',
  avatar: '',
  footerText: '',
  'nav.home': true,
  'nav.blog': true,
  'nav.tags': true,
  'nav.about': true,
  'nav.search': true,
  'nav.repo': true,
  tagsTitle: '',
  aboutTitle: '',
  aboutBody: '',
  'home.showHero': true,
  'home.showProfile': true,
  'home.showTagCloud': true,
  'home.showAboutCard': false,
  'home.postLimit': 6,
  sectionTitle: '',
  'features.tags': true,
  'features.readingTime': true,
  'features.related': true,
  'appearance.accent': '',
  'appearance.accentHover': '',
  'appearance.accentSoft': '',
  'appearance.accentContrast': '',
  'appearance.background': '',
  'appearance.bgSoft': '',
  'appearance.surface': '',
  'appearance.text': '',
  'appearance.textSoft': '',
  'appearance.muted': '',
  'appearance.border': '',
  'appearance.radius': '',
  'appearance.contentWidth': '',
  'appearance.font': '',
  customCss: '',
}

export type ThemeSettings = typeof SETTING_DEFAULTS

interface RawSite {
  title?: string
  description?: string
  author?: string
  theme?: string
  repoUrl?: string
  custom?: { name?: string; settings?: Record<string, unknown> }
}

const raw = rawJson as RawSite
const rawSettings = raw.custom && raw.custom.settings && typeof raw.custom.settings === 'object'
  ? raw.custom.settings
  : {}

const settings: ThemeSettings = { ...SETTING_DEFAULTS }
for (const key of Object.keys(SETTING_DEFAULTS) as Array<keyof ThemeSettings>) {
  const defaultValue = SETTING_DEFAULTS[key]
  const value = rawSettings[key]
  if (typeof value === typeof defaultValue) {
    ;(settings as Record<string, unknown>)[key] = value
  }
}

export interface SiteConfig {
  title: string
  description: string
  author: string
  theme: string
  repoUrl: string
  customName: string
  settings: ThemeSettings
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
  customName: raw.custom?.name || '',
  settings,
}

/** The display name of the site author, falling back to the GitHub owner. */
export function authorName(): string {
  return site.settings.author || site.author || site.title
}

export function heroTitle(): string {
  return site.settings.heroTitle || site.title
}

export function heroDescription(): string {
  return site.settings.heroDescription || site.description
}

export function sectionTitle(): string {
  return site.settings.sectionTitle || '最新文章'
}

export function footerText(year: number): string {
  if (site.settings.footerText) return site.settings.footerText
  const author = site.settings.author || site.author
  return `© ${year} ${site.title}${author ? ' · ' + author : ''} · 由 gonote 笔记发布 · Astro · GitHub Pages`
}

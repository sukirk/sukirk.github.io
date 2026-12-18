/** Estimated reading minutes from a Markdown body (CJK 300/min, words 220/min). */
export function readingMinutes(body: unknown): number {
  const text = typeof body === 'string' ? body : ''
  if (!text.trim()) return 0
  const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length
  const words = text
    .replace(/[\u3400-\u9fff]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(cjk / 300 + words / 220))
}

export function readingLabel(minutes: number): string {
  return minutes > 0 ? `约 ${minutes} 分钟阅读` : ''
}

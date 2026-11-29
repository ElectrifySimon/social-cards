import { Content, starter } from './types'

const KEY = 'social-cards:v1'

export function loadContent(): Content {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return starter
    const saved = { ...starter, ...(JSON.parse(raw) as Partial<Content>) }
    // the number card moved to carousel-card; an old saved mode would render nothing
    if (saved.mode !== 'event' && saved.mode !== 'chart') saved.mode = 'event'
    return saved
  } catch {
    return starter
  }
}

export function saveContent(c: Content) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    /* quota is not worth interrupting the user for */
  }
}

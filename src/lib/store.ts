import { Content, starter } from './types'

const KEY = 'social-cards:v1'

export function loadContent(): Content {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return starter
    return { ...starter, ...(JSON.parse(raw) as Partial<Content>) }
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

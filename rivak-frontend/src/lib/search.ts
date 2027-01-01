/** Product search that forgives small typos ("shrara" still finds "sharara"). */
import type { Product } from '../types'

/** How many wrong, missing, extra or swapped letters a typed word may have. */
const allowedTypos = (term: string) => (/\d/.test(term) || term.length < 4 ? 0 : term.length < 8 ? 1 : 2)

/** Edit distance where swapping two neighbouring letters counts as one mistake. */
function distance(a: string, b: string): number {
  let before: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, before[j - 2] + 1)
      row.push(d)
    }
    before = prev
    prev = row
  }
  return prev[b.length]
}

function isClose(term: string, word: string, max: number): boolean {
  if (Math.abs(word.length - term.length) <= max && distance(term, word) <= max) return true
  // a word still being typed: compare with the start of longer words
  if (word.length <= term.length || word[0] !== term[0]) return false
  return [-1, 0, 1].some((n) => distance(term, word.slice(0, term.length + n)) <= max)
}

const textOf = (p: Product) => `${p.name} ${p.code} ${p.colour} ${p.fabric} ${p.description}`.toLowerCase()

/** The words of a text, plus neighbouring pairs joined so "nightsuit" matches "night suit". */
function wordsOf(text: string): string[] {
  const words = text.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  return words.concat(words.slice(1).map((w, i) => words[i] + w))
}

/**
 * Builds a test for "does this product match the query?". Every typed word has to match. A word that
 * appears as typed somewhere in the catalog is matched exactly, so "night" doesn't also bring up "light".
 */
export function searchMatcher(query: string, catalog: Product[]): (p: Product) => boolean {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  const texts = catalog.map(textOf)
  const tests = terms.map((term) => {
    const max = allowedTypos(term)
    const fuzzy = max > 0 && !texts.some((t) => t.includes(term))
    return fuzzy ? (text: string) => wordsOf(text).some((w) => isClose(term, w, max)) : (text: string) => text.includes(term)
  })
  return (p) => {
    const text = textOf(p)
    return tests.every((test) => test(text))
  }
}

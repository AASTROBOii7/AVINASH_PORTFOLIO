// Lays a poem out so that all of it is on screen at once, in the largest letters the space allows.

const GAP = 0.8 // between verses, in lines
const GUTTER = 2.4 // between columns, in letter sizes
const WORTH = 1.08 // another column has to be this much better
const EVEN = 0.3 // how much uneven columns count against larger letters

/** Where a poem of one long verse is best cut in two: near the middle, and after a full stop if there is one. */
function halves(lines) {
  const cost = (i) => Math.abs(i - lines.length / 2) - (/[.!?]$/.test(lines[i - 1]) ? 1.5 : 0) + (/^[a-z]/.test(lines[i]) ? 4 : 0)
  const cuts = lines.map((_, i) => i).slice(1)
  const best = cuts.reduce((a, b) => (cost(b) < cost(a) ? b : a), cuts[0])
  return [[lines.slice(0, best)], [lines.slice(best)]]
}

/** Every way to deal the verses, in order, into `n` columns. */
function deals(verses, n) {
  if (n === 1) return [[verses]]
  return verses.slice(1).flatMap((_, i) => deals(verses.slice(i + 1), n - 1).map((rest) => [verses.slice(0, i + 1), ...rest]))
}

/**
 * `verses` are arrays of lines, `measure(line)` is the width of a line in letter sizes.
 * Gives { columns, size, leading }: columns of verses, px, and line height.
 */
export function fitPoem(verses, measure, { width, height, most, tightest, columns: limit }) {
  const plan = (columns) => {
    const wide = columns.reduce((sum, column) => sum + Math.max(...column.flat().map(measure)), GUTTER * (columns.length - 1))
    const long = columns.map((column) => column.flat().length + GAP * (column.length - 1))
    const rows = Math.max(...long)
    const size = Math.min(most, width / wide, height / rows / tightest)
    return { columns, size, leading: Math.min(1.9, height / rows / size), score: size * (1 - EVEN * (1 - Math.min(...long) / rows)) }
  }
  let best = plan([verses])
  for (let n = 2; n <= limit; n++) {
    const ways = verses.length > 1 ? deals(verses, n) : n === 2 ? [halves(verses[0])] : []
    const top = ways.map(plan).reduce((a, b) => (!a || b.score > a.score ? b : a), null)
    if (top && top.score > best.score * WORTH) best = top
  }
  return best
}

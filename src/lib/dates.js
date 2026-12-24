// Months are written 'YYYY-MM'. A missing end means the role is still going on.
const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const count = (month) => {
  const [y, m] = month.split('-').map(Number)
  return y * 12 + m - 1
}
const label = (month) => `${names[count(month) % 12]} ${Math.floor(count(month) / 12)}`

export const formatRange = (start, end) => `${label(start)} – ${end ? label(end) : 'Present'}`

/** Length including both the first and last month, such as "1 yr 5 mos". */
export function duration(start, end, now = new Date()) {
  const last = end ? count(end) : now.getFullYear() * 12 + now.getMonth()
  const total = Math.max(1, last - count(start) + 1)
  const years = Math.floor(total / 12)
  const months = total % 12
  return [years && `${years} yr${years > 1 ? 's' : ''}`, months && `${months} mo${months > 1 ? 's' : ''}`]
    .filter(Boolean)
    .join(' ')
}

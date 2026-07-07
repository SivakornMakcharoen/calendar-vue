/** Format a Date as 'YYYY-MM-DD' (local time, no timezone shifting). */
export function fmt(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Build the 6x7 (or however many rows needed) grid of day cells for a month view,
 * including the trailing days of the previous/next month used to fill the grid.
 * @param {number} year
 * @param {number} month zero-indexed month
 * @returns {Array<{day:number, month:number, year:number, otherMonth:boolean}>}
 */
export function buildMonthGrid(year, month) {
  const firstDayWeekday = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()

  const cells = []

  for (let i = firstDayWeekday - 1; i >= 0; i--) {
    cells.push({ day: daysInPrevMonth - i, month: month - 1, year, otherMonth: true })
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ day, month, year, otherMonth: false })
  }
  let nextDay = 1
  while (cells.length % 7 !== 0 || cells.length < 35) {
    cells.push({ day: nextDay++, month: month + 1, year, otherMonth: true })
  }

  // Normalize month/year overflow (e.g. month -1 -> Dec of previous year)
  return cells.map(c => {
    let y = c.year
    let m = c.month
    if (m < 0) { m = 11; y -= 1 }
    if (m > 11) { m = 0; y += 1 }
    const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(c.day).padStart(2, '0')}`
    const weekday = new Date(y, m, c.day).getDay()
    return { ...c, year: y, month: m, dateStr, weekday }
  })
}

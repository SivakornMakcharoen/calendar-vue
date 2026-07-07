// Thai important days / holidays
// key format: "MM-DD" for dates that repeat every year (RECURRING)
// key format: "YYYY-MM-DD" for year-specific lunar / moved dates (SPECIFIC_2026)

export const RECURRING = {
  '01-01': { name: 'วันขึ้นปีใหม่', type: 'วันหยุดราชการ', ico: '🎉' },
  '02-14': { name: 'วันวาเลนไทน์', type: 'วันสำคัญ', ico: '❤️' },
  '04-06': { name: 'วันจักรี', type: 'วันหยุดราชการ', ico: '👑' },
  '04-13': { name: 'วันสงกรานต์ (วันผู้สูงอายุ)', type: 'วันหยุดราชการ', ico: '💦' },
  '04-14': { name: 'วันสงกรานต์ (วันครอบครัว)', type: 'วันหยุดราชการ', ico: '💦' },
  '04-15': { name: 'วันสงกรานต์ (วันเถลิงศก)', type: 'วันหยุดราชการ', ico: '💦' },
  '05-01': { name: 'วันแรงงานแห่งชาติ', type: 'วันหยุด (เอกชน)', ico: '🛠️' },
  '05-04': { name: 'วันฉัตรมงคล', type: 'วันหยุดราชการ', ico: '👑' },
  '08-12': { name: 'วันแม่แห่งชาติ', type: 'วันหยุดราชการ', ico: '💐' },
  '10-13': { name: 'วันนวมินทรมหาราช (วันคล้ายวันสวรรคต ร.9)', type: 'วันหยุดราชการ', ico: '🕯️' },
  '10-23': { name: 'วันปิยมหาราช', type: 'วันหยุดราชการ', ico: '🕯️' },
  '12-05': { name: 'วันพ่อแห่งชาติ / วันชาติ', type: 'วันหยุดราชการ', ico: '👨' },
  '12-10': { name: 'วันรัฐธรรมนูญ', type: 'วันหยุดราชการ', ico: '📜' },
  '12-25': { name: 'วันคริสต์มาส', type: 'วันสำคัญ', ico: '🎄' },
  '12-31': { name: 'วันสิ้นปี', type: 'วันหยุดราชการ', ico: '🥂' },
}

// Year-specific 2026 (พ.ศ. 2569) lunar-based & moved holidays
export const SPECIFIC_2026 = {
  '2026-01-02': { name: 'วันหยุดพิเศษ (ชดเชยปีใหม่)', type: 'วันหยุดราชการ', ico: '🎉' },
  '2026-02-17': { name: 'วันตรุษจีน', type: 'วันสำคัญ', ico: '🧧' },
  '2026-03-03': { name: 'วันมาฆบูชา', type: 'วันหยุดราชการ', ico: '🙏' },
  '2026-04-05': { name: 'วันเช็งเม้ง', type: 'วันสำคัญ', ico: '🏮' },
  '2026-05-13': { name: 'วันพืชมงคล', type: 'วันหยุดราชการ (บางหน่วยงาน)', ico: '🌾' },
  '2026-05-31': { name: 'วันวิสาขบูชา', type: 'วันหยุดราชการ', ico: '🙏' },
  '2026-06-01': { name: 'ชดเชยวันวิสาขบูชา', type: 'วันหยุดราชการ', ico: '🙏' },
  '2026-06-03': { name: 'วันเฉลิมพระชนมพรรษาสมเด็จพระราชินี', type: 'วันหยุดราชการ', ico: '👑' },
  '2026-07-28': { name: 'วันเฉลิมพระชนมพรรษา ร.10', type: 'วันหยุดราชการ', ico: '👑' },
  '2026-07-29': { name: 'วันอาสาฬหบูชา', type: 'วันหยุดราชการ', ico: '🙏' },
  '2026-07-30': { name: 'วันเข้าพรรษา', type: 'วันหยุดราชการ', ico: '🕯️' },
  '2026-08-27': { name: 'วันสารทจีน', type: 'วันสำคัญ', ico: '🏮' },
  '2026-10-11': { name: 'วันสารทไทย', type: 'วันสำคัญ', ico: '🙏' },
  '2026-10-26': { name: 'วันออกพรรษา', type: 'วันหยุดราชการ', ico: '🕯️' },
  '2026-11-25': { name: 'วันลอยกระทง', type: 'วันสำคัญ', ico: '🏮' },
  '2026-12-07': { name: 'ชดเชยวันพ่อแห่งชาติ', type: 'วันหยุดราชการ', ico: '👨' },
}

/**
 * Look up a holiday/important day for a given date.
 * @param {number} y full year (e.g. 2026)
 * @param {number} m zero-indexed month (0 = Jan)
 * @param {number} d day of month
 * @returns {{name:string,type:string,ico:string}|null}
 */
export function getHoliday(y, m, d) {
  const mmdd = `${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  const full = `${y}-${mmdd}`
  if (SPECIFIC_2026[full]) return SPECIFIC_2026[full]
  if (RECURRING[mmdd]) return RECURRING[mmdd]
  return null
}

export interface DateOfBirthValue {
  day: string
  month: string
  year: string
}

export function parseDateOfBirth(
  value: DateOfBirthValue,
): string | null | undefined {
  const { day, month, year } = value
  if (!day && !month && !year) return null
  if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d{4}$/.test(year)) {
    return undefined
  }

  const dayNumber = Number(day)
  const monthNumber = Number(month)
  const yearNumber = Number(year)
  if (yearNumber < 1 || yearNumber > 9999) return undefined

  const date = new Date(0)
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCFullYear(yearNumber, monthNumber - 1, dayNumber)
  if (
    date.getUTCFullYear() !== yearNumber ||
    date.getUTCMonth() !== monthNumber - 1 ||
    date.getUTCDate() !== dayNumber
  ) {
    return undefined
  }

  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

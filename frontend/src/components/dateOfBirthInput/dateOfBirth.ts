export interface DateOfBirthValue {
  day: string
  month: string
  year: string
}

export const MAXIMUM_PATIENT_AGE = 130

export function parseDateOfBirth(
  value: DateOfBirthValue,
): string | null | undefined {
  const { day, month, year } = value
  if (!day && !month && !year) return null
  if (
    !/^\d{1,2}$/.test(day) ||
    !/^\d{1,2}$/.test(month) ||
    !/^\d{1,4}$/.test(year)
  ) {
    return undefined
  }

  const dayNumber = Number(day)
  const monthNumber = Number(month)
  const yearNumber = Number(year)
  if (yearNumber < 1) return undefined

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

  return `${year.padStart(4, '0')}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

export function isDateInFuture(value: string, today = new Date()): boolean {
  const todayValue = [
    today.getFullYear().toString().padStart(4, '0'),
    (today.getMonth() + 1).toString().padStart(2, '0'),
    today.getDate().toString().padStart(2, '0'),
  ].join('-')

  return value > todayValue
}

export function isDateOfBirthTooOld(
  value: string,
  today = new Date(),
): boolean {
  const [year, month, day] = value.split('-').map(Number)
  const currentMonth = today.getMonth() + 1
  const hasHadBirthday =
    currentMonth > month ||
    (currentMonth === month && today.getDate() >= day)
  const age = today.getFullYear() - year - (hasHadBirthday ? 0 : 1)

  return age > MAXIMUM_PATIENT_AGE
}

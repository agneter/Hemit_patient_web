import { describe, expect, it } from 'vitest'
import { isDateOfBirthTooOld } from './dateOfBirth'

describe('isDateOfBirthTooOld', () => {
  it('allows an age of exactly 130 years', () => {
    expect(isDateOfBirthTooOld('1890-01-01', new Date(2020, 0, 1))).toBe(false)
  })

  it('rejects an age over 130 years', () => {
    expect(isDateOfBirthTooOld('1889-01-01', new Date(2020, 0, 1))).toBe(true)
  })
})

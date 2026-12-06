import { apiRequest } from './client'
import type { ConditionResponse } from '../types/patient'

export function getConditions() {
  return apiRequest<ConditionResponse[]>('/conditions')
}

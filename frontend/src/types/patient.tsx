export interface CreatePatientRequest {
  name: string;
  dateOfBirth: string | null;
  conditionIds: string[];
}

export interface PatientResponse {
  id: string;
  name: string | null;
  dateOfBirth: string | null;
  age: number | null;
  conditions: ConditionResponse[];
}

export interface ConditionResponse {
  id: string;
  name: string | null;
}
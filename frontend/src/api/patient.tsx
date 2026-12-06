import { apiRequest } from "./client";
import type { CreatePatientRequest, PatientResponse } from "../types/patient";

export function getPatients() {
  return apiRequest<PatientResponse[]>("/patients");
}

export function createPatient(request: CreatePatientRequest) {
  return apiRequest<PatientResponse>("/patients", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function updatePatientConditions(patientId: string, conditionIds: string[]) {
  return apiRequest<PatientResponse>(`/patients/${patientId}/conditions`, {
    method: "PUT",
    body: JSON.stringify({ conditionIds }),
  });
}
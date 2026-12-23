export type TriageStatus = 'GREEN' | 'YELLOW' | 'RED';

export interface MedicationPlan {
  id: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  specialInstructions?: string;
}

export interface CheckupLog {
  id: string;
  twilioCallSid?: string;
  direction: string;
  painLevel?: number;
  hasFever?: boolean;
  triageLevel: TriageStatus;
  aiSummary?: string;
  loggedAt: string;
}

export interface Patient {
  id: string;
  fullName: string;
  phoneNumber: string;
  procedureType: string;
  surgeryDate: string;
  currentStatus: TriageStatus;
  medicationPlans: MedicationPlan[];
  checkupLogs: CheckupLog[];
  createdAt: string;
}

export interface CreatePatientPayload {
  fullName: string;
  phoneNumber: string;
  procedureType: string;
  surgeryDate: string;
  currentStatus: TriageStatus;
}
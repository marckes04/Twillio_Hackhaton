import type { CheckupLog, CreatePatientPayload, Patient } from '../types/patient';

const API_BASE = 'http://localhost:8080/api/patients';

export async function fetchPatients(): Promise<Patient[]> {
  const res = await fetch(API_BASE);
  if (!res.ok) throw new Error('Failed to fetch patients');
  return res.json();
}

export async function createPatient(payload: CreatePatientPayload): Promise<Patient> {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to create patient');
  return res.json();
}

export async function fetchPatientLogs(patientId: string): Promise<CheckupLog[]> {
  const res = await fetch(`${API_BASE}/${patientId}/logs`);
  if (!res.ok) throw new Error('Failed to fetch checkup logs');
  return res.json();
}

export async function triggerOutboundCall(
  patientId: string,
  webhookBaseUrl: string
): Promise<{ status: string; callSid: string; patient: string }> {
  const url = `${API_BASE}/${patientId}/call?webhookBaseUrl=${encodeURIComponent(webhookBaseUrl)}`;
  const res = await fetch(url, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to initiate outbound call');
  return res.json();
}

export async function simulateCheckupLog(patientId: string): Promise<CheckupLog> {
  const res = await fetch(`${API_BASE}/${patientId}/simulate-checkup`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to simulate checkup log');
  return res.json();
}
import { Phone, Pill } from 'lucide-react';
import type { CheckupLog, Patient } from '../../types/patient';
import { StatusBadge } from './StatusBadge';

interface PatientDetailsProps {
  patient: Patient | null;
  logs: CheckupLog[];
  onTriggerCall: (patient: Patient) => void;
  onSimulateCheckup: (patient: Patient) => void;
}

export function PatientDetails({
  patient,
  logs,
  onTriggerCall,
  onSimulateCheckup,
}: PatientDetailsProps) {
  return (
    <section className="panel">
      <h2>Patient Details &amp; Checkup Logs</h2>
      {!patient ? (
        <p className="muted">Select a patient from the list to view details.</p>
      ) : (
        <div className="detail-content">
          <div className="detail-header">
            <div>
              <h3>{patient.fullName}</h3>
              <p className="muted">
                {patient.procedureType} • Surgery: {patient.surgeryDate}
              </p>
            </div>
            <StatusBadge status={patient.currentStatus} />
          </div>

          <div
            style={{
              display: 'flex',
              gap: '0.65rem',
              flexWrap: 'wrap',
              marginBottom: '1.25rem',
            }}
          >
            <button
              className="btn-call"
              style={{ marginBottom: 0 }}
              onClick={() => onTriggerCall(patient)}
            >
              <Phone size={16} />
              Trigger AI Checkup Call
            </button>
            <button
              className="btn-secondary"
              onClick={() => onSimulateCheckup(patient)}
            >
              Simulate Checkup Log
            </button>
          </div>

          <div className="medications-section" style={{ marginBottom: '1.25rem' }}>
            <h4
              style={{
                fontSize: '0.9rem',
                marginBottom: '0.65rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Pill size={15} />
              Medication Plan
            </h4>
            {!patient.medicationPlans || patient.medicationPlans.length === 0 ? (
              <p className="muted">No medications prescribed yet.</p>
            ) : (
              <div className="log-list">
                {patient.medicationPlans.map((med) => (
                  <div key={med.id} className="log-card">
                    <div className="log-header">
                      <strong>{med.medicationName}</strong>
                      <span className="muted">{med.dosage}</span>
                    </div>
                    <p style={{ fontSize: '0.85rem' }}>{med.frequency}</p>
                    {med.specialInstructions && (
                      <p className="muted" style={{ fontSize: '0.8rem' }}>
                        Note: {med.specialInstructions}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="logs-section">
            <h4>Recent Checkup Logs</h4>
            {logs.length === 0 ? (
              <p className="muted">No checkup logs recorded yet.</p>
            ) : (
              <div className="log-list">
                {logs.map((log) => (
                  <div key={log.id} className="log-card">
                    <div className="log-header">
                      <StatusBadge status={log.triageLevel} />
                      <span className="muted">
                        {new Date(log.loggedAt).toLocaleString()}
                      </span>
                    </div>
                    <p>{log.aiSummary ?? 'No summary available.'}</p>
                    <div className="log-meta">
                      <span>Pain: {log.painLevel ?? 'N/A'}/10</span>
                      <span>Fever: {log.hasFever ? 'Yes' : 'No'}</span>
                      <span>Direction: {log.direction}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
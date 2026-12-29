import { Edit3, Phone, Pill, Trash2 } from 'lucide-react';
import type { CheckupLog, Patient, TriageLevel } from '../../types/patient';

function StatusBadge({ status }: { status: TriageLevel }) {
  const styles: Record<TriageLevel, { bg: string; color: string; border: string }> = {
    GREEN: { bg: '#dcfce7', color: '#166534', border: '#86efac' },
    YELLOW: { bg: '#fef9c3', color: '#854d0e', border: '#fde047' },
    RED: { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' },
  };
  const labels: Record<TriageLevel, string> = {
    GREEN: 'Stable (Green)',
    YELLOW: 'Monitor (Yellow)',
    RED: 'Urgent (Red)',
  };
  const s = styles[status];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.2rem 0.65rem',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
        backgroundColor: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
      }}
    >
      {labels[status]}
    </span>
  );
}

interface PatientDetailsProps {
  patient: Patient | null;
  logs: CheckupLog[];
  onTriggerCall: (patient: Patient) => void;
  onSimulateCheckup: (patient: Patient) => void;
  onEditPatient: (patient: Patient) => void;
  onDeletePatient: (patient: Patient) => void;
}

export function PatientDetails({
  patient,
  logs,
  onTriggerCall,
  onSimulateCheckup,
  onEditPatient,
  onDeletePatient,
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
              justifyContent: 'center',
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
            <button
              className="btn-secondary"
              onClick={() => onEditPatient(patient)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Edit3 size={15} />
              Edit Patient
            </button>
            <button
              className="btn-secondary"
              onClick={() => onDeletePatient(patient)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#ef4444',
                borderColor: '#ef4444',
              }}
            >
              <Trash2 size={15} />
              Delete Patient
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

export default PatientDetails;
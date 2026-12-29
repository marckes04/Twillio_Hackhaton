import type { FormEvent } from 'react';
import type { Patient } from '../../types/patient';

interface EditPatientModalProps {
  patient: Patient | null;
  onChange: (updated: Patient) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function EditPatientModal({
  patient,
  onChange,
  onClose,
  onSubmit,
}: EditPatientModalProps) {
  if (!patient) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
        padding: '1.5rem',
      }}
    >
      <form
        onSubmit={onSubmit}
        className="panel"
        style={{
          width: '100%',
          maxWidth: '560px',
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.15rem',
          borderRadius: '12px',
        }}
      >
        <h3 style={{ fontSize: '1.4rem', margin: 0, textAlign: 'center' }}>
          Edit Patient
        </h3>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
          Full Name
          <input
            type="text"
            required
            placeholder="Full Name"
            value={patient.fullName}
            onChange={(e) => onChange({ ...patient, fullName: e.target.value })}
            style={{
              padding: '0.75rem 0.9rem',
              fontSize: '1rem',
              borderRadius: '8px',
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
          Phone Number
          <input
            type="text"
            required
            placeholder="+4901759460599"
            value={patient.phoneNumber}
            onChange={(e) => onChange({ ...patient, phoneNumber: e.target.value })}
            style={{
              padding: '0.75rem 0.9rem',
              fontSize: '1rem',
              borderRadius: '8px',
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
          Procedure Type
          <input
            type="text"
            required
            placeholder="Procedure Type"
            value={patient.procedureType}
            onChange={(e) => onChange({ ...patient, procedureType: e.target.value })}
            style={{
              padding: '0.75rem 0.9rem',
              fontSize: '1rem',
              borderRadius: '8px',
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
          Surgery Date
          <input
            type="date"
            value={patient.surgeryDate || ''}
            onChange={(e) => onChange({ ...patient, surgeryDate: e.target.value })}
            style={{
              padding: '0.75rem 0.9rem',
              fontSize: '1rem',
              borderRadius: '8px',
            }}
          />
        </label>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.75rem',
            marginTop: '0.75rem',
          }}
        >
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            style={{ padding: '0.7rem 1.25rem', fontSize: '0.95rem' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-call"
            style={{ marginBottom: 0, padding: '0.7rem 1.5rem', fontSize: '0.95rem' }}
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditPatientModal;
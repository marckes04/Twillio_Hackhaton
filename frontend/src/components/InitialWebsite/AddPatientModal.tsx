import { useState } from 'react';
import { X } from 'lucide-react';
import type { CreatePatientPayload, TriageStatus } from '../../types/patient';

interface AddPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreatePatientPayload) => Promise<void>;
}

export function AddPatientModal({ isOpen, onClose, onSubmit }: AddPatientModalProps) {
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [procedureType, setProcedureType] = useState('');
  const [surgeryDate, setSurgeryDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentStatus, setCurrentStatus] = useState<TriageStatus>('GREEN');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ fullName, phoneNumber, procedureType, surgeryDate, currentStatus });
      setFullName('');
      setPhoneNumber('');
      setProcedureType('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h2>Add Post-Op Patient</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            Full Name
            <input
              required
              type="text"
              placeholder="e.g., Jane Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </label>

          <label>
            Phone Number (E.164)
            <input
              required
              type="tel"
              placeholder="+4915112345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </label>

          <label>
            Procedure Type
            <input
              required
              type="text"
              placeholder="e.g., Knee Replacement"
              value={procedureType}
              onChange={(e) => setProcedureType(e.target.value)}
            />
          </label>

          <label>
            Surgery Date
            <input
              required
              type="date"
              value={surgeryDate}
              onChange={(e) => setSurgeryDate(e.target.value)}
            />
          </label>

          <label>
            Initial Status
            <select
              value={currentStatus}
              onChange={(e) => setCurrentStatus(e.target.value as TriageStatus)}
            >
              <option value="GREEN">Stable (Green)</option>
              <option value="YELLOW">Monitor (Yellow)</option>
              <option value="RED">Urgent (Red)</option>
            </select>
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
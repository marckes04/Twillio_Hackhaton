import { useState } from 'react';
import { Search } from 'lucide-react';
import type { Patient, TriageStatus } from '../../types/patient';
import { StatusBadge } from './StatusBadge';

interface PatientListProps {
  patients: Patient[];
  selectedPatient: Patient | null;
  loading: boolean;
  onSelect: (patient: Patient) => void;
}

type FilterOption = 'ALL' | TriageStatus;

export function PatientList({
  patients,
  selectedPatient,
  loading,
  onSelect,
}: PatientListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterOption>('ALL');

  const filteredPatients = patients.filter((patient) => {
    const matchesStatus =
      statusFilter === 'ALL' || patient.currentStatus === statusFilter;

    const query = searchTerm.trim().toLowerCase();
    const matchesQuery =
      query === '' ||
      patient.fullName.toLowerCase().includes(query) ||
      patient.procedureType.toLowerCase().includes(query) ||
      patient.phoneNumber.toLowerCase().includes(query);

    return matchesStatus && matchesQuery;
  });

  const filters: { value: FilterOption; label: string }[] = [
    { value: 'ALL', label: 'All' },
    { value: 'RED', label: 'Urgent' },
    { value: 'YELLOW', label: 'Monitor' },
    { value: 'GREEN', label: 'Stable' },
  ];

  return (
    <section className="panel">
      <h2>Patients</h2>

      <div className="list-controls">
        <div className="search-box">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            placeholder="Search name, procedure, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-pills">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`filter-pill ${
                statusFilter === filter.value ? 'active' : ''
              }`}
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="muted">Loading patients...</p>
      ) : patients.length === 0 ? (
        <p className="muted">No patients yet. Click "Add Patient" to create one.</p>
      ) : filteredPatients.length === 0 ? (
        <p className="muted">No patients match your search or filter.</p>
      ) : (
        <div className="patient-list">
          {filteredPatients.map((patient) => (
            <button
              key={patient.id}
              className={`patient-row ${
                selectedPatient?.id === patient.id ? 'active' : ''
              }`}
              onClick={() => onSelect(patient)}
            >
              <div className="patient-row-info">
                <strong>{patient.fullName}</strong>
                <span>
                  {patient.procedureType} • {patient.phoneNumber}
                </span>
              </div>
              <StatusBadge status={patient.currentStatus} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
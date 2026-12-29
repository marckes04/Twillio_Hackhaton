import { useEffect, useState } from 'react';
import {
  createPatient,
  fetchPatientLogs,
  fetchPatients,
  simulateCheckupLog,
  triggerOutboundCall,
} from './services/api';
import type { CheckupLog, CreatePatientPayload, Patient } from './types/patient';
import { TopBar } from './components/InitialWebsite/TopBar';
import { StatsGrid } from './components/InitialWebsite/StatsGrid';
import { PatientList } from './components/InitialWebsite/PatientList';
import { PatientDetails } from './components/InitialWebsite/PatientDetails';
import { AddPatientModal } from './components/InitialWebsite/AddPatientModal';
import { EditPatientModal } from './components/InitialWebsite/EditPatientModal';
import './App.css';

export default function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [logs, setLogs] = useState<CheckupLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [callStatus, setCallStatus] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(
    () => localStorage.getItem('medassist-theme') === 'dark'
  );

  useEffect(() => {
    localStorage.setItem('medassist-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  async function loadPatients() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPatients();
      setPatients(data);
      if (data.length > 0 && !selectedPatient) {
        setSelectedPatient(data[0]);
      }
    } catch {
      setError('Could not connect to backend at http://localhost:8080. Is Spring Boot running?');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (!selectedPatient) {
      setLogs([]);
      return;
    }
    fetchPatientLogs(selectedPatient.id)
      .then(setLogs)
      .catch(() => setLogs([]));
  }, [selectedPatient]);

  async function handleAddPatient(payload: CreatePatientPayload) {
    const created = await createPatient(payload);
    setPatients((prev) => [...prev, created]);
    setSelectedPatient(created);
  }

  async function handleUpdatePatient(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPatient) return;

    try {
      const res = await fetch(`http://localhost:8080/api/patients/${editingPatient.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingPatient),
      });
      if (!res.ok) throw new Error();
      const saved: Patient = await res.json();
      setPatients((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      setSelectedPatient(saved);
      setEditingPatient(null);
      setCallStatus(`Updated ${saved.fullName}.`);
    } catch {
      setCallStatus('Failed to update patient. Make sure Spring Boot was restarted.');
    }
  }

  async function handleDeletePatient(patient: Patient) {
    try {
      const res = await fetch(`http://localhost:8080/api/patients/${patient.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      setPatients((prev) => {
        const next = prev.filter((p) => p.id !== patient.id);
        if (selectedPatient?.id === patient.id) {
          setSelectedPatient(next.length > 0 ? next[0] : null);
        }
        return next;
      });
      setCallStatus(`Deleted ${patient.fullName}.`);
    } catch {
      setCallStatus('Failed to delete patient. Make sure Spring Boot was restarted.');
    }
  }

  async function handleTriggerCall(patient: Patient) {
    setCallStatus(`Initiating call to ${patient.fullName}...`);
    try {
      const res = await triggerOutboundCall(patient.id, 'http://localhost:8080');
      setCallStatus(`Call status: ${res.status} (SID: ${res.callSid})`);
    } catch {
      setCallStatus(
        'Call failed (expected while using placeholder Twilio credentials in application.properties).'
      );
    }
  }

  async function handleSimulateCheckup(patient: Patient) {
    try {
      const newLog = await simulateCheckupLog(patient.id);
      setLogs((prev) => [newLog, ...prev]);
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patient.id ? { ...p, currentStatus: newLog.triageLevel } : p
        )
      );
      setSelectedPatient((prev) =>
        prev && prev.id === patient.id
          ? { ...prev, currentStatus: newLog.triageLevel }
          : prev
      );
      setCallStatus(`Simulated checkup logged (${newLog.triageLevel}).`);
    } catch {
      setCallStatus('Failed to simulate checkup log.');
    }
  }

  return (
    <div className={`app-shell ${darkMode ? 'dark' : ''}`}>
      <TopBar
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
        onRefresh={loadPatients}
        onAddPatient={() => setIsModalOpen(true)}
      />

      <main className="dashboard">
        <StatsGrid patients={patients} />

        {error && <div className="banner-error">{error}</div>}
        {callStatus && <div className="banner-info">{callStatus}</div>}

        <div className="content-grid">
          <PatientList
            patients={patients}
            selectedPatient={selectedPatient}
            loading={loading}
            onSelect={setSelectedPatient}
          />
          <PatientDetails
            patient={selectedPatient}
            logs={logs}
            onTriggerCall={handleTriggerCall}
            onSimulateCheckup={handleSimulateCheckup}
            onEditPatient={(p) => setEditingPatient({ ...p })}
            onDeletePatient={handleDeletePatient}
          />
        </div>
      </main>

      <AddPatientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddPatient}
      />

      <EditPatientModal
        patient={editingPatient}
        onChange={setEditingPatient}
        onClose={() => setEditingPatient(null)}
        onSubmit={handleUpdatePatient}
      />
    </div>
  );
}
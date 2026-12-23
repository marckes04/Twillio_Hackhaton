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
import './App.css';

export default function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [logs, setLogs] = useState<CheckupLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [callStatus, setCallStatus] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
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
          />
        </div>
      </main>

      <AddPatientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddPatient}
      />
    </div>
  );
}
import { Activity, AlertTriangle, UserCheck, Users } from 'lucide-react';
import type { Patient } from '../types/patient';

interface StatsGridProps {
  patients: Patient[];
}

export function StatsGrid({ patients }: StatsGridProps) {
  const redCount = patients.filter((p) => p.currentStatus === 'RED').length;
  const yellowCount = patients.filter((p) => p.currentStatus === 'YELLOW').length;
  const greenCount = patients.filter((p) => p.currentStatus === 'GREEN').length;

  return (
    <section className="stats-grid">
      <div className="stat-card">
        <Users size={20} className="stat-icon blue" />
        <div>
          <span className="stat-label">Total Patients</span>
          <strong className="stat-value">{patients.length}</strong>
        </div>
      </div>
      <div className="stat-card">
        <UserCheck size={20} className="stat-icon green" />
        <div>
          <span className="stat-label">Stable (Green)</span>
          <strong className="stat-value">{greenCount}</strong>
        </div>
      </div>
      <div className="stat-card">
        <Activity size={20} className="stat-icon yellow" />
        <div>
          <span className="stat-label">Monitor (Yellow)</span>
          <strong className="stat-value">{yellowCount}</strong>
        </div>
      </div>
      <div className="stat-card">
        <AlertTriangle size={20} className="stat-icon red" />
        <div>
          <span className="stat-label">Urgent (Red)</span>
          <strong className="stat-value">{redCount}</strong>
        </div>
      </div>
    </section>
  );
}
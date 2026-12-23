import { Activity, Moon, Plus, RefreshCw, Sun } from 'lucide-react';

interface TopBarProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  onRefresh: () => void;
  onAddPatient: () => void;
}

export function TopBar({
  darkMode,
  onToggleTheme,
  onRefresh,
  onAddPatient,
}: TopBarProps) {
  return (
    <header className="top-bar">
      <div className="brand">
        <Activity size={24} className="brand-icon" />
        <div>
          <h1>MedAssist Clinical Dashboard</h1>
          <p className="subtitle">Post-Operative AI Voice Triage</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          className="btn-secondary"
          onClick={onToggleTheme}
          aria-label="Toggle black and white theme"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          {darkMode ? 'Light' : 'Dark'}
        </button>
        <button className="btn-secondary" onClick={onRefresh}>
          <RefreshCw size={16} />
          Refresh
        </button>
        <button className="btn-primary" onClick={onAddPatient}>
          <Plus size={16} />
          Add Patient
        </button>
      </div>
    </header>
  );
}
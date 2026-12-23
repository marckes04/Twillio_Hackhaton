import type { TriageStatus } from '../../types/patient';

interface StatusBadgeProps {
  status: TriageStatus;
}

const STATUS_STYLES: Record<TriageStatus, { bg: string; text: string; label: string }> = {
  GREEN: { bg: '#dcfce7', text: '#166534', label: 'Stable (Green)' },
  YELLOW: { bg: '#fef9c3', text: '#854d0e', label: 'Monitor (Yellow)' },
  RED: { bg: '#fee2e2', text: '#991b1b', label: 'Urgent (Red)' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.GREEN;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.25rem 0.65rem',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
        backgroundColor: style.bg,
        color: style.text,
      }}
    >
      {style.label}
    </span>
  );
}
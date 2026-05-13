import './StatusButton.css';

interface StatusButtonProps {
  label: string;
  emoji: string;
  color: 'blue' | 'green' | 'orange' | 'purple';
  onClick: () => void;
}

export default function StatusButton({ label, emoji, color, onClick }: StatusButtonProps) {
  return (
    <button
      id="status-action-button"
      className={`status-button status-button--${color}`}
      onClick={onClick}
      type="button"
    >
      <span className="status-button__ring" />
      <span className="status-button__emoji">{emoji}</span>
      <span className="status-button__label">{label}</span>
    </button>
  );
}

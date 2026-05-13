import './MetricCard.css';

interface MetricCardProps {
  icon: string;
  label: string;
  value: string;
  unit: string;
  accentColor?: 'blue' | 'green' | 'orange' | 'purple';
}

export default function MetricCard({ icon, label, value, unit, accentColor = 'blue' }: MetricCardProps) {
  return (
    <div className={`metric-card metric-card--${accentColor}`}>
      <span className="metric-card__icon">{icon}</span>
      <span className="metric-card__value">
        {value}
        <span className="metric-card__unit">{unit}</span>
      </span>
      <span className="metric-card__label">{label}</span>
    </div>
  );
}

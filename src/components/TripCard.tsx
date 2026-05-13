import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Trash2, ArrowRight, ArrowLeft } from 'lucide-react';
import type { Trip } from '../types';
import './TripCard.css';

interface TripCardProps {
  trip: Trip;
  onDelete: (id: string) => void;
}

function formatTime(ts: number | null): string {
  if (!ts) return '--:--';
  return format(new Date(ts), 'HH:mm');
}

function formatDuration(ms: number | null): string {
  if (!ms) return '—';
  const totalMin = Math.round(ms / 60000);
  if (totalMin < 60) return `${totalMin} dk`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h} sa ${m} dk`;
}

export default function TripCard({ trip, onDelete }: TripCardProps) {
  const dateLabel = format(new Date(trip.date + 'T00:00:00'), 'dd MMMM yyyy, EEEE', { locale: tr });

  return (
    <div className="trip-card" id={`trip-${trip.id}`}>
      <div className="trip-card__header">
        <span className="trip-card__date">{dateLabel}</span>
        <button
          className="trip-card__delete"
          onClick={() => onDelete(trip.id)}
          aria-label="Yolculuğu sil"
          type="button"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="trip-card__routes">
        {trip.commuteToWork !== null && (
          <div className="trip-card__route">
            <ArrowRight size={16} className="trip-card__route-icon trip-card__route-icon--to-work" />
            <div className="trip-card__route-info">
              <span className="trip-card__route-label">İşe Gidiş</span>
              <span className="trip-card__route-times">
                {formatTime(trip.leaveHome)} → {formatTime(trip.arriveWork)}
              </span>
            </div>
            <span className="trip-card__route-duration trip-card__route-duration--to-work">
              {formatDuration(trip.commuteToWork)}
            </span>
          </div>
        )}

        {trip.commuteToHome !== null && (
          <div className="trip-card__route">
            <ArrowLeft size={16} className="trip-card__route-icon trip-card__route-icon--to-home" />
            <div className="trip-card__route-info">
              <span className="trip-card__route-label">Eve Dönüş</span>
              <span className="trip-card__route-times">
                {formatTime(trip.leaveWork)} → {formatTime(trip.arriveHome)}
              </span>
            </div>
            <span className="trip-card__route-duration trip-card__route-duration--to-home">
              {formatDuration(trip.commuteToHome)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

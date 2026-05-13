import { useState } from 'react';
import { MapPinOff } from 'lucide-react';
import TripCard from '../components/TripCard';
import ConfirmModal from '../components/ConfirmModal';
import type { Trip } from '../types';
import './HistoryPage.css';

interface HistoryPageProps {
  history: Trip[];
  onDelete: (id: string) => void;
}

export default function HistoryPage({ history, onDelete }: HistoryPageProps) {
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      onDelete(deleteTarget);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="page history-page" id="history-page">
      <h1 className="page-title">Geçmiş</h1>

      {history.length === 0 ? (
        <div className="history-page__empty">
          <MapPinOff size={48} strokeWidth={1.2} />
          <p className="history-page__empty-title">Henüz kayıt yok</p>
          <p className="history-page__empty-hint">
            Yolculuklarınızı takip etmeye başladığınızda burada görünecekler
          </p>
        </div>
      ) : (
        <div className="history-page__list">
          {history.map((trip, idx) => (
            <div
              key={trip.id}
              style={{ animationDelay: `${Math.min(idx * 0.06, 0.5)}s` }}
            >
              <TripCard trip={trip} onDelete={() => setDeleteTarget(trip.id)} />
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="Kaydı Sil"
        message="Bu yolculuk kaydı kalıcı olarak silinecek. Devam etmek istiyor musunuz?"
        confirmLabel="Sil"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
